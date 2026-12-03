import { Config } from '../core/config.js';
class SurvivalVitals {
            constructor() {
                this.reset();
            }

            reset() {
                this.health = Config.MAX_HEALTH;
                this.stamina = Config.MAX_STAMINA;
                this.hunger = 85;
                this.thirst = 80;
                this._exhaustedLock = false;
                this.isDead = false;
            }

            takeDamage(amount) {
                if (this.isDead || amount <= 0) return 0;
                const applied = Math.min(this.health, amount);
                this.health = Math.max(0, this.health - applied);
                if (this.health <= 0) this.isDead = true;
                return applied;
            }

            canSprint() {
                if (this._exhaustedLock) {
                    if (this.stamina > 22) this._exhaustedLock = false;
                    else return false;
                }
                return this.stamina > 2;
            }

            update(dt, isSprinting, speed) {
                if (isSprinting && speed > 1.0) {
                    this.stamina = Math.max(0, this.stamina - Config.STAMINA_DRAIN * dt);
                    if (this.stamina <= 0.5) this._exhaustedLock = true;
                } else {
                    const regenRate = (this.hunger > 20 && this.thirst > 20)
                        ? Config.STAMINA_REGEN
                        : Config.STAMINA_REGEN * 0.5;
                    this.stamina = Math.min(Config.MAX_STAMINA, this.stamina + regenRate * dt);
                }

                this.hunger = Math.max(0, this.hunger - Config.HUNGER_DRAIN_PER_SEC * dt);
                this.thirst = Math.max(0, this.thirst - Config.THIRST_DRAIN_PER_SEC * dt);

                if (this.hunger <= 0 || this.thirst <= 0) {
                    this.takeDamage(Config.STARVATION_HP_DRAIN * dt);
                }
            }

            applyConsumable(effects = {}) {
                if (effects.health) this.health = Math.min(Config.MAX_HEALTH, Math.max(0, this.health + effects.health));
                if (effects.stamina) this.stamina = Math.min(Config.MAX_STAMINA, Math.max(0, this.stamina + effects.stamina));
                if (effects.hunger) this.hunger = Math.min(Config.MAX_HUNGER, Math.max(0, this.hunger + effects.hunger));
                if (effects.thirst) this.thirst = Math.min(Config.MAX_THIRST, Math.max(0, this.thirst + effects.thirst));
            }
        }

        /* ============================================================================
         * SECTION 12: FIRST-PERSON HELD ITEM VIEWMODEL RIG (FirstPersonItemRig)
         * Description: Renders the active hotbar item in bottom-right camera view
         *              with inertia sway, walk bob, and item-use animation.
         *              Three.js SpotLight beam when holding the Tactical Flashlight.
         * Key Classes / Exports: FirstPersonItemRig
         * Dependencies: THREE
         * ============================================================================ */

export { SurvivalVitals };
