import * as THREE from 'three';
import { Config } from '../core/config.js';
class InputController {
            constructor(canvas, callbacks = {}) {
                this.canvas = canvas;
                this.callbacks = callbacks;
                this.keys = new Set();
                this.yaw = 0;
                this.pitch = 0;
                this.yawDelta = 0;
                this.isPointerLocked = false;
                this.isDragging = false;
                this.lastPointer = { x: 0, y: 0 };
                this.primaryHeld = false;
                this.primaryJustPressed = false;
                this.secondaryHeld = false;
                this.reloadJustPressed = false;

                this.touchMove = { x: 0, y: 0 };
                this.touchSprint = false;
                this.touchCrouch = false;

                this._bindEvents();
            }

            requestLock() {
                if (this.canvas.requestPointerLock) {
                    try {
                        this.canvas.requestPointerLock();
                    } catch (_) {}
                }
            }

            exitLock() {
                if (document.pointerLockElement && document.exitPointerLock) {
                    try {
                        document.exitPointerLock();
                    } catch (_) {}
                }
            }

            _bindEvents() {
                document.addEventListener('pointerlockchange', () => {
                    this.isPointerLocked = document.pointerLockElement === this.canvas;
                    if (!this.isPointerLocked) this.primaryHeld = false;
                    if (this.callbacks.onLockChange) {
                        this.callbacks.onLockChange(this.isPointerLocked);
                    }
                });

                this.canvas.addEventListener('mousedown', (e) => {
                    if (this.callbacks.onUserGesture) this.callbacks.onUserGesture();
                    if (this.callbacks.isModalOpen && this.callbacks.isModalOpen()) return;

                    if (!this.isPointerLocked) {
                        this.requestLock();
                        this.isDragging = true;
                        this.lastPointer.x = e.clientX;
                        this.lastPointer.y = e.clientY;
                    } else if (e.button === 0) {
                        this.primaryHeld = true;
                        this.primaryJustPressed = true;
                        if (this.callbacks.onPrimaryAction) this.callbacks.onPrimaryAction();
                    } else if (e.button === 2) {
                        this.secondaryHeld = true;
                    }
                });

                this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
                window.addEventListener('mouseup', (e) => {
                    this.isDragging = false;
                    if (e.button === 0) this.primaryHeld = false;
                    if (e.button === 2) this.secondaryHeld = false;
                });

                window.addEventListener('mousemove', (e) => {
                    if (this.callbacks.isModalOpen && this.callbacks.isModalOpen()) return;
                    const sensitivity = 0.0022;
                    if (this.isPointerLocked) {
                        const dx = e.movementX || 0;
                        const dy = e.movementY || 0;
                        this.yaw -= dx * sensitivity;
                        this.pitch = Math.max(Config.MIN_PITCH, Math.min(Config.MAX_PITCH, this.pitch - dy * sensitivity));
                        this.yawDelta -= dx * sensitivity;
                    } else if (this.isDragging) {
                        const dx = e.clientX - this.lastPointer.x;
                        const dy = e.clientY - this.lastPointer.y;
                        this.lastPointer.x = e.clientX;
                        this.lastPointer.y = e.clientY;
                        this.yaw -= dx * sensitivity * 1.25;
                        this.pitch = Math.max(Config.MIN_PITCH, Math.min(Config.MAX_PITCH, this.pitch - dy * sensitivity * 1.25));
                        this.yawDelta -= dx * sensitivity;
                    }
                });

                window.addEventListener('wheel', (e) => {
                    if (this.callbacks.isModalOpen && this.callbacks.isModalOpen()) return;
                    if (this.callbacks.onHotbarScroll && Math.abs(e.deltaY) > 0) {
                        this.callbacks.onHotbarScroll(e.deltaY > 0 ? 1 : -1);
                    }
                }, { passive: true });

                window.addEventListener('keydown', (e) => {
                    if (this.callbacks.onUserGesture) this.callbacks.onUserGesture();
                    const code = e.code;

                    if (code === 'F3' && this.callbacks.onToggleDevMenu) {
                        e.preventDefault();
                        this.callbacks.onToggleDevMenu();
                        return;
                    }

                    if (code === 'Tab' || code === 'KeyI') {
                        e.preventDefault();
                        if (this.callbacks.onToggleInventory) this.callbacks.onToggleInventory();
                        return;
                    }

                    if (code === 'Escape' && this.callbacks.isModalOpen && this.callbacks.isModalOpen()) {
                        e.preventDefault();
                        if (this.callbacks.onCloseOverlay) this.callbacks.onCloseOverlay();
                        else if (this.callbacks.onCloseInventory) this.callbacks.onCloseInventory();
                        return;
                    }

                    if (this.callbacks.isModalOpen && this.callbacks.isModalOpen()) return;

                    this.keys.add(code);

                    if (code.startsWith('Digit')) {
                        const num = parseInt(code.replace('Digit', ''), 10);
                        if (num >= 1 && num <= 8 && this.callbacks.onHotbarKey) {
                            this.callbacks.onHotbarKey(num - 1);
                        }
                    } else if (code === 'KeyE' && this.callbacks.onInteract) {
                        this.callbacks.onInteract();
                    } else if (code === 'KeyQ' && this.callbacks.onDrop) {
                        this.callbacks.onDrop();
                    } else if (code === 'KeyF' && this.callbacks.onToggleFlashlight) {
                        this.callbacks.onToggleFlashlight();
                    } else if (code === 'KeyR' && !e.repeat) {
                        this.reloadJustPressed = true;
                    } else if (code === 'KeyM' && this.callbacks.onToggleMute) {
                        this.callbacks.onToggleMute();
                    } else if (code === 'KeyB' && this.callbacks.onBuildBarricade) {
                        this.callbacks.onBuildBarricade();
                    }
                });

                window.addEventListener('keyup', (e) => {
                    this.keys.delete(e.code);
                });

                this._bindTouchControls();
            }

            _bindTouchControls() {
                const joyZone = document.getElementById('joystick-zone');
                const joyNub = document.getElementById('joystick-nub');
                let joyTouchId = null;
                let lookTouchId = null;
                let lastTouchLook = { x: 0, y: 0 };

                if (joyZone && joyNub) {
                    joyZone.addEventListener('touchstart', (e) => {
                        e.preventDefault();
                        const t = e.changedTouches[0];
                        joyTouchId = t.identifier;
                    }, { passive: false });

                    joyZone.addEventListener('touchmove', (e) => {
                        e.preventDefault();
                        for (const t of e.changedTouches) {
                            if (t.identifier === joyTouchId) {
                                const rect = joyZone.getBoundingClientRect();
                                const cx = rect.left + rect.width * 0.5;
                                const cy = rect.top + rect.height * 0.5;
                                const maxR = rect.width * 0.36;
                                let dx = t.clientX - cx;
                                let dy = t.clientY - cy;
                                const dist = Math.hypot(dx, dy);
                                if (dist > maxR) {
                                    dx = (dx / dist) * maxR;
                                    dy = (dy / dist) * maxR;
                                }
                                joyNub.style.transform = `translate(${dx}px, ${dy}px)`;
                                this.touchMove.x = dx / maxR;
                                this.touchMove.y = -dy / maxR;
                            }
                        }
                    }, { passive: false });

                    const resetJoy = (e) => {
                        for (const t of e.changedTouches) {
                            if (t.identifier === joyTouchId) {
                                joyTouchId = null;
                                joyNub.style.transform = 'translate(0px, 0px)';
                                this.touchMove.x = 0;
                                this.touchMove.y = 0;
                            }
                        }
                    };
                    joyZone.addEventListener('touchend', resetJoy);
                    joyZone.addEventListener('touchcancel', resetJoy);
                }

                this.canvas.addEventListener('touchstart', (e) => {
                    if (this.callbacks.onUserGesture) this.callbacks.onUserGesture();
                    for (const t of e.changedTouches) {
                        if (lookTouchId === null) {
                            lookTouchId = t.identifier;
                            lastTouchLook = { x: t.clientX, y: t.clientY };
                        }
                    }
                }, { passive: true });

                this.canvas.addEventListener('touchmove', (e) => {
                    for (const t of e.changedTouches) {
                        if (t.identifier === lookTouchId) {
                            const dx = t.clientX - lastTouchLook.x;
                            const dy = t.clientY - lastTouchLook.y;
                            lastTouchLook = { x: t.clientX, y: t.clientY };
                            this.yaw -= dx * 0.0045;
                            this.pitch = Math.max(Config.MIN_PITCH, Math.min(Config.MAX_PITCH, this.pitch - dy * 0.0045));
                            this.yawDelta -= dx * 0.0045;
                        }
                    }
                }, { passive: true });

                const endLook = (e) => {
                    for (const t of e.changedTouches) {
                        if (t.identifier === lookTouchId) lookTouchId = null;
                    }
                };
                this.canvas.addEventListener('touchend', endLook);
                this.canvas.addEventListener('touchcancel', endLook);

                const bindBtn = (id, downFn, upFn) => {
                    const el = document.getElementById(id);
                    if (!el) return;
                    el.addEventListener('touchstart', (e) => { e.preventDefault(); downFn(); }, { passive: false });
                    if (upFn) el.addEventListener('touchend', (e) => { e.preventDefault(); upFn(); }, { passive: false });
                };

                bindBtn('btn-touch-jump', () => this.keys.add('Space'), () => this.keys.delete('Space'));
                bindBtn('btn-touch-sprint', () => { this.touchSprint = !this.touchSprint; });
                bindBtn('btn-touch-crouch', () => { this.touchCrouch = !this.touchCrouch; });
                bindBtn('btn-touch-interact', () => { if (this.callbacks.onInteract) this.callbacks.onInteract(); });
                bindBtn('btn-touch-use', () => {
                    this.primaryHeld = true;
                    this.primaryJustPressed = true;
                    if (this.callbacks.onPrimaryAction) this.callbacks.onPrimaryAction();
                }, () => { this.primaryHeld = false; });
            }

            getMovementState() {
                let forward = 0;
                let right = 0;
                if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
                if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
                if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) right += 1;
                if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) right -= 1;

                forward += this.touchMove.y;
                right += this.touchMove.x;

                const mag = Math.hypot(forward, right);
                if (mag > 1) {
                    forward /= mag;
                    right /= mag;
                }

                const yawDelta = this.yawDelta;
                this.yawDelta = 0;

                return {
                    moveInput: { x: right, y: forward },
                    jumpPressed: this.keys.has('Space'),
                    sprintPressed: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchSprint,
                    crouchPressed: this.keys.has('KeyC') || this.keys.has('ControlLeft') || this.touchCrouch,
                    yaw: this.yaw,
                    pitch: this.pitch,
                    yawDelta
                };
            }

            consumeCombatInput() {
                const state = {
                    primaryHeld: this.primaryHeld,
                    primaryJustPressed: this.primaryJustPressed,
                    adsHeld: this.secondaryHeld,
                    reloadPressed: this.reloadJustPressed
                };
                this.primaryJustPressed = false;
                this.reloadJustPressed = false;
                return state;
            }
        }

        class PlayerController {
            constructor(camera, cameraRig, audio, furnitureSystem) {
                this.camera = camera;
                this.cameraRig = cameraRig;
                this.audio = audio;
                this.furniture = furnitureSystem;

                this.position = new THREE.Vector3(
                    Config.PLAYER_SPAWN.x,
                    Config.PLAYER_SPAWN.y,
                    Config.PLAYER_SPAWN.z
                );
                this.velocity = new THREE.Vector3();
                this.isGrounded = true;
                this.isCrouching = false;
                this.isSprinting = false;
                this.wasGrounded = true;
            }

            update(dt, inputState, vitals) {
                const { moveInput, jumpPressed, sprintPressed, crouchPressed, yaw, pitch, yawDelta } = inputState;

                this.isCrouching = crouchPressed;
                const wantsSprint = sprintPressed && !this.isCrouching && moveInput.y > 0.25 && vitals.canSprint();
                this.isSprinting = wantsSprint;

                const targetSpeed = this.isCrouching
                    ? Config.CROUCH_SPEED
                    : (this.isSprinting ? Config.SPRINT_SPEED : Config.WALK_SPEED);

                // World-space movement direction from yaw
                const forwardX = -Math.sin(yaw);
                const forwardZ = -Math.cos(yaw);
                const rightX = Math.cos(yaw);
                const rightZ = -Math.sin(yaw);

                const wishX = forwardX * moveInput.y + rightX * moveInput.x;
                const wishZ = forwardZ * moveInput.y + rightZ * moveInput.x;

                // Ground friction
                if (this.isGrounded) {
                    const drop = Math.hypot(this.velocity.x, this.velocity.z) * Config.FRICTION * dt;
                    const horiz = Math.hypot(this.velocity.x, this.velocity.z);
                    if (horiz > 0.0001) {
                        const newSpeed = Math.max(0, horiz - drop);
                        const ratio = newSpeed / horiz;
                        this.velocity.x *= ratio;
                        this.velocity.z *= ratio;
                    }
                }

                // Acceleration
                const accel = this.isGrounded ? Config.GROUND_ACCEL : Config.AIR_ACCEL;
                this.velocity.x += wishX * accel * dt;
                this.velocity.z += wishZ * accel * dt;

                const currentHoriz = Math.hypot(this.velocity.x, this.velocity.z);
                if (currentHoriz > targetSpeed) {
                    const scale = targetSpeed / currentHoriz;
                    this.velocity.x *= scale;
                    this.velocity.z *= scale;
                }

                // Jump & Gravity
                if (jumpPressed && this.isGrounded && vitals.stamina >= 8) {
                    this.velocity.y = Config.JUMP_VELOCITY;
                    this.isGrounded = false;
                    vitals.stamina = Math.max(0, vitals.stamina - 8);
                    this.cameraRig.onJump();
                    this.audio.playJumpEffort();
                }

                if (!this.isGrounded) {
                    this.velocity.y -= Config.GRAVITY * dt;
                }

                // Integrate position
                this.position.x += this.velocity.x * dt;
                this.position.y += this.velocity.y * dt;
                this.position.z += this.velocity.z * dt;

                // Ground plane landing check
                if (this.position.y <= 0) {
                    if (!this.wasGrounded && this.velocity.y < -1.5) {
                        const impact = Math.abs(this.velocity.y);
                        this.cameraRig.onLand(impact);
                        this.audio.playLandThud(impact);
                    }
                    this.position.y = 0;
                    this.velocity.y = 0;
                    this.isGrounded = true;
                }
                this.wasGrounded = this.isGrounded;

                // Resolve horizontal collisions against all 30 furniture/asset AABBs
                if (this.furniture) {
                    this.furniture.resolvePlayerCollision(this.position, Config.PLAYER_RADIUS);
                }

                // Clamp within world bounds
                this.position.x = Math.max(-Config.WORLD_BOUNDS, Math.min(Config.WORLD_BOUNDS, this.position.x));
                this.position.z = Math.max(-Config.WORLD_BOUNDS, Math.min(Config.WORLD_BOUNDS, this.position.z));

                // Sync camera base position & apply damped-spring camera kinematics
                this.camera.position.copy(this.position);
                this.cameraRig.setLookAngles(yaw, pitch);

                const finalSpeed = Math.hypot(this.velocity.x, this.velocity.z);
                this.cameraRig.update(
                    dt,
                    {
                        speed: finalSpeed,
                        moveInput,
                        isGrounded: this.isGrounded,
                        isCrouching: this.isCrouching,
                        isSprinting: this.isSprinting,
                        yawDelta
                    },
                    (intensity, sprinting) => this.audio.playFootstep(intensity, sprinting)
                );

                let gaitLabel = 'IDLE';
                if (!this.isGrounded) gaitLabel = 'AIRBORNE';
                else if (finalSpeed > 0.35) gaitLabel = this.isSprinting ? 'SPRINT' : (this.isCrouching ? 'CROUCH' : 'WALK');

                return {
                    speed: finalSpeed,
                    gaitLabel,
                    isSprinting: this.isSprinting,
                    isCrouching: this.isCrouching
                };
            }
        }

        /* ============================================================================
         * SECTION 11: SURVIVAL VITALS & STATUS SYSTEM (SurvivalVitals)
         * Description: Tracks Health, Stamina, Hunger, and Thirst, applying sprint
         *              stamina drain/regeneration, metabolic hunger/thirst decay, and
         *              instant consumable/station restoration effects.
         * Key Classes / Exports: SurvivalVitals
         * Dependencies: Config
         * ============================================================================ */

export { InputController, PlayerController };
