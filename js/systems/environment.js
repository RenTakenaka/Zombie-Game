import * as THREE from 'three';

export class EnvironmentSystem {
    constructor(scene, renderer) {
        this.scene = scene;
        this.renderer = renderer;
        this.timeOfDay = 0.31;
        this.timeScale = 0.018;
        this.cycleEnabled = true;

        this.skyUniforms = {
            topColor: { value: new THREE.Color(0x244b78) },
            horizonColor: { value: new THREE.Color(0xe6a56a) },
            bottomColor: { value: new THREE.Color(0x91a5bd) },
            sunDirection: { value: new THREE.Vector3(0, 1, 0) }
        };

        this._buildSky();
        this._buildCelestialBodies();
        this._buildStars();
        this._buildClouds();
        this._buildLights();
        this._buildRain();
        this.isNightFlag = false;
        this.forceRain = false;
        this.scene.fog = new THREE.FogExp2(0x91a5bd, 0.0028);
        this.setTimeOfDay(this.timeOfDay);
    }

    _buildSky() {
        const geometry = new THREE.SphereGeometry(260, 48, 24);
        const material = new THREE.ShaderMaterial({
            side: THREE.BackSide,
            depthWrite: false,
            uniforms: this.skyUniforms,
            vertexShader: `
                varying vec3 vWorldPosition;
                void main() {
                    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                    vWorldPosition = worldPosition.xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 topColor;
                uniform vec3 horizonColor;
                uniform vec3 bottomColor;
                uniform vec3 sunDirection;
                varying vec3 vWorldPosition;
                void main() {
                    vec3 direction = normalize(vWorldPosition);
                    float height = clamp(direction.y * 0.5 + 0.5, 0.0, 1.0);
                    vec3 horizonMix = mix(bottomColor, horizonColor, smoothstep(0.42, 0.52, height));
                    vec3 sky = mix(horizonMix, topColor, smoothstep(0.52, 1.0, height));
                    float sunGlow = pow(max(dot(direction, normalize(sunDirection)), 0.0), 96.0);
                    sky += vec3(1.0, 0.72, 0.38) * sunGlow * 1.15;
                    gl_FragColor = vec4(sky, 1.0);
                }
            `
        });
        this.sky = new THREE.Mesh(geometry, material);
        this.sky.renderOrder = -1000;
        this.scene.add(this.sky);
    }

    _buildCelestialBodies() {
        this.sun = new THREE.Mesh(
            new THREE.SphereGeometry(4.2, 24, 16),
            new THREE.MeshBasicMaterial({ color: 0xffe8a3, fog: false })
        );
        this.sun.renderOrder = -900;
        this.scene.add(this.sun);

        this.moon = new THREE.Mesh(
            new THREE.SphereGeometry(2.8, 24, 16),
            new THREE.MeshBasicMaterial({ color: 0xbcd4ff, fog: false })
        );
        this.moon.renderOrder = -900;
        this.scene.add(this.moon);
    }

    _buildStars() {
        const count = 900;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const radius = 210;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(0.08 + Math.random() * 0.92);
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = Math.abs(radius * Math.cos(phi));
            positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.stars = new THREE.Points(
            geometry,
            new THREE.PointsMaterial({ color: 0xdbeafe, size: 0.55, transparent: true, opacity: 0, depthWrite: false, fog: false })
        );
        this.scene.add(this.stars);
    }

    _createCloudTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
        gradient.addColorStop(0, 'rgba(255,255,255,0.72)');
        gradient.addColorStop(0.45, 'rgba(230,238,248,0.38)');
        gradient.addColorStop(1, 'rgba(220,230,242,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 128, 128);
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
    }

    _buildClouds() {
        const texture = this._createCloudTexture();
        this.cloudGroup = new THREE.Group();
        for (let i = 0; i < 22; i++) {
            const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                opacity: 0.42,
                depthWrite: false,
                fog: true
            }));
            const angle = Math.random() * Math.PI * 2;
            const radius = 70 + Math.random() * 120;
            sprite.position.set(Math.cos(angle) * radius, 38 + Math.random() * 28, Math.sin(angle) * radius);
            sprite.scale.set(18 + Math.random() * 24, 5 + Math.random() * 6, 1);
            this.cloudGroup.add(sprite);
        }
        this.scene.add(this.cloudGroup);
    }

    _buildLights() {
        this.hemisphereLight = new THREE.HemisphereLight(0xc9dcf2, 0x1b2430, 1.1);
        this.scene.add(this.hemisphereLight);

        this.sunLight = new THREE.DirectionalLight(0xfff1c7, 1.6);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(2048, 2048);
        this.sunLight.shadow.camera.near = 5;
        this.sunLight.shadow.camera.far = 180;
        const d = 46;
        Object.assign(this.sunLight.shadow.camera, { left: -d, right: d, top: d, bottom: -d });
        this.sunLight.shadow.bias = -0.00035;
        this.sunLight.shadow.normalBias = 0.025;
        this.scene.add(this.sunLight, this.sunLight.target);

        this.moonLight = new THREE.DirectionalLight(0x8daaff, 0);
        this.scene.add(this.moonLight);
    }

    setTimeOfDay(normalizedTime) {
        this.timeOfDay = THREE.MathUtils.euclideanModulo(normalizedTime, 1);
        this._applyTimeOfDay();
    }

    setCycleEnabled(enabled) {
        this.cycleEnabled = enabled;
    }

    _buildRain() {
        const count = 900;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 44;
            positions[i * 3 + 1] = Math.random() * 18;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 44;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
            color: 0x93c5fd,
            size: 0.09,
            transparent: true,
            opacity: 0.45,
            depthWrite: false
        });
        this.rain = new THREE.Points(geo, mat);
        this.rain.visible = false;
        this.scene.add(this.rain);
    }

    isNight() {
        return this.isNightFlag;
    }

    setTimeScale(scale) {
        this.timeScale = THREE.MathUtils.clamp(scale, 0, 0.5);
    }

    _applyTimeOfDay() {
        const angle = (this.timeOfDay - 0.25) * Math.PI * 2;
        const sunHeight = Math.sin(angle);
        const sunDirection = new THREE.Vector3(
            Math.cos(angle),
            sunHeight,
            Math.sin(angle * 0.72) * 0.36
        ).normalize();

        const daylight = THREE.MathUtils.smoothstep(sunHeight, -0.18, 0.32);
        this.isNightFlag = sunHeight < 0.04;
        const dusk = THREE.MathUtils.smoothstep(sunHeight, -0.12, 0.12);
        this.skyUniforms.sunDirection.value.copy(sunDirection);

        const nightTop = new THREE.Color(0x020817);
        const nightBottom = new THREE.Color(0x111827);
        const dayTop = new THREE.Color(0x23618f);
        const dayBottom = new THREE.Color(0x9dc0d4);
        const sunsetTop = new THREE.Color(0x263d66);
        const sunsetBottom = new THREE.Color(0xe49b67);

        this.skyUniforms.topColor.value.copy(nightTop).lerp(dayTop, daylight);
        this.skyUniforms.bottomColor.value.copy(nightBottom).lerp(dayBottom, daylight);
        this.skyUniforms.horizonColor.value.copy(nightBottom).lerp(sunsetBottom, dusk).lerp(dayBottom, daylight);

        this.sun.position.copy(sunDirection).multiplyScalar(210);
        this.moon.position.copy(sunDirection).multiplyScalar(-210);
        this.sun.visible = daylight > 0.02;
        this.moon.visible = daylight < 0.62;

        this.sunLight.position.copy(sunDirection).multiplyScalar(90);
        this.sunLight.intensity = 0.05 + daylight * 1.75;
        this.moonLight.position.copy(sunDirection).multiplyScalar(-90);
        this.moonLight.intensity = (1 - daylight) * 0.38;
        this.hemisphereLight.intensity = 0.12 + daylight * 0.95;
        this.hemisphereLight.color.set(daylight > 0.45 ? 0xbdd8ef : 0x52658a);
        this.hemisphereLight.groundColor.set(daylight > 0.45 ? 0x26313d : 0x090d18);

        this.stars.material.opacity = THREE.MathUtils.clamp((1 - daylight) * 1.15, 0, 1);
        this.cloudGroup.children.forEach((cloud) => {
            cloud.material.opacity = 0.12 + daylight * 0.36;
        });

        const fogColor = nightBottom.clone().lerp(dayBottom, daylight).lerp(sunsetBottom, (1 - daylight) * dusk * 0.35);
        this.scene.fog.color.copy(fogColor);
        this.scene.fog.density = 0.0023 + (1 - daylight) * 0.0012;

        this.renderer.toneMappingExposure = 0.82 + daylight * 0.34;
    }

    update(dt, playerPosition) {
        if (this.cycleEnabled) {
            this.timeOfDay = THREE.MathUtils.euclideanModulo(
                this.timeOfDay + dt * this.timeScale,
                1
            );
            this._applyTimeOfDay();
        }

        this.sky.position.copy(playerPosition);
        this.sun.position.addScaledVector(playerPosition, 0);
        this.cloudGroup.position.x = playerPosition.x;
        this.cloudGroup.position.z = playerPosition.z;

        this.sunLight.target.position.copy(playerPosition);
        this.sunLight.target.updateMatrixWorld();
        this.sunLight.position.set(
            playerPosition.x + this.sunLight.position.x * 0.15,
            45 + this.sunLight.position.y * 0.25,
            playerPosition.z + this.sunLight.position.z * 0.15
        );
        this.cloudGroup.rotation.y += dt * 0.0015;

        if (this.rain) {
            const active = this.isNightFlag || this.forceRain;
            this.rain.visible = active;
            if (active) {
                this.rain.position.x = playerPosition.x;
                this.rain.position.z = playerPosition.z;
                const posAttr = this.rain.geometry.getAttribute('position');
                for (let i = 0; i < posAttr.count; i++) {
                    let y = posAttr.getY(i) - 18 * dt;
                    if (y < 0) y = 18;
                    posAttr.setY(i, y);
                }
                posAttr.needsUpdate = true;
            }
        }
    }
}
