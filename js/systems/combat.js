import * as THREE from 'three';

export const WEAPON_ORDER = Object.freeze([
    'axe',
    'knife',
    'sword',
    'pistol',
    'assault_rifle',
    'sniper_rifle',
    'shotgun',
    'machine_gun'
]);

export const WEAPON_CONFIGS = Object.freeze({
    axe: Object.freeze({
        id: 'axe', name: 'Survival Wood Axe', category: 'melee', damage: 68,
        staminaCost: 24, range: 2.25, arcDegrees: 54, attackDuration: 0.76,
        hitWindow: [0.28, 0.52], alternating: false, knockback: 2.6,
        pose: { pos: [0.27, -0.25, -0.44], rot: [0.12, -0.18, -0.12] }
    }),
    knife: Object.freeze({
        id: 'knife', name: 'Utility Combat Knife', category: 'melee', damage: 32,
        staminaCost: 10, range: 1.7, arcDegrees: 38, attackDuration: 0.34,
        hitWindow: [0.22, 0.54], alternating: false, knockback: 1,
        pose: { pos: [0.23, -0.22, -0.38], rot: [0.18, -0.25, 0.15] }
    }),
    sword: Object.freeze({
        id: 'sword', name: 'Salvaged Survivor Sword', category: 'melee', damage: 48,
        staminaCost: 16, range: 2.5, arcDegrees: 78, attackDuration: 0.5,
        hitWindow: [0.24, 0.54], alternating: true, knockback: 1.8,
        pose: { pos: [0.26, -0.24, -0.43], rot: [0.15, -0.20, -0.08] }
    }),
    pistol: Object.freeze({
        id: 'pistol', name: 'Sidearm P-10', category: 'firearm', fireMode: 'semi',
        damage: 28, pellets: 1, fireInterval: 0.16, magazineSize: 12, reserveMax: 96,
        ammoType: 'pistol', reloadDuration: 1.25, maxRange: 65, baseSpreadDeg: 0.65,
        bloomPerShotDeg: 0.85, maxBloomDeg: 3.4, bloomRecoveryRate: 7.5,
        recoilKickZ: 0.055, recoilPitch: 0.042, ejectShell: true, tracerChance: 0.85,
        pose: { pos: [0.21, -0.20, -0.42], rot: [0, 0, 0] }
    }),
    assault_rifle: Object.freeze({
        id: 'assault_rifle', name: 'Carbine AR-4', category: 'firearm', fireMode: 'auto',
        damage: 23, pellets: 1, fireInterval: 0.105, magazineSize: 30, reserveMax: 180,
        ammoType: 'rifle', reloadDuration: 1.75, maxRange: 90, baseSpreadDeg: 0.75,
        bloomPerShotDeg: 0.55, maxBloomDeg: 4.2, bloomRecoveryRate: 6.5,
        recoilKickZ: 0.048, recoilPitch: 0.028, ejectShell: true, tracerChance: 0.65,
        pose: { pos: [0.22, -0.21, -0.44], rot: [0, 0, 0] }
    }),
    sniper_rifle: Object.freeze({
        id: 'sniper_rifle', name: 'Longshot SR-70', category: 'firearm', fireMode: 'semi',
        damage: 96, pellets: 1, fireInterval: 0.92, magazineSize: 5, reserveMax: 35,
        ammoType: 'precision', reloadDuration: 2.15, maxRange: 140, baseSpreadDeg: 0.12,
        bloomPerShotDeg: 1.8, maxBloomDeg: 3.5, bloomRecoveryRate: 3.8,
        recoilKickZ: 0.11, recoilPitch: 0.085, ejectShell: true, tracerChance: 1, cycleAction: 'bolt',
        pose: { pos: [0.22, -0.21, -0.46], rot: [0, 0, 0] }
    }),
    shotgun: Object.freeze({
        id: 'shotgun', name: 'Breacher SG-8', category: 'firearm', fireMode: 'semi',
        damage: 13, pellets: 8, fireInterval: 0.78, magazineSize: 6, reserveMax: 48,
        ammoType: 'shells', reloadDuration: 1.9, maxRange: 34, baseSpreadDeg: 4.6,
        bloomPerShotDeg: 1.4, maxBloomDeg: 7, bloomRecoveryRate: 5,
        recoilKickZ: 0.105, recoilPitch: 0.082, ejectShell: true, tracerChance: 0.45, cycleAction: 'pump',
        pose: { pos: [0.22, -0.22, -0.45], rot: [0, 0, 0] }
    }),
    machine_gun: Object.freeze({
        id: 'machine_gun', name: 'Suppressor MG-9', category: 'firearm', fireMode: 'auto',
        damage: 19, pellets: 1, fireInterval: 0.092, magazineSize: 75, reserveMax: 300,
        ammoType: 'rifle', reloadDuration: 2.55, maxRange: 85, baseSpreadDeg: 1.15,
        bloomPerShotDeg: 0.42, maxBloomDeg: 5.8, bloomRecoveryRate: 4.8,
        recoilKickZ: 0.044, recoilPitch: 0.024, ejectShell: true, tracerChance: 0.55,
        pose: { pos: [0.23, -0.23, -0.45], rot: [0, 0, 0] }
    })
});

const clamp01 = (value) => Math.max(0, Math.min(1, value));

function rayBoxDistance(origin, direction, box, maxDistance) {
    let near = 0;
    let far = maxDistance;
    const bounds = [
        [box.minX, box.maxX, origin.x, direction.x],
        [0, box.topY, origin.y, direction.y],
        [box.minZ, box.maxZ, origin.z, direction.z]
    ];

    for (const [minimum, maximum, start, delta] of bounds) {
        if (Math.abs(delta) < 1e-8) {
            if (start < minimum || start > maximum) return Infinity;
            continue;
        }
        let first = (minimum - start) / delta;
        let second = (maximum - start) / delta;
        if (first > second) [first, second] = [second, first];
        near = Math.max(near, first);
        far = Math.min(far, second);
        if (near > far) return Infinity;
    }

    return near >= 0 && near <= maxDistance ? near : Infinity;
}

class CombatEffects {
    constructor(scene) {
        this.scene = scene;
        this.flashTimer = 0;
        this.tracerIndex = 0;
        this.casingIndex = 0;
        this.particleIndex = 0;

        this.flash = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.055, 0),
            new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0, depthWrite: false })
        );
        this.flash.visible = false;
        scene.add(this.flash);
        this.flashLight = new THREE.PointLight(0xffb347, 0, 5);
        scene.add(this.flashLight);

        this.tracers = Array.from({ length: 20 }, () => {
            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
            const material = new THREE.LineBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0, depthWrite: false });
            const line = new THREE.Line(geometry, material);
            line.visible = false;
            line.userData.life = 0;
            scene.add(line);
            return line;
        });

        const casingGeometry = new THREE.CylinderGeometry(0.009, 0.009, 0.035, 8);
        const casingMaterial = new THREE.MeshStandardMaterial({ color: 0xc49a46, roughness: 0.34, metalness: 0.76 });
        this.casings = Array.from({ length: 14 }, () => {
            const casing = new THREE.Mesh(casingGeometry, casingMaterial);
            casing.visible = false;
            casing.userData.velocity = new THREE.Vector3();
            casing.userData.life = 0;
            scene.add(casing);
            return casing;
        });

        const particleGeometry = new THREE.TetrahedronGeometry(0.025, 0);
        this.particles = Array.from({ length: 36 }, (_, index) => {
            const material = new THREE.MeshBasicMaterial({
                color: index % 3 === 0 ? 0xfbbf24 : 0xf97316,
                transparent: true,
                opacity: 0
            });
            const particle = new THREE.Mesh(particleGeometry, material);
            particle.visible = false;
            particle.userData.velocity = new THREE.Vector3();
            particle.userData.life = 0;
            scene.add(particle);
            return particle;
        });

        this.smoke = Array.from({ length: 8 }, () => {
            const puff = new THREE.Mesh(
                new THREE.SphereGeometry(0.035, 6, 5),
                new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0 })
            );
            puff.visible = false;
            puff.userData.velocity = new THREE.Vector3();
            puff.userData.life = 0;
            scene.add(puff);
            return puff;
        });
    }

    spawnMuzzle(position, cameraQuaternion) {
        this.flash.position.copy(position);
        this.flash.quaternion.copy(cameraQuaternion);
        this.flash.scale.setScalar(0.75 + Math.random() * 0.65);
        this.flash.visible = true;
        this.flashTimer = 0.045;
        this.flashLight.position.copy(position);
        this.flashLight.intensity = 2.4;

        const puff = this.smoke[this.particleIndex++ % this.smoke.length];
        puff.position.copy(position);
        puff.scale.setScalar(0.7);
        puff.material.opacity = 0.28;
        puff.userData.velocity.set(0, 0.16, 0);
        puff.userData.life = 0.32;
        puff.visible = true;
    }

    spawnTracer(start, end) {
        const line = this.tracers[this.tracerIndex++ % this.tracers.length];
        const positions = line.geometry.getAttribute('position');
        positions.setXYZ(0, start.x, start.y, start.z);
        positions.setXYZ(1, end.x, end.y, end.z);
        positions.needsUpdate = true;
        line.geometry.computeBoundingSphere();
        line.material.opacity = 0.78;
        line.userData.life = 0.065;
        line.visible = true;
    }

    spawnCasing(position, cameraQuaternion) {
        const casing = this.casings[this.casingIndex++ % this.casings.length];
        casing.position.copy(position);
        casing.quaternion.copy(cameraQuaternion);
        casing.userData.velocity.set(1.05 + Math.random() * 0.4, 0.75 + Math.random() * 0.35, 0.1);
        casing.userData.velocity.applyQuaternion(cameraQuaternion);
        casing.userData.life = 1.2;
        casing.visible = true;
    }

    spawnImpact(position, normal, isTarget) {
        const count = isTarget ? 4 : 7;
        for (let i = 0; i < count; i++) {
            const particle = this.particles[this.particleIndex++ % this.particles.length];
            particle.position.copy(position);
            particle.material.color.setHex(isTarget ? 0xfca5a5 : 0xfbbf24);
            particle.material.opacity = 0.9;
            particle.scale.setScalar(0.55 + Math.random() * 0.8);
            particle.userData.velocity.copy(normal).multiplyScalar(0.6 + Math.random() * 1.1);
            particle.userData.velocity.x += (Math.random() - 0.5) * 1.5;
            particle.userData.velocity.y += Math.random() * 1.1;
            particle.userData.velocity.z += (Math.random() - 0.5) * 1.5;
            particle.userData.life = 0.24 + Math.random() * 0.2;
            particle.visible = true;
        }
    }

    update(dt) {
        if (this.flashTimer > 0) {
            this.flashTimer = Math.max(0, this.flashTimer - dt);
            this.flash.material.opacity = this.flashTimer / 0.045;
            this.flashLight.intensity = 2.4 * (this.flashTimer / 0.045);
            if (this.flashTimer === 0) this.flash.visible = false;
        }
        for (const tracer of this.tracers) {
            if (tracer.userData.life <= 0) continue;
            tracer.userData.life = Math.max(0, tracer.userData.life - dt);
            tracer.material.opacity = tracer.userData.life / 0.065;
            if (tracer.userData.life === 0) tracer.visible = false;
        }
        for (const casing of this.casings) {
            if (casing.userData.life <= 0) continue;
            casing.userData.life = Math.max(0, casing.userData.life - dt);
            casing.userData.velocity.y -= 5.5 * dt;
            casing.position.addScaledVector(casing.userData.velocity, dt);
            casing.rotation.x += dt * 13;
            casing.rotation.z += dt * 9;
            if (casing.position.y < 0.025) {
                casing.position.y = 0.025;
                casing.userData.velocity.y *= -0.18;
                casing.userData.velocity.x *= 0.55;
                casing.userData.velocity.z *= 0.55;
            }
            if (casing.userData.life === 0) casing.visible = false;
        }
        for (const particle of this.particles) {
            if (particle.userData.life <= 0) continue;
            particle.userData.life = Math.max(0, particle.userData.life - dt);
            particle.userData.velocity.y -= 2.8 * dt;
            particle.position.addScaledVector(particle.userData.velocity, dt);
            particle.material.opacity = Math.min(1, particle.userData.life * 4);
            if (particle.userData.life === 0) particle.visible = false;
        }
        for (const puff of this.smoke) {
            if (puff.userData.life <= 0) continue;
            puff.userData.life = Math.max(0, puff.userData.life - dt);
            puff.position.addScaledVector(puff.userData.velocity, dt);
            puff.scale.multiplyScalar(1 + dt * 1.8);
            puff.material.opacity = 0.28 * (puff.userData.life / 0.32);
            if (puff.userData.life === 0) puff.visible = false;
        }
    }
}

export class CombatSystem {
    constructor({ scene, camera, inventory, itemRig, audio, hud, vitals, furnitureSystem = null, onTargetsChanged = null, onGunshot = null }) {
        this.scene = scene;
        this.camera = camera;
        this.inventory = inventory;
        this.itemRig = itemRig;
        this.audio = audio;
        this.hud = hud;
        this.vitals = vitals;
        this.furnitureSystem = furnitureSystem;
        this.onTargetsChanged = onTargetsChanged;
        this.onGunshot = onGunshot;
        this.raycaster = new THREE.Raycaster();
        this.targets = [];
        this.targetMeshes = [];
        this.magazines = new Map();
        this.suppressedWeapons = new Set();
        this.reserveAmmo = new Map([['pistol', 0], ['rifle', 0], ['precision', 0], ['shells', 0]]);
        this.activeWeaponId = null;
        this.attack = null;
        this.nextSwingDirection = 'leftToRight';
        this.cooldownTimer = 0;
        this.bloomDeg = 0;
        this.recoil = 0;
        this.cycleTimer = 0;
        this.isReloading = false;
        this.reloadProgress = 0;
        this.hitMarkerTimer = 0;
        this.lastHitLethal = false;
        this.feedbackText = '';
        this.feedbackTimer = 0;
        this.emptyNotified = false;
        this.stats = { shots: 0, swings: 0, hits: 0, damage: 0 };
        this.input = { primaryHeld: false, primaryJustPressed: false, adsHeld: false, reloadPressed: false, moveSpeedRatio: 0, isSprinting: false };
        this.effects = new CombatEffects(scene);

        for (const weaponId of WEAPON_ORDER) {
            const config = WEAPON_CONFIGS[weaponId];
            if (config.category === 'firearm') {
                this.magazines.set(weaponId, { magazine: config.magazineSize });
            }
        }
        this.trainingDummy = this._createTrainingDummy(
            'training-dummy',
            'Close-Range Target',
            { x: 0, z: 10.5 }
        );
        this._createTrainingDummy('training-dummy-mid', 'Mid-Range Target', { x: -2.2, z: 2 });
        this._createTrainingDummy('training-dummy-far', 'Long-Range Target', { x: 2.2, z: -8 });
        this.updateHud();
    }

    registerTarget(target) {
        if (!target || !target.id || !target.root || !Array.isArray(target.meshes)) {
            throw new TypeError('A combat target requires an id, root group, and mesh array.');
        }
        if (this.targets.some((entry) => entry.id === target.id)) {
            throw new Error(`A combat target with id "${target.id}" is already registered.`);
        }
        if (!Number.isFinite(target.health) || target.health <= 0) {
            throw new TypeError('A combat target requires positive, finite health.');
        }

        target.maxHealth = target.maxHealth || target.health;
        target.resetTimer = 0;
        target.flashTimer = 0;
        target.isEnemy = Boolean(target.isEnemy);
        target.onDamaged = target.onDamaged || null;
        target.onKilled = target.onKilled || null;
        target.meshes.forEach((mesh) => {
            mesh.userData.combatTarget = target;
            this.targetMeshes.push(mesh);
        });
        this.targets.push(target);
        this.scene.add(target.root);
        return target;
    }

    _createTrainingDummy(id, name, position) {
        const root = new THREE.Group();
        root.name = id;
        root.position.set(position.x, 0, position.z);
        const cloth = new THREE.MeshStandardMaterial({ color: 0x52636d, roughness: 0.86 });
        const padding = new THREE.MeshStandardMaterial({ color: 0x87938b, roughness: 0.9 });
        const leather = new THREE.MeshStandardMaterial({ color: 0x473b32, roughness: 0.92 });
        const face = new THREE.MeshStandardMaterial({ color: 0xd2b89a, roughness: 0.9 });
        const materials = [cloth, padding, leather, face];
        const meshes = [];
        const addPart = (geometry, material, x, y, z, partName) => {
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(x, y, z);
            mesh.name = partName;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            root.add(mesh);
            meshes.push(mesh);
            return mesh;
        };

        addPart(new THREE.CapsuleGeometry(0.31, 0.58, 4, 8), cloth, 0, 1.05, 0, 'torso');
        const head = addPart(new THREE.SphereGeometry(0.23, 12, 10), face, 0, 1.67, 0.02, 'head');
        head.userData.critical = true;
        addPart(new THREE.BoxGeometry(0.48, 0.12, 0.3), leather, 0, 0.72, 0, 'waist');
        addPart(new THREE.CapsuleGeometry(0.13, 0.54, 3, 7), leather, -0.14, 0.35, 0, 'left-leg');
        addPart(new THREE.CapsuleGeometry(0.13, 0.54, 3, 7), leather, 0.14, 0.35, 0, 'right-leg');
        addPart(new THREE.CapsuleGeometry(0.105, 0.42, 3, 7), padding, -0.42, 1.1, 0.015, 'left-arm');
        addPart(new THREE.CapsuleGeometry(0.105, 0.42, 3, 7), padding, 0.42, 1.1, 0.015, 'right-arm');

        const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x0f172a });
        addPart(new THREE.SphereGeometry(0.025, 8, 6), eyeMaterial, -0.075, 1.69, 0.235, 'left-eye');
        addPart(new THREE.SphereGeometry(0.025, 8, 6), eyeMaterial, 0.075, 1.69, 0.235, 'right-eye');
        const barBack = new THREE.Mesh(
            new THREE.PlaneGeometry(0.92, 0.09),
            new THREE.MeshBasicMaterial({ color: 0x111827, side: THREE.DoubleSide })
        );
        barBack.position.set(0, 2.08, 0.13);
        root.add(barBack);
        const healthFill = new THREE.Mesh(
            new THREE.PlaneGeometry(0.86, 0.052),
            new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide })
        );
        healthFill.position.set(0, 2.08, 0.14);
        root.add(healthFill);

        return this.registerTarget({
            id,
            name,
            health: 190,
            maxHealth: 190,
            root,
            meshes,
            materials,
            baseColors: materials.map((material) => material.color.clone()),
            healthFill,
            healthMaterial: healthFill.material,
            resetPosition: root.position.clone()
        });
    }

    suppressActiveWeapon() {
        const config = WEAPON_CONFIGS[this.activeWeaponId];
        if (!config || config.category !== 'firearm') return null;
        if (this.suppressedWeapons.has(config.id)) return { already: true, name: config.name };
        this.suppressedWeapons.add(config.id);
        return { already: false, name: config.name };
    }

    setEquippedWeapon(weaponId) {
        if (weaponId && !WEAPON_CONFIGS[weaponId]) return false;
        if (this.activeWeaponId === weaponId) return true;
        this.activeWeaponId = weaponId || null;
        this.attack = null;
        this.cooldownTimer = 0;
        this.bloomDeg = 0;
        this.recoil = 0;
        this.cycleTimer = 0;
        this.isReloading = false;
        this.reloadProgress = 0;
        if (this.itemRig) this.itemRig.setCombatWeapon(this.activeWeaponId, this.activeWeaponId ? WEAPON_CONFIGS[this.activeWeaponId] : null);
        this.updateHud();
        return true;
    }

    setInputState(partial) {
        Object.assign(this.input, partial);
    }

    addAmmo(ammoType, amount) {
        if (!Number.isFinite(amount) || amount <= 0 || !this.reserveAmmo.has(ammoType)) return false;
        const compatible = Object.values(WEAPON_CONFIGS).filter((config) => config.ammoType === ammoType);
        const reserveMax = compatible.reduce((max, config) => Math.max(max, config.reserveMax), 0);
        const current = this.reserveAmmo.get(ammoType) || 0;
        const accepted = Math.floor(amount);
        if (accepted <= 0 || current + accepted > reserveMax) return false;
        this.reserveAmmo.set(ammoType, current + accepted);
        this._setFeedback(`+${accepted} ${ammoType} rounds`, '');
        this.updateHud();
        return true;
    }

    startReload() {
        const config = WEAPON_CONFIGS[this.activeWeaponId];
        if (!config || config.category !== 'firearm' || this.isReloading) return false;
        const magazine = this.magazines.get(config.id);
        const reserve = this.reserveAmmo.get(config.ammoType) || 0;
        if (!magazine || magazine.magazine >= config.magazineSize || reserve <= 0) {
            this._setFeedback(reserve <= 0 ? 'No reserve ammunition' : 'Magazine already full', '');
            return false;
        }
        this.isReloading = true;
        this.reloadProgress = 0;
        this.audio.playReload(false);
        this._setFeedback(`Reloading ${config.name}`, '');
        return true;
    }

    _finishReload(config) {
        const magazine = this.magazines.get(config.id);
        const reserve = this.reserveAmmo.get(config.ammoType) || 0;
        const transfer = Math.min(config.magazineSize - magazine.magazine, reserve);
        magazine.magazine += transfer;
        this.reserveAmmo.set(config.ammoType, reserve - transfer);
        this.isReloading = false;
        this.reloadProgress = 0;
        this.audio.playReload(true);
        this._setFeedback(`${config.name} reloaded`, '');
    }

    _setFeedback(text, rangeText = '') {
        this.feedbackText = text;
        this.feedbackRange = rangeText;
        this.feedbackTimer = 1.4;
    }

    _obstacleDistance(origin, direction, maxDistance) {
        const boxes = this.furnitureSystem ? this.furnitureSystem.aabbColliders : [];
        let nearest = Infinity;
        for (const box of boxes) {
            nearest = Math.min(nearest, rayBoxDistance(origin, direction, box, maxDistance));
        }
        return nearest;
    }

    _castTarget(origin, direction, maxDistance) {
        this.raycaster.set(origin, direction);
        this.raycaster.near = 0.08;
        this.raycaster.far = maxDistance;
        const intersections = this.raycaster.intersectObjects(this.targetMeshes, false);
        const obstacleDistance = this._obstacleDistance(origin, direction, maxDistance);
        const first = intersections.find((hit) => {
            const target = hit.object.userData.combatTarget;
            return target && target.health > 0 && target.root.visible;
        });
        if (first && first.distance < obstacleDistance) {
            return {
                hit: true,
                target: first.object.userData.combatTarget,
                object: first.object,
                point: first.point.clone(),
                normal: first.face ? first.face.normal.clone().transformDirection(first.object.matrixWorld) : direction.clone().negate(),
                distance: first.distance,
                critical: Boolean(first.object.userData.critical)
            };
        }
        if (Number.isFinite(obstacleDistance)) {
            return {
                hit: false,
                target: null,
                point: origin.clone().addScaledVector(direction, obstacleDistance),
                normal: direction.clone().negate(),
                distance: obstacleDistance,
                blocked: true
            };
        }
        return {
            hit: false,
            target: null,
            point: origin.clone().addScaledVector(direction, maxDistance),
            normal: direction.clone().negate(),
            distance: maxDistance
        };
    }

    _damageTarget(target, damage, critical, impactPoint, normal) {
        if (!target || target.health <= 0) return 0;
        const amount = Math.min(target.health, Math.round(damage * (critical ? 1.5 : 1)));
        target.health -= amount;
        target.flashTimer = 0.14;
        target.materials.forEach((material) => material.color.setHex(0xfca5a5));
        const ratio = Math.max(0, target.health / target.maxHealth);
        target.healthMaterial.color.setHex(target.health > 0 ? 0xfbbf24 : 0xf87171);
        target.healthFill.scale.x = Math.max(0.001, ratio);
        target.healthFill.position.x = -0.43 * (1 - ratio);
        this.stats.hits += 1;
        this.stats.damage += amount;
        this.effects.spawnImpact(impactPoint, normal, true);
        this.hitMarkerTimer = 0.12;
        this.lastHitLethal = target.health <= 0;
        this._setFeedback(`${critical ? 'CRITICAL HIT' : 'HIT'} · ${amount} damage`, `${Math.ceil(target.health)} HP`);
        if (target.onDamaged) target.onDamaged(amount, critical);
        if (target.health <= 0) {
            if (target.onKilled) {
                target.onKilled();
            } else {
                target.root.visible = false;
                target.resetTimer = 3.5;
                this.hud.pushToast(`${target.name} down · respawning`, '#fb7185');
            }
        }
        if (this.onTargetsChanged) this.onTargetsChanged();
        return amount;
    }

    _startMelee(config) {
        const stamina = this.vitals ? this.vitals.stamina : 0;
        if (stamina < config.staminaCost) {
            this._setFeedback(`Low stamina · ${Math.ceil(stamina)}/${config.staminaCost}`, '');
            return;
        }
        this.vitals.stamina = Math.max(0, stamina - config.staminaCost);
        const direction = config.alternating ? this.nextSwingDirection : (Math.random() < 0.5 ? 'leftToRight' : 'rightToLeft');
        this.nextSwingDirection = this.nextSwingDirection === 'leftToRight' ? 'rightToLeft' : 'leftToRight';
        this.attack = {
            config,
            elapsed: 0,
            progress: 0,
            previousProgress: 0,
            phase: 'windup',
            direction,
            hitTargets: new Set()
        };
        this.cooldownTimer = config.attackDuration;
        this.stats.swings += 1;
        this.audio.playMeleeSwing(direction);
        this._setFeedback(`${config.name} swing`, `${config.range.toFixed(1)} m reach`);
    }

    _sweepMelee(attack) {
        const config = attack.config;
        const [windowStart, windowEnd] = config.hitWindow;
        if (attack.progress < windowStart || attack.previousProgress > windowEnd) return;
        this.scene.updateMatrixWorld(true);
        const start = Math.max(windowStart, attack.previousProgress);
        const end = Math.min(windowEnd, attack.progress);
        const swingSign = attack.direction === 'leftToRight' ? 1 : -1;
        const startAngle = swingSign * THREE.MathUtils.lerp(-config.arcDegrees * Math.PI / 360, config.arcDegrees * Math.PI / 360, (start - windowStart) / (windowEnd - windowStart));
        const endAngle = swingSign * THREE.MathUtils.lerp(-config.arcDegrees * Math.PI / 360, config.arcDegrees * Math.PI / 360, (end - windowStart) / (windowEnd - windowStart));
        const origin = this.camera.getWorldPosition(new THREE.Vector3());
        const forward = this.camera.getWorldDirection(new THREE.Vector3()).normalize();
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion).normalize();
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion).normalize();
        const hits = [];

        for (let i = 0; i <= 5; i++) {
            const angle = THREE.MathUtils.lerp(startAngle, endAngle, i / 5);
            for (const pitch of [-0.14, 0, 0.14]) {
                const direction = forward.clone()
                    .addScaledVector(right, Math.sin(angle))
                    .addScaledVector(up, pitch)
                    .normalize();
                const hit = this._castTarget(origin, direction, config.range);
                if (hit.hit && !attack.hitTargets.has(hit.target)) {
                    attack.hitTargets.add(hit.target);
                    hits.push(hit);
                }
            }
        }

        hits.sort((a, b) => a.distance - b.distance);
        const maxTargets = config.id === 'sword' ? 2 : 1;
        let lethal = false;
        hits.slice(0, maxTargets).forEach((hit) => {
            this.audio.playMeleeImpact();
            this._damageTarget(hit.target, config.damage, hit.critical, hit.point, hit.normal);
            lethal = lethal || hit.target.health <= 0;
        });
        if (hits.length > 0) this.audio.playHitTick(lethal);
    }

    _fire(config) {
        const magazine = this.magazines.get(config.id);
        if (!magazine || magazine.magazine <= 0) {
            const reserve = this.reserveAmmo.get(config.ammoType) || 0;
            if (reserve > 0) this.startReload();
            else if (!this.emptyNotified) {
                this._setFeedback('Out of ammunition · collect ammo or reload', '');
                this.emptyNotified = true;
            }
            return;
        }
        this.emptyNotified = false;
        magazine.magazine -= 1;
        this.cooldownTimer = config.fireInterval;
        const shotBloom = this.bloomDeg;
        this.bloomDeg = Math.min(config.maxBloomDeg, this.bloomDeg + config.bloomPerShotDeg);
        this.recoil = 1;
        if (config.cycleAction) this.cycleTimer = 0.24;
        this.stats.shots += 1;
        this.scene.updateMatrixWorld(true);

        const origin = this.camera.getWorldPosition(new THREE.Vector3());
        const forward = this.camera.getWorldDirection(new THREE.Vector3()).normalize();
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion).normalize();
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion).normalize();
        const isAiming = Boolean(this.input.adsHeld && !this.isReloading);
        const adsSpreadMult = isAiming ? 0.35 : 1.0;
        const spread = THREE.MathUtils.degToRad((config.baseSpreadDeg + shotBloom + this.input.moveSpeedRatio * 1.1) * adsSpreadMult);
        const muzzle = this.itemRig.getCombatMuzzleWorldPosition(new THREE.Vector3());
        this.effects.spawnMuzzle(muzzle, this.camera.quaternion);
        if (config.ejectShell) this.effects.spawnCasing(muzzle, this.camera.quaternion);
        const suppressed = this.suppressedWeapons.has(config.id);
        this.audio.playGunshot(suppressed ? 'pistol' : config.id);
        if (this.onGunshot) this.onGunshot(origin, config, suppressed ? 14 : 34);

        let totalDamage = 0;
        let hitCount = 0;
        let nearestDistance = Infinity;
        let lethal = false;
        for (let pellet = 0; pellet < config.pellets; pellet++) {
            const radius = spread * Math.sqrt(Math.random());
            const theta = Math.random() * Math.PI * 2;
            const direction = forward.clone()
                .addScaledVector(right, Math.cos(theta) * radius)
                .addScaledVector(up, Math.sin(theta) * radius)
                .normalize();
            const result = this._castTarget(origin, direction, config.maxRange);
            if (Math.random() <= config.tracerChance) this.effects.spawnTracer(muzzle, result.point);
            if (result.hit) {
                const damage = this._damageTarget(result.target, config.damage, result.critical, result.point, result.normal);
                totalDamage += damage;
                hitCount += 1;
                nearestDistance = Math.min(nearestDistance, result.distance);
                lethal = lethal || result.target.health <= 0;
            } else if (result.blocked) {
                this.effects.spawnImpact(result.point, result.normal, false);
            }
        }
        if (hitCount > 0) {
            this.hitMarkerTimer = 0.12;
            this._setFeedback(`HIT · ${totalDamage} damage${config.pellets > 1 ? ` · ${hitCount}/${config.pellets} pellets` : ''}`, `${nearestDistance.toFixed(1)} m`);
            this.audio.playHitTick(lethal);
        } else {
            this._setFeedback(`${config.name} fired · miss`, '');
        }
    }

    _updateTargets(dt) {
        for (const target of this.targets) {
            if (target.flashTimer > 0) {
                target.flashTimer = Math.max(0, target.flashTimer - dt);
                if (target.flashTimer === 0 && target.health > 0) {
                    target.materials.forEach((material, index) => material.color.copy(target.baseColors[index]));
                }
            }
            if (target.resetTimer > 0) {
                target.resetTimer -= dt;
                if (target.resetTimer <= 0) this.resetTarget(target.id);
            }
        }
    }

    unregisterTarget(id) {
        const idx = this.targets.findIndex((entry) => entry.id === id);
        if (idx === -1) return false;
        const [removed] = this.targets.splice(idx, 1);
        this.targetMeshes = this.targetMeshes.filter((mesh) => mesh.userData.combatTarget !== removed);
        if (this.onTargetsChanged) this.onTargetsChanged();
        return true;
    }

    resetTarget(id) {
        const target = this.targets.find((entry) => entry.id === id);
        if (!target) return false;
        target.health = target.maxHealth;
        target.resetTimer = 0;
        target.flashTimer = 0;
        target.root.position.copy(target.resetPosition);
        target.root.visible = true;
        target.healthFill.scale.x = 1;
        target.healthFill.position.x = 0;
        target.healthMaterial.color.setHex(0x34d399);
        target.materials.forEach((material, index) => material.color.copy(target.baseColors[index]));
        if (this.onTargetsChanged) this.onTargetsChanged();
        return true;
    }

    resetTargets() {
        this.targets.forEach((target) => this.resetTarget(target.id));
    }

    getViewmodelAnimation() {
        const config = WEAPON_CONFIGS[this.activeWeaponId];
        const isAiming = Boolean(config && config.category === 'firearm' && this.input.adsHeld && !this.isReloading);
        return {
            attack: this.attack ? { phase: this.attack.phase, progress: this.attack.progress, direction: this.attack.direction } : null,
            reloading: this.isReloading,
            reloadProgress: this.reloadProgress,
            recoil: this.recoil,
            isAiming,
            adsFovOffset: isAiming ? (config.id === 'sniper_rifle' ? -36 : -14) : 0,
            cycleAction: config?.cycleAction || null,
            cycleProgress: this.cycleTimer > 0 ? Math.sin((1 - this.cycleTimer / 0.24) * Math.PI) : 0
        };
    }

    getHUDState() {
        const config = WEAPON_CONFIGS[this.activeWeaponId];
        if (!config) return { weapon: null };
        if (config.category === 'melee') {
            return {
                weapon: config,
                stamina: this.vitals ? this.vitals.stamina : 0,
                feedback: this.feedbackText,
                feedbackRange: this.feedbackRange,
                feedbackTimer: this.feedbackTimer,
                lastHitLethal: this.lastHitLethal
            };
        }
        const magazine = this.magazines.get(config.id);
        return {
            weapon: config,
            ammo: {
                magazine: magazine ? magazine.magazine : 0,
                reserve: this.reserveAmmo.get(config.ammoType) || 0
            },
            crosshairSpread: this.bloomDeg * 0.045 + this.input.moveSpeedRatio * 0.09,
            isReloading: this.isReloading,
            reloadProgress: this.reloadProgress,
            feedback: this.feedbackText,
            feedbackRange: this.feedbackRange,
            feedbackTimer: this.feedbackTimer,
            lastHitLethal: this.lastHitLethal
        };
    }

    updateHud() {
        if (this.hud && this.hud.setCombatState) {
            this.hud.setCombatState(this.getHUDState(), this.hitMarkerTimer);
        }
    }

    update(dt) {
        const config = WEAPON_CONFIGS[this.activeWeaponId];
        this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
        this.recoil *= Math.exp(-dt * 14);
        this.cycleTimer = Math.max(0, this.cycleTimer - dt);
        this.hitMarkerTimer = Math.max(0, this.hitMarkerTimer - dt);
        this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
        this._updateTargets(dt);
        this.effects.update(dt);

        if (!config) {
            this.input.primaryJustPressed = false;
            this.input.reloadPressed = false;
            this.updateHud();
            return;
        }

        this.bloomDeg = config.category === 'firearm'
            ? Math.max(0, this.bloomDeg - config.bloomRecoveryRate * dt)
            : 0;

        if (this.input.reloadPressed) {
            this.startReload();
            this.input.reloadPressed = false;
        }
        if (this.isReloading) {
            this.reloadProgress = Math.min(1, this.reloadProgress + dt / config.reloadDuration);
            if (this.reloadProgress >= 1) this._finishReload(config);
        }

        const wantsAttack = config.category === 'firearm' && config.fireMode === 'auto'
            ? this.input.primaryHeld || this.input.primaryJustPressed
            : this.input.primaryJustPressed;
        if (wantsAttack && !this.isReloading && this.cooldownTimer <= 0) {
            if (config.category === 'melee') {
                if (!this.attack) this._startMelee(config);
            } else {
                this._fire(config);
            }
        }
        this.input.primaryJustPressed = false;

        if (this.attack) {
            const attack = this.attack;
            attack.previousProgress = attack.progress;
            attack.elapsed = Math.min(config.attackDuration, attack.elapsed + dt);
            attack.progress = clamp01(attack.elapsed / config.attackDuration);
            if (attack.progress < config.hitWindow[0]) attack.phase = 'windup';
            else if (attack.progress <= config.hitWindow[1]) attack.phase = 'active';
            else attack.phase = 'recovery';
            if (attack.phase === 'active') this._sweepMelee(attack);
            if (attack.progress >= 1) this.attack = null;
        }

        this.updateHud();
    }
}
