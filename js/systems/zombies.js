import * as THREE from 'three';

const ZOMBIE_ARCHETYPES = Object.freeze({
    walker: {
        label: 'Infected Walker',
        health: 90,
        speed: 1.85,
        damage: 14,
        attackRange: 1.65,
        attackCooldown: 1.25,
        aggroRange: 22,
        scale: 1.0,
        skinColor: 0x6b7f6e,
        clothColor: 0x334155,
        eyeColor: 0xf43f5e
    },
    runner: {
        label: 'Feral Runner',
        health: 60,
        speed: 3.65,
        damage: 10,
        attackRange: 1.55,
        attackCooldown: 0.85,
        aggroRange: 26,
        scale: 0.92,
        skinColor: 0x7c6f64,
        clothColor: 0x7f1d1d,
        eyeColor: 0xfbbf24
    },
    brute: {
        label: 'Armored Brute',
        health: 200,
        speed: 1.25,
        damage: 24,
        attackRange: 1.95,
        attackCooldown: 1.65,
        aggroRange: 20,
        scale: 1.28,
        skinColor: 0x4b5563,
        clothColor: 0x1e293b,
        eyeColor: 0xf97316
    }
});

export class ZombieSystem {
    constructor({ scene, combat, vitals, audio, hud, furnitureSystem, environment = null, assetRegistry = null }) {
        this.scene = scene;
        this.combat = combat;
        this.vitals = vitals;
        this.audio = audio;
        this.hud = hud;
        this.furniture = furnitureSystem;
        this.environment = environment;
        this.assetRegistry = assetRegistry;
        this.holdoutMode = false;

        this.zombies = [];
        this.spawnPoints = [];
        this.wave = 0;
        this.kills = 0;
        this.waveCooldown = 0;
        this.enabled = true;
        this._nextId = 1;
        this._groanTimer = 3.5;

        this._initDefaultSpawns();
        this.spawnWave(1);
    }

    _initDefaultSpawns() {
        const radius = 24;
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            this.spawnPoints.push({
                x: Math.cos(angle) * radius,
                z: -20 + Math.sin(angle) * radius
            });
        }
    }

    setSpawnPoints(points) {
        if (Array.isArray(points) && points.length > 0) {
            this.spawnPoints = points.map((p) => ({ x: Number(p.x) || 0, z: Number(p.z) || 0 }));
        }
    }

    clearAll() {
        for (const z of this.zombies) {
            this.combat.unregisterTarget(z.target.id);
            this.scene.remove(z.root);
        }
        this.zombies = [];
    }

    reset() {
        this.clearAll();
        this.wave = 0;
        this.kills = 0;
        this.waveCooldown = 0;
        this.spawnWave(1);
    }

    spawnWave(waveNumber = this.wave + 1) {
        this.wave = waveNumber;
        const nightBonus = (this.environment && this.environment.isNight()) ? 2 : 0;
        const holdoutBonus = this.holdoutMode ? 3 : 0;
        const count = Math.min(16, 3 + waveNumber * 2 + nightBonus + holdoutBonus);
        for (let i = 0; i < count; i++) {
            const sp = this.spawnPoints[i % this.spawnPoints.length];
            const jitterX = (Math.random() - 0.5) * 3.5;
            const jitterZ = (Math.random() - 0.5) * 3.5;
            const roll = Math.random();
            let type = 'walker';
            if (waveNumber >= 2 && roll > 0.65) type = 'runner';
            if (waveNumber >= 3 && roll > 0.86) type = 'brute';
            this.spawnZombie(type, sp.x + jitterX, sp.z + jitterZ);
        }
        if (this.hud && waveNumber > 1) {
            this.hud.pushToast(`Wave ${waveNumber} inbound · ${count} hostiles detected`, '#fb7185');
        }
    }

    spawnZombie(type = 'walker', x = 0, z = -34) {
        const spec = ZOMBIE_ARCHETYPES[type] || ZOMBIE_ARCHETYPES.walker;
        const id = `zombie-${this._nextId++}`;
        const root = new THREE.Group();
        root.position.set(x, 0, z);
        root.scale.setScalar(spec.scale);

        const skinMat = new THREE.MeshStandardMaterial({ color: spec.skinColor, roughness: 0.78, metalness: 0.05 });
        const clothMat = new THREE.MeshStandardMaterial({ color: spec.clothColor, roughness: 0.85, metalness: 0.08 });
        const eyeMat = new THREE.MeshBasicMaterial({ color: spec.eyeColor });
        const materials = [skinMat, clothMat];

        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.3), clothMat);
        torso.position.y = 1.08;
        torso.castShadow = true;
        torso.receiveShadow = true;

        const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.36), skinMat);
        head.position.y = 1.66;
        head.castShadow = true;
        head.userData.critical = true;

        const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.03), eyeMat);
        leftEye.position.set(-0.08, 1.69, 0.18);
        const rightEye = leftEye.clone();
        rightEye.position.x = 0.08;

        const armGeo = new THREE.BoxGeometry(0.16, 0.62, 0.16);
        const leftArm = new THREE.Mesh(armGeo, skinMat);
        leftArm.position.set(-0.37, 1.24, 0.22);
        leftArm.rotation.x = -Math.PI * 0.42;
        leftArm.castShadow = true;

        const rightArm = new THREE.Mesh(armGeo, skinMat);
        rightArm.position.set(0.37, 1.24, 0.22);
        rightArm.rotation.x = -Math.PI * 0.42;
        rightArm.castShadow = true;

        const legGeo = new THREE.BoxGeometry(0.2, 0.72, 0.22);
        const leftLeg = new THREE.Mesh(legGeo, clothMat);
        leftLeg.position.set(-0.14, 0.36, 0);
        leftLeg.castShadow = true;
        const rightLeg = new THREE.Mesh(legGeo, clothMat);
        rightLeg.position.set(0.14, 0.36, 0);
        rightLeg.castShadow = true;

        const healthBack = new THREE.Mesh(
            new THREE.PlaneGeometry(0.86, 0.09),
            new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })
        );
        healthBack.position.set(0, 2.08, 0);

        const healthMaterial = new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide });
        const healthFill = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.055), healthMaterial);
        healthFill.position.set(0, 2.08, 0.008);

        root.add(torso, head, leftEye, rightEye, leftArm, rightArm, leftLeg, rightLeg, healthBack, healthFill);
        this.scene.add(root);

        const zombie = {
            id,
            type,
            spec,
            root,
            leftArm,
            rightArm,
            leftLeg,
            rightLeg,
            healthBar: [healthBack, healthFill],
            state: 'patrol',
            aggroTimer: 0,
            attackTimer: 0,
            wanderAngle: Math.random() * Math.PI * 2,
            wanderTimer: 1 + Math.random() * 2.5,
            walkPhase: Math.random() * Math.PI * 2,
            dead: false,
            deathTimer: 0,
            target: null
        };

        zombie.target = this.combat.registerTarget({
            id,
            name: spec.label,
            root,
            meshes: [torso, head, leftArm, rightArm, leftLeg, rightLeg],
            health: spec.health,
            maxHealth: spec.health,
            isEnemy: true,
            materials,
            baseColors: materials.map((m) => m.color.getHex()),
            healthFill,
            healthMaterial,
            onDamaged: () => {
                zombie.state = 'chase';
                zombie.aggroTimer = 14;
            },
            onKilled: () => {
                this._handleZombieKilled(zombie);
            }
        });

        this.zombies.push(zombie);
        return zombie;
    }

    alertNearby(origin, radius = 32) {
        const rSq = radius * radius;
        for (const z of this.zombies) {
            if (z.dead) continue;
            if (z.root.position.distanceToSquared(origin) <= rSq) {
                z.state = 'chase';
                z.aggroTimer = Math.max(z.aggroTimer, 10);
            }
        }
    }

    _handleZombieKilled(zombie) {
        if (zombie.dead) return;
        zombie.dead = true;
        zombie.deathTimer = 1.2;
        this.kills += 1;
        this.combat.unregisterTarget(zombie.target.id);
        if (this.audio && this.audio.playZombieGroan) {
            this.audio.playZombieGroan(0.55, zombie.root.position);
        }
        if (this.hud) {
            this.hud.pushToast(`${zombie.spec.label} eliminated (${this.kills} kills)`, '#34d399');
        }
    }

    _resolveObstacles(pos, radius = 0.42) {
        if (!this.furniture || !this.furniture.aabbColliders) return;
        for (const box of this.furniture.aabbColliders) {
            const nearX = Math.max(box.minX, Math.min(pos.x, box.maxX));
            const nearZ = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
            const dx = pos.x - nearX;
            const dz = pos.z - nearZ;
            const dSq = dx * dx + dz * dz;
            if (dSq < radius * radius) {
                const dist = Math.sqrt(dSq) || 0.001;
                const overlap = radius - dist;
                pos.x += (dx / dist) * overlap;
                pos.z += (dz / dist) * overlap;
            }
        }
    }

    update(dt, playerPosition, cameraPosition, playerYaw = 0) {
        if (!this.enabled) return;

        let aliveCount = 0;
        this._groanTimer -= dt;
        if (this._groanTimer <= 0 && this.zombies.length > 0) {
            this._groanTimer = 4.5 + Math.random() * 5;
            const sample = this.zombies[Math.floor(Math.random() * this.zombies.length)];
            if (sample && this.audio && this.audio.playZombieGroan) {
                this.audio.playZombieGroan(0.95, sample.root.position);
            }
        }

        for (let i = this.zombies.length - 1; i >= 0; i--) {
            const z = this.zombies[i];
            if (z.dead) {
                z.deathTimer -= dt;
                z.root.rotation.x = THREE.MathUtils.lerp(z.root.rotation.x, -Math.PI * 0.48, dt * 8);
                z.root.position.y = THREE.MathUtils.lerp(z.root.position.y, 0.18, dt * 8);
                if (z.deathTimer <= 0) {
                    this.scene.remove(z.root);
                    this.zombies.splice(i, 1);
                }
                continue;
            }

            aliveCount += 1;
            z.attackTimer = Math.max(0, z.attackTimer - dt);
            z.aggroTimer = Math.max(0, z.aggroTimer - dt);

            const dx = playerPosition.x - z.root.position.x;
            const dz = playerPosition.z - z.root.position.z;
            const dist = Math.hypot(dx, dz);

            const isNight = Boolean(this.environment && this.environment.isNight());
            const effectiveAggro = z.spec.aggroRange * (isNight ? 1.35 : 1.0) * (this.holdoutMode ? 1.5 : 1.0);
            const speedMult = isNight ? 1.25 : 1.0;

            if (dist <= effectiveAggro || this.holdoutMode) {
                z.state = 'chase';
                z.aggroTimer = 8;
            } else if (z.aggroTimer <= 0) {
                z.state = 'patrol';
            }

            let moveX = 0;
            let moveZ = 0;
            let moveSpeed = 0;

            if (z.state === 'chase' && !this.vitals.isDead) {
                if (dist > z.spec.attackRange * 0.85) {
                    const inv = 1 / Math.max(0.001, dist);
                    moveX = dx * inv;
                    moveZ = dz * inv;
                    moveSpeed = z.spec.speed * speedMult;
                } else if (z.attackTimer <= 0) {
                    z.attackTimer = z.spec.attackCooldown;
                    this.vitals.takeDamage(z.spec.damage);
                    if (this.audio && this.audio.playHurtSound) this.audio.playHurtSound();
                    if (this.hud && this.hud.triggerDamageFlash) {
                        this.hud.triggerDamageFlash(z.root.position, playerPosition, playerYaw);
                    }
                }
            } else {
                z.wanderTimer -= dt;
                if (z.wanderTimer <= 0) {
                    z.wanderAngle += (Math.random() - 0.5) * 2.2;
                    z.wanderTimer = 2 + Math.random() * 3;
                }
                moveX = Math.cos(z.wanderAngle);
                moveZ = Math.sin(z.wanderAngle);
                moveSpeed = z.spec.speed * 0.4;
            }

            // Soft separation from other zombies
            for (let j = 0; j < this.zombies.length; j++) {
                if (i === j || this.zombies[j].dead) continue;
                const other = this.zombies[j];
                const sx = z.root.position.x - other.root.position.x;
                const sz = z.root.position.z - other.root.position.z;
                const sSq = sx * sx + sz * sz;
                if (sSq > 0.0001 && sSq < 1.1) {
                    const sDist = Math.sqrt(sSq);
                    moveX += (sx / sDist) * 0.7;
                    moveZ += (sz / sDist) * 0.7;
                }
            }

            if (moveSpeed > 0.01) {
                const len = Math.hypot(moveX, moveZ) || 1;
                z.root.position.x += (moveX / len) * moveSpeed * dt;
                z.root.position.z += (moveZ / len) * moveSpeed * dt;
                this._resolveObstacles(z.root.position, 0.44 * z.spec.scale);
                const targetYaw = Math.atan2(moveX, moveZ);
                z.root.rotation.y = targetYaw;
                z.walkPhase += dt * moveSpeed * 3.4;
                const swing = Math.sin(z.walkPhase) * 0.55;
                z.leftLeg.rotation.x = swing;
                z.rightLeg.rotation.x = -swing;
                z.leftArm.rotation.x = -Math.PI * 0.42 + swing * 0.25;
                z.rightArm.rotation.x = -Math.PI * 0.42 - swing * 0.25;
            }

            // Billboard health bar toward camera
            if (cameraPosition) {
                for (const bar of z.healthBar) {
                    bar.lookAt(cameraPosition);
                }
            }
        }

        if (aliveCount === 0) {
            this.waveCooldown += dt;
            if (this.waveCooldown >= 4.0) {
                this.waveCooldown = 0;
                this.spawnWave(this.wave + 1);
            }
        }
    }
}
