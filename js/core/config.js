const Config = Object.freeze({
            WORLD_SIZE: 400,
            WORLD_BOUNDS: 196,
            PLAYER_SPAWN: { x: 0, y: 0, z: 12 },
            PLAYER_RADIUS: 0.38,

            STANDING_EYE_HEIGHT: 1.70,
            CROUCHING_EYE_HEIGHT: 1.05,

            WALK_SPEED: 4.6,
            SPRINT_SPEED: 7.8,
            CROUCH_SPEED: 2.3,
            GROUND_ACCEL: 36.0,
            AIR_ACCEL: 8.0,
            FRICTION: 9.0,
            JUMP_VELOCITY: 5.6,
            GRAVITY: 15.5,

            BASE_FOV: 75,
            SPRINT_FOV_BOOST: 10,
            CROUCH_FOV_OFFSET: -3,
            MIN_PITCH: -Math.PI * 0.47,
            MAX_PITCH: Math.PI * 0.47,

            INTERACT_RANGE: 3.4,
            HOTBAR_SLOTS: 8,
            TOTAL_SLOTS: 32,
            MAX_CARRY_WEIGHT: 35.0,

            MAX_HEALTH: 100,
            MAX_STAMINA: 100,
            MAX_HUNGER: 100,
            MAX_THIRST: 100,
            STAMINA_DRAIN: 22,
            STAMINA_REGEN: 16,
            HUNGER_DRAIN_PER_SEC: 0.14,
            THIRST_DRAIN_PER_SEC: 0.20,
            STARVATION_HP_DRAIN: 1.5,

            TESTING_GROUNDS_CENTER: { x: 0, z: -20 },
            TESTING_GROUNDS_SIZE: 34,

            getDefaultTuner() {
                return {
                    bobIntensity: 1.0,
                    tiltIntensity: 1.0,
                    landingIntensity: 1.0,
                    fovIntensity: 1.0,
                    cullDistance: 26,
                    masterVolume: 0.75
                };
            }
        });

        /* ============================================================================
         * SECTION 02: PROCEDURAL WEB AUDIO ENGINE (ProceduralAudioEngine)
         * Description: Synthesizes zero-asset procedural foley using Web Audio API
         *              oscillators and filtered noise buffers for footsteps, landings,
         *              item pickups, container interactions, generator power-up, water
         *              dispenser, scanner pulses, and melee swing/impact effects.
         * Key Classes / Exports: ProceduralAudioEngine
         * Dependencies: None
         * ============================================================================ */

export { Config };
