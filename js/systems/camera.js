import * as THREE from 'three';
import { Config } from '../core/config.js';
class Spring1D {
            constructor(initial = 0, stiffness = 180, damping = 18) {
                this.x = initial;
                this.v = 0;
                this.target = initial;
                this.k = stiffness;
                this.c = damping;
            }

            impulse(dv) {
                this.v += dv;
            }

            step(dt) {
                const f = this.x - this.target;
                const a = -this.k * f - this.c * this.v;
                this.v += a * dt;
                this.x += this.v * dt;
                return this.x;
            }
        }

        class FirstPersonCameraRig {
            constructor(camera, tuner) {
                this.camera = camera;
                this.tuner = tuner;
                this.yaw = 0;
                this.pitch = 0;

                this.bobPhase = 0;
                this.prevStepSin = 0;
                this.breathPhase = 0;

                this.eyeHeightSpring = new Spring1D(Config.STANDING_EYE_HEIGHT, 160, 18);
                this.bobXSpring = new Spring1D(0, 220, 20);
                this.bobYSpring = new Spring1D(0, 260, 22);
                this.rollSpring = new Spring1D(0, 180, 18);
                this.pitchSpring = new Spring1D(0, 210, 19);
                this.fovSpring = new Spring1D(Config.BASE_FOV, 140, 18);
            }

            setLookAngles(yaw, pitch) {
                this.yaw = yaw;
                this.pitch = Math.max(Config.MIN_PITCH, Math.min(Config.MAX_PITCH, pitch));
            }

            onJump() {
                this.pitchSpring.impulse(0.65 * this.tuner.landingIntensity);
                this.bobYSpring.impulse(-0.18 * this.tuner.landingIntensity);
            }

            onLand(impactSpeed) {
                const intensity = Math.min(1.6, Math.max(0.25, impactSpeed / 7.5)) * this.tuner.landingIntensity;
                this.bobYSpring.impulse(-1.45 * intensity);
                this.pitchSpring.impulse(-1.35 * intensity);
                this.rollSpring.impulse((Math.random() > 0.5 ? 1 : -1) * 0.55 * intensity);
            }

            update(dt, { speed, moveInput, isGrounded, isCrouching, isSprinting, yawDelta, adsFovOffset = 0 }, onFootstepCallback) {
                const targetEye = isCrouching ? Config.CROUCHING_EYE_HEIGHT : Config.STANDING_EYE_HEIGHT;
                this.eyeHeightSpring.target = targetEye;
                const eyeHeight = this.eyeHeightSpring.step(dt);

                const horizSpeed = speed;
                const moveRatio = Math.min(1.3, horizSpeed / Config.WALK_SPEED);

                if (isGrounded && horizSpeed > 0.35) {
                    const freq = isSprinting ? 11.4 : (isCrouching ? 6.2 : 8.6);
                    this.bobPhase += dt * freq * Math.max(0.65, moveRatio);

                    const bobAmp = (isSprinting ? 0.048 : (isCrouching ? 0.016 : 0.028)) * this.tuner.bobIntensity;
                    this.bobXSpring.target = Math.cos(this.bobPhase) * bobAmp * 1.15;
                    this.bobYSpring.target = Math.abs(Math.sin(this.bobPhase)) * -bobAmp;

                    const stepSin = Math.sin(this.bobPhase);
                    if (this.prevStepSin >= 0 && stepSin < 0) {
                        const heelKick = (isSprinting ? 0.42 : 0.22) * this.tuner.landingIntensity;
                        this.bobYSpring.impulse(-heelKick);
                        this.rollSpring.impulse((Math.cos(this.bobPhase) >= 0 ? 1 : -1) * heelKick * 0.65);
                        if (onFootstepCallback) onFootstepCallback(moveRatio, isSprinting);
                    }
                    this.prevStepSin = stepSin;
                } else {
                    this.bobXSpring.target = 0;
                    this.bobYSpring.target = 0;
                    this.prevStepSin = 0;
                }

                // Subtle respiration sway
                this.breathPhase += dt * 1.8;
                const breathY = Math.sin(this.breathPhase) * 0.0045;
                const breathPitch = Math.cos(this.breathPhase) * 0.0022;

                // Strafe banking & turn inertia roll
                const strafeBank = -moveInput.x * (isSprinting ? 0.032 : 0.020) * this.tuner.tiltIntensity;
                const turnInertia = Math.max(-0.035, Math.min(0.035, -yawDelta * 0.35)) * this.tuner.tiltIntensity;
                this.rollSpring.target = strafeBank + turnInertia;
                this.pitchSpring.target = isSprinting ? -0.018 * this.tuner.tiltIntensity : 0;

                const offsetX = this.bobXSpring.step(dt);
                const offsetY = this.bobYSpring.step(dt) + breathY;
                const extraRoll = this.rollSpring.step(dt);
                const extraPitch = this.pitchSpring.step(dt) + breathPitch;

                // Dynamic FOV kick
                const sprintBoost = isSprinting ? Config.SPRINT_FOV_BOOST * this.tuner.fovIntensity : 0;
                const crouchOffset = isCrouching ? Config.CROUCH_FOV_OFFSET * this.tuner.fovIntensity : 0;
                this.fovSpring.target = Config.BASE_FOV + sprintBoost + crouchOffset + adsFovOffset;
                const currentFov = this.fovSpring.step(dt);
                if (Math.abs(this.camera.fov - currentFov) > 0.02) {
                    this.camera.fov = currentFov;
                    this.camera.updateProjectionMatrix();
                }

                // Apply local offsets rotated by yaw
                const rightX = Math.cos(this.yaw);
                const rightZ = -Math.sin(this.yaw);
                this.camera.position.x += rightX * offsetX;
                this.camera.position.y += eyeHeight + offsetY;
                this.camera.position.z += rightZ * offsetX;

                const euler = new THREE.Euler(this.pitch + extraPitch, this.yaw, extraRoll, 'YXZ');
                this.camera.quaternion.setFromEuler(euler);
            }
        }

        /* ============================================================================
         * SECTION 06: FLAT TERRAIN & TESTING GROUNDS ENVIRONMENT (FlatWorld)
         * Description: Constructs the 400x400m flat terrain with procedural grid
         *              textures, range rings, directional lighting, and the 34x34m
         *              Testing Grounds compound slab, beacons, and overhead sign.
         * Key Classes / Exports: FlatWorld
         * Dependencies: THREE, Config
         * ============================================================================ */

export { Spring1D, FirstPersonCameraRig };
