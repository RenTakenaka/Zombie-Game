import { Config } from '../core/config.js';
import { ITEM_DB, LOOT_RARITY_TIERS, LOCATION_LOOT_TABLES } from '../data/items.js';
import { FURNITURE_CATALOG } from './furniture.js';
class HUDController {
            constructor({ inventory, furnitureSystem, audio, tuner, onDropSlot, onRerollZone, onModalStateChange }) {
                this.inventory = inventory;
                this.furniture = furnitureSystem;
                this.audio = audio;
                this.tuner = tuner;
                this.onDropSlot = onDropSlot;
                this.onRerollZone = onRerollZone;
                this.onModalStateChange = onModalStateChange;

                this.isModalOpen = false;
                this.activeTab = 'inventory';
                this.selectedSlotIdx = null;
                this.activeContainer = null;
                this.dragSource = null;
                this.damageFlashTimer = 0;
                this.damageSide = 'all';
                this._gameOverOverlay = null;
                this._victoryOverlay = null;
                this._objectiveBanner = null;
                this.onRespawn = null;

                this.el = {
                    vignette: document.getElementById('vignette-overlay'),
                    reticleRing: document.getElementById('reticle-ring'),

                    coords: document.getElementById('hud-coords'),
                    speed: document.getElementById('hud-speed'),
                    state: document.getElementById('hud-state'),
                    fov: document.getElementById('hud-fov'),
                    weight: document.getElementById('hud-weight'),
                    cullStats: document.getElementById('hud-cull-stats'),

                    zoneBanner: document.getElementById('zone-banner'),
                    zoneDot: document.getElementById('zone-dot'),
                    zoneName: document.getElementById('zone-name'),
                    zoneProfile: document.getElementById('zone-profile'),

                    healthVal: document.getElementById('hud-health-val'),
                    healthBar: document.getElementById('hud-health-bar'),
                    staminaVal: document.getElementById('hud-stamina-val'),
                    staminaBar: document.getElementById('hud-stamina-bar'),
                    hungerVal: document.getElementById('hud-hunger-val'),
                    hungerBar: document.getElementById('hud-hunger-bar'),
                    thirstVal: document.getElementById('hud-thirst-val'),
                    thirstBar: document.getElementById('hud-thirst-bar'),

                    hotbarSlots: document.getElementById('hud-hotbar-slots'),
                    hotbarActiveName: document.getElementById('hotbar-active-name'),
                    hotbarActiveHint: document.getElementById('hotbar-active-hint'),

                    interactPrompt: document.getElementById('interact-prompt'),
                    interactPromptKey: document.getElementById('interact-prompt-key'),
                    interactPromptText: document.getElementById('interact-prompt-text'),
                    interactPromptTag: document.getElementById('interact-prompt-tag'),

                    pickupFeed: document.getElementById('pickup-feed'),
                    combatPanel: document.getElementById('hud-combat-panel'),
                    combatName: document.getElementById('hud-combat-name'),
                    combatType: document.getElementById('hud-combat-type'),
                    combatAmmo: document.getElementById('hud-combat-ammo'),
                    combatFeedback: document.getElementById('hud-combat-feedback'),
                    combatReloadWrap: document.getElementById('hud-combat-reload-wrap'),
                    combatReloadFill: document.getElementById('hud-combat-reload-fill'),
                    combatHitMarker: document.getElementById('combat-hit-marker'),
                    inputBadge: document.getElementById('input-mode-badge'),
                    btnRerollZone: document.getElementById('btn-reroll-zone'),
                    btnMute: document.getElementById('btn-mute'),
                    muteDot: document.getElementById('mute-indicator'),
                    muteLabel: document.getElementById('mute-label'),
                    btnOpenInv: document.getElementById('btn-open-inv'),

                    modal: document.getElementById('inventory-modal'),
                    modalWeight: document.getElementById('inv-modal-weight'),
                    btnCloseInv: document.getElementById('btn-close-inv'),
                    tabBtnInv: document.getElementById('tab-btn-inventory'),
                    tabBtnLoot: document.getElementById('tab-btn-loottables'),
                    tabBtnTuner: document.getElementById('tab-btn-tuner'),
                    tabContentInv: document.getElementById('tab-content-inventory'),
                    tabContentLoot: document.getElementById('tab-content-loottables'),
                    tabContentTuner: document.getElementById('tab-content-tuner'),

                    containerPanel: document.getElementById('container-panel'),
                    containerTitle: document.getElementById('container-panel-title'),
                    containerSubtitle: document.getElementById('container-panel-subtitle'),
                    containerGrid: document.getElementById('container-slots-grid'),
                    containerEmptyMsg: document.getElementById('container-empty-msg'),
                    btnContainerTakeAll: document.getElementById('btn-container-takeall'),
                    invGridHint: document.getElementById('inv-grid-hint'),

                    backpackGrid: document.getElementById('inv-backpack-grid'),
                    modalHotbarGrid: document.getElementById('inv-hotbar-grid'),
                    inspEmpty: document.getElementById('inspector-empty'),
                    inspDetails: document.getElementById('inspector-details'),
                    inspIcon: document.getElementById('insp-icon'),
                    inspCat: document.getElementById('insp-category'),
                    inspRarity: document.getElementById('insp-rarity'),
                    inspName: document.getElementById('insp-name'),
                    inspQtyWt: document.getElementById('insp-qty-wt'),
                    inspDesc: document.getElementById('insp-desc'),
                    inspStats: document.getElementById('insp-stats'),
                    btnInspUse: document.getElementById('btn-insp-use'),
                    btnInspSplit: document.getElementById('btn-insp-split'),
                    btnInspDrop1: document.getElementById('btn-insp-drop1'),
                    btnInspDropAll: document.getElementById('btn-insp-dropall'),

                    rarityLegend: document.getElementById('rarity-tiers-legend'),
                    lootTablesGrid: document.getElementById('loot-tables-grid'),
                    furnitureCatalogGrid: document.getElementById('furniture-catalog-grid'),
                    btnModalReroll: document.getElementById('btn-modal-reroll'),

                    btnResetTuner: document.getElementById('btn-reset-tuner'),
                    sliderBob: document.getElementById('slider-bob'),
                    valBob: document.getElementById('val-bob'),
                    sliderTilt: document.getElementById('slider-tilt'),
                    valTilt: document.getElementById('val-tilt'),
                    sliderLanding: document.getElementById('slider-landing'),
                    valLanding: document.getElementById('val-landing'),
                    sliderFov: document.getElementById('slider-fov'),
                    valFov: document.getElementById('val-fov'),
                    sliderCull: document.getElementById('slider-cull'),
                    valCull: document.getElementById('val-cull'),
                    sliderVol: document.getElementById('slider-vol'),
                    valVol: document.getElementById('val-vol'),

                    dragGhost: document.getElementById('drag-ghost'),
                    pauseOverlay: document.getElementById('pause-overlay')
                };

                this._bindUIEvents();
                this._renderLootTablesTab();
                this.renderInventory();
            }

            _bindUIEvents() {
                this.el.btnOpenInv.addEventListener('click', () => this.openModal('inventory'));
                this.el.btnCloseInv.addEventListener('click', () => this.closeModal());
                this.el.tabBtnInv.addEventListener('click', () => this.switchTab('inventory'));
                this.el.tabBtnLoot.addEventListener('click', () => this.switchTab('loottables'));
                this.el.tabBtnTuner.addEventListener('click', () => this.switchTab('tuner'));

                if (this.el.btnRerollZone) {
                    this.el.btnRerollZone.addEventListener('click', () => {
                        if (this.onRerollZone) this.onRerollZone();
                    });
                }
                this.el.btnModalReroll.addEventListener('click', () => {
                    if (this.onRerollZone) this.onRerollZone();
                });

                this.el.btnMute.addEventListener('click', () => {
                    const muted = this.audio.toggleMute();
                    this.updateMuteState(muted);
                });

                this.el.btnContainerTakeAll.addEventListener('click', () => {
                    this._takeAllFromActiveContainer();
                });

                this.el.btnInspUse.addEventListener('click', () => {
                    if (this.selectedSlotIdx !== null) {
                        this.inventory.useSlot(this.selectedSlotIdx, (def) => {
                            if (this.onModalStateChange) return this.onModalStateChange('use_item', def);
                        });
                        this.renderInventory();
                    }
                });

                this.el.btnInspSplit.addEventListener('click', () => {
                    if (this.selectedSlotIdx !== null && this.inventory.splitStack(this.selectedSlotIdx)) {
                        this.audio.playClickSound(700);
                        this.renderInventory();
                    }
                });

                this.el.btnInspDrop1.addEventListener('click', () => {
                    if (this.selectedSlotIdx !== null && this.onDropSlot) {
                        this.onDropSlot(this.selectedSlotIdx, 1);
                        this.renderInventory();
                    }
                });

                this.el.btnInspDropAll.addEventListener('click', () => {
                    if (this.selectedSlotIdx !== null && this.onDropSlot) {
                        const slot = this.inventory.slots[this.selectedSlotIdx];
                        if (slot) this.onDropSlot(this.selectedSlotIdx, slot.quantity);
                        this.renderInventory();
                    }
                });

                // Tuner sliders
                const bindSlider = (slider, key, fmt, onExtra = null) => {
                    slider.addEventListener('input', () => {
                        const v = parseFloat(slider.value);
                        this.tuner[key] = v;
                        fmt(v);
                        if (onExtra) onExtra(v);
                    });
                };

                bindSlider(this.el.sliderBob, 'bobIntensity', (v) => { this.el.valBob.textContent = `${v.toFixed(2)}x`; });
                bindSlider(this.el.sliderTilt, 'tiltIntensity', (v) => { this.el.valTilt.textContent = `${v.toFixed(2)}x`; });
                bindSlider(this.el.sliderLanding, 'landingIntensity', (v) => { this.el.valLanding.textContent = `${v.toFixed(2)}x`; });
                bindSlider(this.el.sliderFov, 'fovIntensity', (v) => { this.el.valFov.textContent = `${v.toFixed(2)}x`; });
                bindSlider(this.el.sliderCull, 'cullDistance', (v) => { this.el.valCull.textContent = `${Math.round(v)} m`; });
                bindSlider(this.el.sliderVol, 'masterVolume', (v) => { this.el.valVol.textContent = `${Math.round(v * 100)}%`; }, (v) => this.audio.setMasterVolume(v));

                this.el.btnResetTuner.addEventListener('click', () => {
                    Object.assign(this.tuner, Config.getDefaultTuner());
                    this.el.sliderBob.value = this.tuner.bobIntensity;
                    this.el.valBob.textContent = `${this.tuner.bobIntensity.toFixed(2)}x`;
                    this.el.sliderTilt.value = this.tuner.tiltIntensity;
                    this.el.valTilt.textContent = `${this.tuner.tiltIntensity.toFixed(2)}x`;
                    this.el.sliderLanding.value = this.tuner.landingIntensity;
                    this.el.valLanding.textContent = `${this.tuner.landingIntensity.toFixed(2)}x`;
                    this.el.sliderFov.value = this.tuner.fovIntensity;
                    this.el.valFov.textContent = `${this.tuner.fovIntensity.toFixed(2)}x`;
                    this.el.sliderCull.value = this.tuner.cullDistance;
                    this.el.valCull.textContent = `${this.tuner.cullDistance} m`;
                    this.el.sliderVol.value = this.tuner.masterVolume;
                    this.el.valVol.textContent = `${Math.round(this.tuner.masterVolume * 100)}%`;
                    this.audio.setMasterVolume(this.tuner.masterVolume);
                    this.audio.playClickSound(760);
                });

                window.addEventListener('mousemove', (e) => {
                    if (this.dragSource && !this.el.dragGhost.classList.contains('hidden')) {
                        this.el.dragGhost.style.left = `${e.clientX}px`;
                        this.el.dragGhost.style.top = `${e.clientY}px`;
                    }
                });

                window.addEventListener('mouseup', () => {
                    if (this.dragSource) {
                        this.dragSource = null;
                        this.el.dragGhost.classList.add('hidden');
                    }
                });
            }

            openModal(tab = 'inventory') {
                this.isModalOpen = true;
                this.el.modal.classList.remove('hidden');
                this.switchTab(tab);
                this.renderInventory();
                if (this.onModalStateChange) this.onModalStateChange('opened');
            }

            openContainerModal(furniture) {
                this.activeContainer = furniture;
                if (furniture) furniture.searchedOnce = true;
                this.openModal('inventory');
            }

            closeModal() {
                this.isModalOpen = false;
                this.activeContainer = null;
                this.dragSource = null;
                this.el.dragGhost.classList.add('hidden');
                this.el.modal.classList.add('hidden');
                if (this.onModalStateChange) this.onModalStateChange('closed');
            }

            toggleModal() {
                if (this.isModalOpen) this.closeModal();
                else this.openModal('inventory');
            }

            switchTab(tab) {
                this.activeTab = tab;
                const activeCls = 'px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wide bg-emerald-500 text-slate-950 transition-colors cursor-pointer';
                const inactiveCls = 'px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wide bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer';

                this.el.tabBtnInv.className = tab === 'inventory' ? activeCls : inactiveCls;
                this.el.tabBtnLoot.className = tab === 'loottables' ? activeCls : inactiveCls;
                this.el.tabBtnTuner.className = tab === 'tuner' ? activeCls : inactiveCls;

                this.el.tabContentInv.classList.toggle('hidden', tab !== 'inventory');
                this.el.tabContentLoot.classList.toggle('hidden', tab !== 'loottables');
                this.el.tabContentTuner.classList.toggle('hidden', tab !== 'tuner');
            }

            setObjective(text, accent = '#fbbf24') {
                if (!this._objectiveBanner) {
                    const el = document.createElement('div');
                    el.id = 'hud-objective-banner';
                    el.style.cssText = 'position:fixed;top:62px;left:50%;transform:translateX(-50%);z-index:25;background:rgba(15,23,42,0.78);border:1px solid rgba(148,163,184,0.28);border-radius:999px;padding:5px 14px;font-family:"JetBrains Mono",monospace;font-size:11px;font-weight:700;letter-spacing:0.08em;pointer-events:none;backdrop-filter:blur(4px);';
                    document.body.appendChild(el);
                    this._objectiveBanner = el;
                }
                this._objectiveBanner.textContent = text;
                this._objectiveBanner.style.color = accent;
            }

            triggerDamageFlash(attackerPos = null, playerPos = null, playerYaw = 0) {
                this.damageFlashTimer = 0.45;
                this.damageSide = 'all';
                if (attackerPos && playerPos) {
                    const dx = attackerPos.x - playerPos.x;
                    const dz = attackerPos.z - playerPos.z;
                    const angleToEnemy = Math.atan2(-dx, -dz);
                    let rel = angleToEnemy - playerYaw;
                    while (rel > Math.PI) rel -= Math.PI * 2;
                    while (rel < -Math.PI) rel += Math.PI * 2;
                    if (rel > 0.45 && rel < 2.5) this.damageSide = 'left';
                    else if (rel < -0.45 && rel > -2.5) this.damageSide = 'right';
                    else if (Math.abs(rel) >= 2.5) this.damageSide = 'bottom';
                    else this.damageSide = 'top';
                }
            }

            showExtractionVictory({ kills = 0, shots = 0, damage = 0 }, onContinue) {
                if (!this._victoryOverlay) {
                    const div = document.createElement('div');
                    div.id = 'victory-overlay';
                    div.style.cssText = 'position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,0.86);backdrop-filter:blur(6px);color:#f8fafc;font-family:Inter,sans-serif;';
                    div.innerHTML = `
                        <div style="max-width:440px;width:90%;background:#0f172a;border:1px solid rgba(52,211,153,0.5);border-radius:14px;padding:28px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.6);">
                            <div style="font-size:12px;letter-spacing:0.18em;color:#34d399;font-weight:700;margin-bottom:6px;">EXTRACTION COMPLETE</div>
                            <h2 style="font-size:28px;font-weight:800;margin:0 0 12px;">COMPOUND SURVIVED</h2>
                            <p id="vic-stats" style="font-size:14px;color:#cbd5e1;margin:0 0 22px;line-height:1.6;"></p>
                            <button id="btn-vic-continue" style="width:100%;padding:12px 18px;border-radius:8px;border:none;background:#10b981;color:#022c22;font-weight:800;font-size:14px;cursor:pointer;letter-spacing:0.06em;">CONTINUE ENDLESS MODE</button>
                        </div>
                    `;
                    document.body.appendChild(div);
                    div.querySelector('#btn-vic-continue').addEventListener('click', () => {
                        div.style.display = 'none';
                        if (onContinue) onContinue();
                    });
                    this._victoryOverlay = div;
                }
                this._victoryOverlay.querySelector('#vic-stats').textContent =
                    `Holdout Complete · ${kills} Zombies Eliminated · ${shots} Shots Fired · ${damage} Damage Dealt`;
                this._victoryOverlay.style.display = 'flex';
            }

            showGameOver({ kills = 0, shots = 0, damage = 0, wave = 1 }, onRespawn) {
                this.onRespawn = onRespawn;
                if (!this._gameOverOverlay) {
                    const div = document.createElement('div');
                    div.id = 'game-over-overlay';
                    div.style.cssText = 'position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,0.86);backdrop-filter:blur(6px);color:#f8fafc;font-family:Inter,sans-serif;';
                    div.innerHTML = `
                        <div style="max-width:420px;width:90%;background:#0f172a;border:1px solid rgba(244,63,94,0.45);border-radius:14px;padding:28px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.6);">
                            <div style="font-size:12px;letter-spacing:0.18em;color:#fb7185;font-weight:700;margin-bottom:6px;">CRITICAL FAILURE</div>
                            <h2 style="font-size:28px;font-weight:800;margin:0 0 12px;">YOU DIED</h2>
                            <p id="go-stats" style="font-size:14px;color:#cbd5e1;margin:0 0 22px;line-height:1.6;"></p>
                            <button id="btn-respawn" style="width:100%;padding:12px 18px;border-radius:8px;border:none;background:#e11d48;color:#fff;font-weight:700;font-size:14px;cursor:pointer;letter-spacing:0.06em;">RESPAWN AT COMPOUND</button>
                        </div>
                    `;
                    document.body.appendChild(div);
                    div.querySelector('#btn-respawn').addEventListener('click', () => {
                        this.hideGameOver();
                        if (this.onRespawn) this.onRespawn();
                    });
                    this._gameOverOverlay = div;
                }
                this._gameOverOverlay.querySelector('#go-stats').textContent =
                    `Wave ${wave} · ${kills} Zombies Eliminated · ${shots} Shots Fired · ${damage} Damage Dealt`;
                this._gameOverOverlay.style.display = 'flex';
            }

            hideGameOver() {
                if (this._gameOverOverlay) this._gameOverOverlay.style.display = 'none';
            }

            hidePauseOverlay() {
                if (this.el.pauseOverlay) {
                    this.el.pauseOverlay.classList.add('hidden');
                }
            }

            showPauseOverlay() {
                if (this.el.pauseOverlay && !this.isModalOpen) {
                    this.el.pauseOverlay.classList.remove('hidden');
                }
            }

            setPointerLockBadge(locked) {
                if (!this.el.inputBadge) return;
                this.el.inputBadge.textContent = locked
                    ? 'LOOK: POINTER LOCKED [ESC TO PAUSE]'
                    : 'LOOK: CLICK CANVAS FOR POINTER LOCK';
                this.el.inputBadge.className = locked
                    ? 'bg-emerald-950/75 border border-emerald-700/70 rounded-lg px-2.5 py-1 text-[10px] font-mono-tech text-emerald-300'
                    : 'bg-slate-950/65 border border-slate-800/80 rounded-lg px-2.5 py-1 text-[10px] font-mono-tech text-slate-400';
            }

            updateMuteState(muted) {
                this.el.muteDot.className = muted ? 'w-2 h-2 rounded-full bg-rose-500' : 'w-2 h-2 rounded-full bg-emerald-400';
                this.el.muteLabel.textContent = muted ? 'MUTED [M]' : 'AUDIO [M]';
            }

            pushToast(text, accentColor = '#34d399') {
                const toast = document.createElement('div');
                toast.className = 'bg-slate-950/90 backdrop-blur-md border border-slate-700/80 rounded-xl px-3 py-1.5 text-[11px] font-mono-tech text-slate-100 shadow-lg flex items-center gap-2 transition-opacity duration-300';
                toast.innerHTML = `<span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${accentColor}"></span><span>${text}</span>`;
                this.el.pickupFeed.appendChild(toast);

                while (this.el.pickupFeed.children.length > 5) {
                    this.el.pickupFeed.removeChild(this.el.pickupFeed.firstChild);
                }

                setTimeout(() => {
                    toast.style.opacity = '0';
                    setTimeout(() => toast.remove(), 300);
                }, 2600);
            }

            setCombatState(state, hitMarkerTimer = 0) {
                if (!this.el.combatPanel) return;
                const weapon = state && state.weapon;
                this.el.combatPanel.classList.toggle('hidden', !weapon);
                if (this.el.reticleRing) {
                    const spread = weapon && weapon.category === 'firearm' ? (state.crosshairSpread || 0) : 0;
                    this.el.reticleRing.style.transform = `scale(${1 + spread})`;
                }
                if (weapon) {
                    this.el.combatName.textContent = weapon.name;
                    this.el.combatType.textContent = weapon.category === 'melee'
                        ? `MELEE · ${weapon.range.toFixed(1)} M`
                        : weapon.fireMode === 'auto' ? 'AUTOMATIC' : 'SEMI-AUTO';

                    if (weapon.category === 'melee') {
                        this.el.combatAmmo.textContent = `${weapon.damage} DMG`;
                        this.el.hotbarActiveHint.textContent = '[LMB] Swing · [Q] Drop';
                        this.el.combatReloadWrap.classList.add('hidden');
                    } else {
                        this.el.combatAmmo.textContent = `${state.ammo.magazine} / ${state.ammo.reserve}`;
                        this.el.hotbarActiveHint.textContent = weapon.fireMode === 'auto'
                            ? '[Hold LMB] Fire · [R] Reload · [Q] Drop'
                            : '[LMB] Fire · [R] Reload · [Q] Drop';
                        this.el.combatReloadWrap.classList.toggle('hidden', !state.isReloading);
                        this.el.combatReloadFill.style.width = `${Math.round((state.reloadProgress || 0) * 100)}%`;
                    }

                    const fallback = weapon.category === 'melee'
                        ? `LMB attack · ${Math.ceil(state.stamina || 0)} stamina`
                        : 'LMB fire · RMB aim · R reload';
                    const feedback = state.feedbackTimer > 0 && state.feedback
                        ? `${state.feedback}${state.feedbackRange ? ` · ${state.feedbackRange}` : ''}`
                        : fallback;
                    this.el.combatFeedback.textContent = feedback;
                }

                if (this.el.combatHitMarker) {
                    this.el.combatHitMarker.classList.toggle('is-visible', hitMarkerTimer > 0);
                    this.el.combatHitMarker.classList.toggle('is-lethal', Boolean(state && state.lastHitLethal && hitMarkerTimer > 0));
                }
            }

            _countContainerItems(furniture) {
                if (!furniture || !furniture.isContainer) return 0;
                return furniture.slots.reduce((acc, s) => acc + (s ? 1 : 0), 0);
            }

            _transferContainerSlotToPlayer(cIdx) {
                if (!this.activeContainer) return;
                const slot = this.activeContainer.slots[cIdx];
                if (!slot) return;
                const leftover = this.inventory.addItem(slot.itemId, slot.quantity);
                const moved = slot.quantity - leftover;
                if (moved > 0) {
                    this.furniture.removeItemFromContainer(this.activeContainer, cIdx, moved);
                    this.audio.playPickupSound();
                    this.renderInventory();
                } else {
                    this.pushToast('Backpack full!', '#f43f5e');
                }
            }

            _transferPlayerSlotToContainer(pIdx) {
                if (!this.activeContainer) return;
                const slot = this.inventory.slots[pIdx];
                if (!slot) return;
                const leftover = this.furniture.addItemToContainer(this.activeContainer, slot.itemId, slot.quantity);
                const moved = slot.quantity - leftover;
                if (moved > 0) {
                    this.inventory.removeFromSlot(pIdx, moved);
                    this.audio.playClickSound(540);
                    this.renderInventory();
                } else {
                    this.pushToast('Container full!', '#f59e0b');
                }
            }

            _takeAllFromActiveContainer() {
                if (!this.activeContainer) return;
                let movedAny = false;
                for (let i = 0; i < this.activeContainer.slots.length; i++) {
                    const slot = this.activeContainer.slots[i];
                    if (!slot) continue;
                    const leftover = this.inventory.addItem(slot.itemId, slot.quantity);
                    const moved = slot.quantity - leftover;
                    if (moved > 0) {
                        this.furniture.removeItemFromContainer(this.activeContainer, i, moved);
                        movedAny = true;
                    }
                }
                if (movedAny) {
                    this.audio.playPickupSound();
                    this.renderInventory();
                }
            }

            _createSlotElement({ slot, index, isContainerSlot = false, hotkeyNum = null }) {
                const div = document.createElement('div');
                const isSelected = !isContainerSlot && this.selectedSlotIdx === index;
                div.className = `inv-slot relative aspect-square rounded-xl bg-slate-900/85 border border-slate-700/75 flex items-center justify-center p-1.5 cursor-pointer ${isSelected ? 'selected-slot' : ''}`;

                if (hotkeyNum !== null) {
                    const numBadge = document.createElement('span');
                    numBadge.className = 'absolute top-1 left-1.5 text-[9px] font-mono-tech text-slate-400';
                    numBadge.textContent = hotkeyNum;
                    div.appendChild(numBadge);
                }

                if (slot && ITEM_DB[slot.itemId]) {
                    const def = ITEM_DB[slot.itemId];
                    const rarity = LOOT_RARITY_TIERS[def.rarity || 'common'];

                    const rarityBar = document.createElement('span');
                    rarityBar.className = 'absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full';
                    rarityBar.style.backgroundColor = rarity.color;
                    div.appendChild(rarityBar);

                    const iconWrap = document.createElement('div');
                    iconWrap.className = 'w-8 h-8 pointer-events-none';
                    iconWrap.innerHTML = def.svg;
                    div.appendChild(iconWrap);

                    if (slot.quantity > 1) {
                        const qtyBadge = document.createElement('span');
                        qtyBadge.className = 'absolute bottom-1 right-1.5 text-[10px] font-mono-tech font-bold text-slate-100 bg-slate-950/85 px-1 rounded';
                        qtyBadge.textContent = slot.quantity;
                        div.appendChild(qtyBadge);
                    }

                    // Drag start
                    div.addEventListener('mousedown', (e) => {
                        if (e.button !== 0) return;
                        this.dragSource = { isContainer: isContainerSlot, index };
                        this.el.dragGhost.innerHTML = def.svg;
                        this.el.dragGhost.style.left = `${e.clientX}px`;
                        this.el.dragGhost.style.top = `${e.clientY}px`;
                        this.el.dragGhost.classList.remove('hidden');
                    });

                    // Right-click split stack (player inventory)
                    div.addEventListener('contextmenu', (e) => {
                        e.preventDefault();
                        if (!isContainerSlot && this.inventory.splitStack(index)) {
                            this.audio.playClickSound(680);
                            this.renderInventory();
                        }
                    });
                }

                // Drag over visual highlight
                div.addEventListener('mouseenter', () => {
                    if (this.dragSource) div.classList.add('drag-over');
                });
                div.addEventListener('mouseleave', () => {
                    div.classList.remove('drag-over');
                });

                // Drop target handler
                div.addEventListener('mouseup', () => {
                    div.classList.remove('drag-over');
                    if (!this.dragSource) return;
                    const src = this.dragSource;
                    this.dragSource = null;
                    this.el.dragGhost.classList.add('hidden');

                    if (src.isContainer === isContainerSlot && src.index === index) return;

                    if (!src.isContainer && !isContainerSlot) {
                        this.inventory.moveOrSwap(src.index, index);
                    } else if (src.isContainer && isContainerSlot && this.activeContainer) {
                        this.furniture.moveContainerSlot(this.activeContainer, src.index, index);
                    } else if (src.isContainer && !isContainerSlot && this.activeContainer) {
                        this._transferContainerSlotToPlayer(src.index);
                    } else if (!src.isContainer && isContainerSlot && this.activeContainer) {
                        this._transferPlayerSlotToContainer(src.index);
                    }
                    this.audio.playClickSound(580);
                    this.renderInventory();
                });

                // Click handler (inspect or Shift+Click / Container quick-transfer)
                div.addEventListener('click', (e) => {
                    if (isContainerSlot) {
                        this._transferContainerSlotToPlayer(index);
                        return;
                    }
                    if (e.shiftKey) {
                        if (this.activeContainer) {
                            this._transferPlayerSlotToContainer(index);
                        } else {
                            this.inventory.quickTransfer(index);
                            this.audio.playClickSound(620);
                            this.renderInventory();
                        }
                        return;
                    }
                    this.selectedSlotIdx = index;
                    this.renderInventory();
                });

                return div;
            }

            renderInventory() {
                const totalWt = this.inventory.getTotalWeight();
                this.el.weight.textContent = `${totalWt.toFixed(1)} / ${Config.MAX_CARRY_WEIGHT.toFixed(1)} kg`;
                this.el.modalWeight.textContent = `Weight: ${totalWt.toFixed(1)} / ${Config.MAX_CARRY_WEIGHT.toFixed(1)} kg`;

                // 1. Always-visible bottom HUD Hotbar (Slots 0..7)
                this.el.hotbarSlots.innerHTML = '';
                for (let i = 0; i < Config.HOTBAR_SLOTS; i++) {
                    const slot = this.inventory.slots[i];
                    const isSelected = i === this.inventory.selectedHotbarIndex;
                    const btn = document.createElement('button');
                    btn.className = `relative w-12 h-12 sm:w-13 sm:h-13 rounded-xl bg-slate-900/90 border ${isSelected ? 'border-emerald-400 ring-2 ring-emerald-400/35 bg-slate-800/95' : 'border-slate-700/80'} flex items-center justify-center p-2 transition-all cursor-pointer`;
                    btn.innerHTML = `<span class="absolute top-1 left-1.5 text-[9px] font-mono-tech ${isSelected ? 'text-emerald-400 font-bold' : 'text-slate-400'}">${i + 1}</span>`;

                    if (slot && ITEM_DB[slot.itemId]) {
                        const def = ITEM_DB[slot.itemId];
                        btn.innerHTML += `<div class="w-7 h-7">${def.svg}</div>`;
                        if (slot.quantity > 1) {
                            btn.innerHTML += `<span class="absolute bottom-1 right-1.5 text-[10px] font-mono-tech font-bold text-white bg-slate-950/85 px-1 rounded">${slot.quantity}</span>`;
                        }
                    }

                    btn.addEventListener('click', () => {
                        this.inventory.selectHotbarSlot(i);
                    });
                    this.el.hotbarSlots.appendChild(btn);
                }

                // Active hotbar item banner
                const activeSlot = this.inventory.getSelectedSlot();
                if (activeSlot && ITEM_DB[activeSlot.itemId]) {
                    const def = ITEM_DB[activeSlot.itemId];
                    this.el.hotbarActiveName.textContent = `${def.name}${activeSlot.quantity > 1 ? ` (x${activeSlot.quantity})` : ''}`;
                    this.el.hotbarActiveHint.textContent = def.hint || '[LMB] Use · [Q] Drop';
                } else {
                    this.el.hotbarActiveName.textContent = 'Unarmed / Empty Slot';
                    this.el.hotbarActiveHint.textContent = '[1–8] Switch Slot · [E] Interact';
                }

                // 2. Active Furniture Container Panel (when searching a container)
                if (this.activeContainer && this.activeContainer.isContainer) {
                    this.el.containerPanel.classList.remove('hidden');
                    this.el.containerTitle.textContent = `${this.activeContainer.name.toUpperCase()} (${this.activeContainer.slotCount} SLOTS)`;
                    this.el.containerGrid.innerHTML = '';

                    let itemCount = 0;
                    for (let i = 0; i < this.activeContainer.slots.length; i++) {
                        const cSlot = this.activeContainer.slots[i];
                        if (cSlot) itemCount++;
                        const el = this._createSlotElement({
                            slot: cSlot,
                            index: i,
                            isContainerSlot: true
                        });
                        this.el.containerGrid.appendChild(el);
                    }
                    this.el.containerEmptyMsg.classList.toggle('hidden', itemCount > 0);
                } else {
                    this.el.containerPanel.classList.add('hidden');
                }

                // 3. Modal Backpack Grid (Slots 8..31) & Modal Hotbar Grid (Slots 0..7)
                this.el.backpackGrid.innerHTML = '';
                for (let i = Config.HOTBAR_SLOTS; i < Config.TOTAL_SLOTS; i++) {
                    this.el.backpackGrid.appendChild(
                        this._createSlotElement({ slot: this.inventory.slots[i], index: i })
                    );
                }

                this.el.modalHotbarGrid.innerHTML = '';
                for (let i = 0; i < Config.HOTBAR_SLOTS; i++) {
                    this.el.modalHotbarGrid.appendChild(
                        this._createSlotElement({ slot: this.inventory.slots[i], index: i, hotkeyNum: i + 1 })
                    );
                }

                // 4. Update Selected Item Inspector
                this._renderInspector();
            }

            _renderInspector() {
                const slot = this.selectedSlotIdx !== null ? this.inventory.slots[this.selectedSlotIdx] : null;
                if (!slot || !ITEM_DB[slot.itemId]) {
                    this.el.inspEmpty.classList.remove('hidden');
                    this.el.inspDetails.classList.add('hidden');
                    return;
                }

                const def = ITEM_DB[slot.itemId];
                const rarity = LOOT_RARITY_TIERS[def.rarity || 'common'];

                this.el.inspEmpty.classList.add('hidden');
                this.el.inspDetails.classList.remove('hidden');
                this.el.inspDetails.classList.add('flex');

                this.el.inspIcon.innerHTML = def.svg;
                this.el.inspCat.textContent = def.category.toUpperCase();
                this.el.inspRarity.textContent = rarity.label.toUpperCase();
                this.el.inspRarity.style.color = rarity.color;
                this.el.inspRarity.style.borderColor = rarity.color;
                this.el.inspName.textContent = def.name;
                this.el.inspQtyWt.textContent = `Qty: ${slot.quantity} / ${def.maxStack} · ${(def.weight * slot.quantity).toFixed(2)} kg`;
                this.el.inspDesc.textContent = def.description;

                this.el.inspStats.innerHTML = '';
                Object.entries(def.stats || {}).forEach(([k, v]) => {
                    const row = document.createElement('div');
                    row.className = 'flex justify-between';
                    row.innerHTML = `<span class="text-slate-400">${k}</span><span class="text-slate-100">${v}</span>`;
                    this.el.inspStats.appendChild(row);
                });

                this.el.btnInspUse.classList.toggle('hidden', !def.usable);
                if (def.usable) {
                    this.el.btnInspUse.textContent = def.useLabel || 'USE ITEM';
                }
                this.el.btnInspSplit.disabled = slot.quantity < 2;
                this.el.btnInspSplit.classList.toggle('opacity-40', slot.quantity < 2);
            }

            _renderLootTablesTab() {
                // 1. Rarity Tiers Legend
                this.el.rarityLegend.innerHTML = '';
                Object.values(LOOT_RARITY_TIERS).forEach((tier) => {
                    const box = document.createElement('div');
                    box.className = 'bg-slate-950/75 border border-slate-800 rounded-xl p-2.5';
                    box.innerHTML = `
                        <div class="flex items-center justify-between mb-1">
                            <span class="text-xs font-bold" style="color:${tier.color}">${tier.label}</span>
                            <span class="text-[10px] font-mono-tech text-slate-300 bg-slate-900 px-1.5 py-0.5 rounded">${Math.round(tier.weightMult * 100)}% mult</span>
                        </div>
                        <p class="text-[10px] text-slate-400 leading-snug">${tier.description}</p>
                    `;
                    this.el.rarityLegend.appendChild(box);
                });

                // 2. Location Loot Tables
                this.el.lootTablesGrid.innerHTML = '';
                Object.values(LOCATION_LOOT_TABLES).forEach((table) => {
                    const card = document.createElement('div');
                    card.className = 'bg-slate-950/75 border border-slate-800 rounded-2xl p-3.5 flex flex-col gap-2';

                    const itemsHtml = table.entries.map((entry) => {
                        const def = ITEM_DB[entry.itemId];
                        const rarity = LOOT_RARITY_TIERS[def?.rarity || 'common'];
                        return `
                            <div class="flex items-center justify-between text-[11px] bg-slate-900/80 border border-slate-800/80 rounded-lg px-2.5 py-1">
                                <span class="text-slate-200 font-medium">${def ? def.name : entry.itemId}</span>
                                <div class="flex items-center gap-2 font-mono-tech text-[10px]">
                                    <span style="color:${rarity.color}">${rarity.label}</span>
                                    <span class="text-slate-400">x${entry.minQty}–${entry.maxQty}</span>
                                </div>
                            </div>
                        `;
                    }).join('');

                    card.innerHTML = `
                        <div class="flex items-center justify-between border-b border-slate-800 pb-2">
                            <div class="flex items-center gap-2">
                                <span class="w-2.5 h-2.5 rounded-full" style="background:${table.accent}"></span>
                                <h4 class="text-sm font-bold text-white">${table.label}</h4>
                            </div>
                            <code class="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">${table.id}</code>
                        </div>
                        <p class="text-[11px] text-slate-400 leading-relaxed">${table.description}</p>
                        <div class="space-y-1.5 mt-1">${itemsHtml}</div>
                    `;
                    this.el.lootTablesGrid.appendChild(card);
                });

                // 3. Registered Assets & Furniture Directory (All 30 Archetypes)
                if (this.el.furnitureCatalogGrid) {
                    this.el.furnitureCatalogGrid.innerHTML = '';
                    const badgeStyles = {
                        container:  { label: 'CONTAINER',  color: '#fbbf24' },
                        functional: { label: 'FUNCTIONAL', color: '#38bdf8' },
                        surface:    { label: 'SURFACE',    color: '#34d399' },
                        decoration: { label: 'DECORATION', color: '#94a3b8' }
                    };

                    Object.values(FURNITURE_CATALOG).forEach((spec) => {
                        const b = badgeStyles[spec.interactionType] || badgeStyles.decoration;
                        const detailText = spec.interactionType === 'container'
                            ? `${spec.slotCount} slots · ${Math.round(spec.spawnChance * 100)}% spawn rate`
                            : spec.interactionType === 'functional'
                                ? (spec.maxUses ? `${spec.maxUses} charges` : 'Toggleable utility')
                                : spec.interactionType === 'surface'
                                    ? `${spec.surfaceSlots.length} item anchors`
                                    : 'Static world prop';

                        const itemCard = document.createElement('div');
                        itemCard.className = 'bg-slate-900/85 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between gap-2';
                        itemCard.innerHTML = `
                            <div class="min-w-0">
                                <div class="text-xs font-semibold text-slate-100 truncate">${spec.name}</div>
                                <div class="text-[10px] font-mono-tech text-slate-400 truncate">${detailText}</div>
                            </div>
                            <span class="shrink-0 text-[9px] font-mono-tech font-bold px-2 py-0.5 rounded bg-slate-950 border border-slate-700" style="color:${b.color}">
                                ${b.label}
                            </span>
                        `;
                        this.el.furnitureCatalogGrid.appendChild(itemCard);
                    });
                }
            }

            updateZoneAndInteractHUD(activeZone, targetedPickup, targetedFurniture) {
                if (activeZone) {
                    const table = LOCATION_LOOT_TABLES[activeZone.zoneType];
                    this.el.zoneBanner.classList.remove('border-slate-700/75');
                    this.el.zoneBanner.classList.add('border-amber-500/60');
                    this.el.zoneDot.className = 'w-2 h-2 rounded-full bg-amber-400 animate-pulse';
                    this.el.zoneName.textContent = activeZone.name;
                    this.el.zoneName.className = 'text-xs font-bold tracking-wider uppercase text-amber-300';
                    this.el.zoneProfile.textContent = `${table ? table.label.toUpperCase() : activeZone.zoneType} [${activeZone.zoneType}]`;
                    this.el.zoneProfile.className = 'text-emerald-400 font-semibold';
                } else {
                    this.el.zoneBanner.classList.remove('border-amber-500/60');
                    this.el.zoneBanner.classList.add('border-slate-700/75');
                    this.el.zoneDot.className = 'w-2 h-2 rounded-full bg-slate-400';
                    this.el.zoneName.textContent = 'OPEN PERIMETER';
                    this.el.zoneName.className = 'text-xs font-bold tracking-wider uppercase text-slate-200';
                    this.el.zoneProfile.textContent = 'NONE (NO GROUND SPAWNS)';
                    this.el.zoneProfile.className = 'text-slate-400 font-semibold';
                }

                // Priority 1: Loose world item on surface or ground
                if (targetedPickup) {
                    const def = ITEM_DB[targetedPickup.itemId];
                    const rarityInfo = LOOT_RARITY_TIERS[def.rarity || 'common'];
                    const containerTag = targetedPickup.containerLabel
                        ? targetedPickup.containerLabel.toUpperCase()
                        : 'DROPPED ITEM';

                    this.el.interactPromptKey.classList.remove('hidden');
                    this.el.interactPromptKey.textContent = 'E';
                    this.el.interactPromptKey.className = 'font-mono-tech text-xs font-bold bg-emerald-500 text-slate-950 px-1.5 py-0.5 rounded';
                    this.el.interactPromptText.textContent = `Take ${def.name}${targetedPickup.quantity > 1 ? ` (x${targetedPickup.quantity})` : ''}`;
                    this.el.interactPromptTag.textContent = `${rarityInfo.label.toUpperCase()} · SOURCE: ${containerTag}`;
                    this.el.interactPromptTag.style.color = rarityInfo.color;
                    this.el.interactPrompt.classList.remove('hidden');
                    return;
                }

                // Priority 2: Any named & labeled Furniture or Asset (Container, Functional, Surface, Decoration)
                if (targetedFurniture) {
                    const fType = targetedFurniture.interactionType;

                    if (fType === 'container') {
                        this.el.interactPromptKey.classList.remove('hidden');
                        this.el.interactPromptKey.textContent = 'E';
                        this.el.interactPromptKey.className = 'font-mono-tech text-xs font-bold bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded';
                        this.el.interactPromptText.textContent = `Search ${targetedFurniture.name}`;
                        const statusLabel = targetedFurniture.searchedOnce
                            ? (this._countContainerItems(targetedFurniture) > 0 ? 'OPEN CONTAINER INVENTORY' : 'SEARCHED (EMPTY)')
                            : `${targetedFurniture.labelTag} (${targetedFurniture.slotCount} SLOTS)`;
                        this.el.interactPromptTag.textContent = statusLabel;
                        this.el.interactPromptTag.style.color = '#fbbf24';
                        this.el.interactPrompt.classList.remove('hidden');
                        return;
                    }

                    if (fType === 'functional') {
                        this.el.interactPromptKey.classList.remove('hidden');
                        this.el.interactPromptKey.textContent = 'E';
                        this.el.interactPromptKey.className = 'font-mono-tech text-xs font-bold bg-sky-400 text-slate-950 px-1.5 py-0.5 rounded';
                        const verb = targetedFurniture.spec.actionVerb || 'Activate';
                        this.el.interactPromptText.textContent = `${verb} ${targetedFurniture.name}`;
                        let statusExtra = targetedFurniture.labelTag;
                        if (targetedFurniture.usesRemaining !== null) {
                            statusExtra += ` · CHARGES: ${targetedFurniture.usesRemaining}/${targetedFurniture.spec.maxUses}`;
                        } else if (targetedFurniture.type === 'generator' || targetedFurniture.type === 'work_lamp') {
                            statusExtra += ` · STATE: ${targetedFurniture.isPoweredOn ? 'ON' : 'OFF'}`;
                        }
                        this.el.interactPromptTag.textContent = statusExtra;
                        this.el.interactPromptTag.style.color = '#38bdf8';
                        this.el.interactPrompt.classList.remove('hidden');
                        return;
                    }

                    // Surface or Decoration Asset: Properly named & labeled on inspection
                    this.el.interactPromptKey.classList.add('hidden');
                    this.el.interactPromptText.textContent = targetedFurniture.name;
                    this.el.interactPromptTag.textContent = targetedFurniture.labelTag;
                    this.el.interactPromptTag.style.color = fType === 'surface' ? '#34d399' : '#94a3b8';
                    this.el.interactPrompt.classList.remove('hidden');
                    return;
                }

                this.el.interactPrompt.classList.add('hidden');
            }

            updateTelemetry({ position, speed, gaitLabel, fov, vitals, culling }) {
                this.el.coords.textContent = `${position.x.toFixed(1)}, ${position.y.toFixed(1)}, ${position.z.toFixed(1)}`;
                this.el.speed.textContent = speed.toFixed(1);
                this.el.state.textContent = gaitLabel;
                this.el.fov.textContent = `${fov.toFixed(1)}°`;

                if (culling) {
                    this.el.cullStats.textContent = `${culling.visibleCount} / ${culling.totalCount} (CULL: ${culling.lastCullRadius}m)`;
                }

                // Vitals bars
                const hp = Math.round(vitals.health);
                const st = Math.round(vitals.stamina);
                const hu = Math.round(vitals.hunger);
                const th = Math.round(vitals.thirst);

                this.el.healthVal.textContent = hp;
                this.el.healthBar.style.width = `${hp}%`;
                this.el.staminaVal.textContent = st;
                this.el.staminaBar.style.width = `${st}%`;
                this.el.hungerVal.textContent = hu;
                this.el.hungerBar.style.width = `${hu}%`;
                this.el.thirstVal.textContent = th;
                this.el.thirstBar.style.width = `${th}%`;

                // Velocity-reactive reticle & peripheral vignette
                const speedRatio = Math.min(1, speed / Config.SPRINT_SPEED);
                const ringScale = 1 + speedRatio * 0.45;
                this.el.reticleRing.style.transform = `scale(${ringScale.toFixed(3)})`;
                if (this.damageFlashTimer > 0) this.damageFlashTimer = Math.max(0, this.damageFlashTimer - 0.016);
                const vigAlpha = Math.min(0.92, 0.22 + speedRatio * 0.18 + (vitals.health < 35 ? 0.16 : 0) + this.damageFlashTimer * 0.85);
                this.el.vignette.style.setProperty('--vignette-alpha', vigAlpha.toFixed(2));
                if (this.damageFlashTimer > 0) {
                    const alpha = (this.damageFlashTimer * 0.95).toFixed(2);
                    const offsets = {
                        left: '42px 0 90px -20px',
                        right: '-42px 0 90px -20px',
                        top: '0 42px 90px -20px',
                        bottom: '0 -42px 90px -20px',
                        all: '0 0 120px 0'
                    };
                    this.el.vignette.style.boxShadow = `inset ${offsets[this.damageSide] || offsets.all} rgba(225, 29, 72, ${alpha})`;
                } else {
                    this.el.vignette.style.boxShadow = '';
                }
            }
        }

        /* ============================================================================
         * SECTION 14: INITIALIZATION & MAIN SIMULATION LOOP (SurvivalEngine)
         * Description: Bootstraps the Three.js WebGLRenderer, scene, camera, all
         *              survival subsystems, stages the 30-prop Testing Grounds compound,
         *              and runs the clamped-delta main simulation loop.
         * Key Classes / Exports: SurvivalEngine
         * Dependencies: All Sections 01–13
         * ============================================================================ */

export { HUDController };
