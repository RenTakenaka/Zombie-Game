import { Config } from '../core/config.js';
import { ITEM_DB } from '../data/items.js';
class InventorySystem {
            constructor(onChangeCallback = () => {}) {
                this.slots = new Array(Config.TOTAL_SLOTS).fill(null);
                this.selectedHotbarIndex = 0;
                this.onChange = onChangeCallback;
            }

            _notify() {
                this.onChange(this);
            }

            selectHotbarSlot(index) {
                const clamped = Math.max(0, Math.min(Config.HOTBAR_SLOTS - 1, index));
                if (this.selectedHotbarIndex !== clamped) {
                    this.selectedHotbarIndex = clamped;
                    this._notify();
                }
            }

            cycleHotbar(delta) {
                const next = (this.selectedHotbarIndex + delta + Config.HOTBAR_SLOTS) % Config.HOTBAR_SLOTS;
                this.selectHotbarSlot(next);
            }

            getSelectedSlot() {
                return this.slots[this.selectedHotbarIndex];
            }

            getTotalWeight() {
                let total = 0;
                for (let i = 0; i < this.slots.length; i++) {
                    const s = this.slots[i];
                    if (s && ITEM_DB[s.itemId]) {
                        total += ITEM_DB[s.itemId].weight * s.quantity;
                    }
                }
                return total;
            }

            addItem(itemId, quantity = 1) {
                const def = ITEM_DB[itemId];
                if (!def || quantity <= 0) return quantity;

                let remaining = quantity;

                // 1. Top up existing matching stacks first
                for (let i = 0; i < this.slots.length && remaining > 0; i++) {
                    const slot = this.slots[i];
                    if (slot && slot.itemId === itemId && slot.quantity < def.maxStack) {
                        const space = def.maxStack - slot.quantity;
                        const add = Math.min(space, remaining);
                        slot.quantity += add;
                        remaining -= add;
                    }
                }

                // 2. Fill empty slots (Hotbar 0..7 first, then Backpack 8..31)
                for (let i = 0; i < this.slots.length && remaining > 0; i++) {
                    if (!this.slots[i]) {
                        const add = Math.min(def.maxStack, remaining);
                        this.slots[i] = { itemId, quantity: add };
                        remaining -= add;
                    }
                }

                if (remaining !== quantity) {
                    this._notify();
                }
                return remaining;
            }

            removeFromSlot(index, quantity = 1) {
                const slot = this.slots[index];
                if (!slot || quantity <= 0) return 0;

                const removed = Math.min(slot.quantity, quantity);
                slot.quantity -= removed;
                if (slot.quantity <= 0) {
                    this.slots[index] = null;
                }
                this._notify();
                return removed;
            }

            moveOrSwap(fromIdx, toIdx) {
                if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= this.slots.length || toIdx >= this.slots.length) {
                    return;
                }
                const src = this.slots[fromIdx];
                const dst = this.slots[toIdx];
                if (!src) return;

                if (dst && dst.itemId === src.itemId) {
                    const def = ITEM_DB[src.itemId];
                    const space = def.maxStack - dst.quantity;
                    if (space > 0) {
                        const transfer = Math.min(space, src.quantity);
                        dst.quantity += transfer;
                        src.quantity -= transfer;
                        if (src.quantity <= 0) this.slots[fromIdx] = null;
                        this._notify();
                        return;
                    }
                }

                this.slots[toIdx] = src;
                this.slots[fromIdx] = dst;
                this._notify();
            }

            splitStack(index) {
                const slot = this.slots[index];
                if (!slot || slot.quantity < 2) return false;
                const emptyIdx = this.slots.findIndex((s) => s === null);
                if (emptyIdx === -1) return false;

                const half = Math.floor(slot.quantity / 2);
                slot.quantity -= half;
                this.slots[emptyIdx] = { itemId: slot.itemId, quantity: half };
                this._notify();
                return true;
            }

            quickTransfer(index) {
                const slot = this.slots[index];
                if (!slot) return false;
                const def = ITEM_DB[slot.itemId];
                const isHotbar = index < Config.HOTBAR_SLOTS;
                const start = isHotbar ? Config.HOTBAR_SLOTS : 0;
                const end = isHotbar ? Config.TOTAL_SLOTS : Config.HOTBAR_SLOTS;

                // Stack into target section
                for (let i = start; i < end && slot.quantity > 0; i++) {
                    const target = this.slots[i];
                    if (target && target.itemId === slot.itemId && target.quantity < def.maxStack) {
                        const move = Math.min(def.maxStack - target.quantity, slot.quantity);
                        target.quantity += move;
                        slot.quantity -= move;
                    }
                }

                // Move remainder to first empty slot in target section
                if (slot.quantity > 0) {
                    for (let i = start; i < end; i++) {
                        if (!this.slots[i]) {
                            this.slots[i] = { itemId: slot.itemId, quantity: slot.quantity };
                            slot.quantity = 0;
                            break;
                        }
                    }
                }

                if (slot.quantity <= 0) {
                    this.slots[index] = null;
                }
                this._notify();
                return true;
            }

            useSlot(index, onUseCallback) {
                const slot = this.slots[index];
                if (!slot) return false;
                const def = ITEM_DB[slot.itemId];
                if (!def || !def.usable) return false;

                const useResult = onUseCallback ? onUseCallback(def, index) : undefined;
                if (useResult === false) return false;

                if (def.category === 'consumable' || def.category === 'medical' || def.category === 'ammo') {
                    this.removeFromSlot(index, 1);
                }
                return true;
            }
        }

        /* ============================================================================
         * SECTION 05: FIRST-PERSON DAMPED-SPRING CAMERA RIG (Spring1D & FirstPersonCameraRig)
         * Description: Analytic damped harmonic springs driving figure-8 head-bob,
         *              heel-strike jolts, landing compression, strafe banking, turn
         *              inertia, respiration sway, and dynamic FOV.
         * Key Classes / Exports: Spring1D, FirstPersonCameraRig
         * Dependencies: THREE, Config
         * ============================================================================ */

export { InventorySystem };
