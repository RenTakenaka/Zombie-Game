import * as THREE from 'three';
import { Config } from './core/config.js';
import { ProceduralAudioEngine } from './core/audio.js';
import { AssetRegistry } from './core/assets.js';
import { ITEM_DB, LOCATION_LOOT_TABLES } from './data/items.js';
import { InventorySystem } from './systems/inventory.js';
import { FirstPersonCameraRig } from './systems/camera.js';
import { FlatWorld } from './systems/world.js';
import { DistanceCullingManager } from './systems/culling.js';
import { FurnitureSystem } from './systems/furniture.js';
import { LocationLootManager } from './systems/loot.js';
import { InputController, PlayerController } from './systems/player.js';
import { SurvivalVitals } from './systems/vitals.js';
import { FirstPersonItemRig } from './systems/viewmodel.js';
import { CombatSystem } from './systems/combat.js';
import { HUDController } from './systems/hud.js?combat-hud=1';
import { EnvironmentSystem } from './systems/environment.js';
import { DevelopmentMenu } from './systems/dev-menu.js';
class SurvivalEngine {
            constructor() {
                this.canvas = document.getElementById('game-canvas');
                this.tuner = Config.getDefaultTuner();

                this.renderer = new THREE.WebGLRenderer({
                    canvas: this.canvas,
                    antialias: true,
                    powerPreference: 'high-performance'
                });
                this.renderer.setPixelRatio(Math.min(
                    window.devicePixelRatio || 1,
                    window.innerWidth < 768 ? 1.5 : 2
                ));
                this.renderer.setSize(window.innerWidth, window.innerHeight);
                this.renderer.shadowMap.enabled = true;
                this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
                this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
                this.renderer.toneMappingExposure = 1.08;

                this.scene = new THREE.Scene();
                this.camera = new THREE.PerspectiveCamera(
                    Config.BASE_FOV,
                    window.innerWidth / window.innerHeight,
                    0.08,
                    280
                );
                this.scene.add(this.camera);

                this.assetRegistry = new AssetRegistry();
                this.assetRegistry.onError = (message, error) => {
                    console.error(message, error);
                    if (this.hud) this.hud.pushToast(message, '#fb7185');
                };
                this.audio = new ProceduralAudioEngine(this.assetRegistry);
                this.world = new FlatWorld(this.scene);
                this.environment = new EnvironmentSystem(this.scene, this.renderer);
                this.cameraRig = new FirstPersonCameraRig(this.camera, this.tuner);
                this.cullingManager = new DistanceCullingManager(this.tuner);
                this.furnitureSystem = new FurnitureSystem(this.scene, this.assetRegistry);
                this.lootManager = new LocationLootManager(
                    this.scene,
                    this.camera,
                    this.cullingManager,
                    this.furnitureSystem,
                    this.assetRegistry
                );
                this.vitals = new SurvivalVitals();
                this.itemRig = new FirstPersonItemRig(this.camera);

                this.inventory = new InventorySystem(() => {
                    if (this.hud) this.hud.renderInventory();
                    this._syncHeldItemWithHotbar();
                });

                this.player = new PlayerController(
                    this.camera,
                    this.cameraRig,
                    this.audio,
                    this.furnitureSystem
                );

                this.input = new InputController(this.canvas, {
                    onUserGesture: () => this.audio.unlock(),
                    onLockChange: (locked) => this._handleLockChange(locked),
                    isModalOpen: () => (this.hud && this.hud.isModalOpen) || (this.devMenu && this.devMenu.isOpen),
                    onHotbarKey: (idx) => {
                        this.inventory.selectHotbarSlot(idx);
                        this.audio.playClickSound(640);
                    },
                    onHotbarScroll: (dir) => {
                        this.inventory.cycleHotbar(dir);
                        this.audio.playClickSound(640);
                    },
                    onInteract: () => this._handleWorldInteract(),
                    onDrop: () => this._dropSelectedHotbarItem(1),
                    onPrimaryAction: () => this._handlePrimaryAction(),
                    onToggleFlashlight: () => this._toggleFlashlightAction(),
                    onToggleInventory: () => {
                        if (this.hud && !(this.devMenu && this.devMenu.isOpen)) this.hud.toggleModal();
                    },
                    onToggleDevMenu: () => this._toggleDevMenu(),
                    onCloseOverlay: () => this._closeActiveOverlay(),
                    onCloseInventory: () => {
                        if (this.hud) this.hud.closeModal();
                    },
                    onToggleMute: () => {
                        const muted = this.audio.toggleMute();
                        if (this.hud) this.hud.updateMuteState(muted);
                    }
                });

                this.hud = new HUDController({
                    inventory: this.inventory,
                    furnitureSystem: this.furnitureSystem,
                    audio: this.audio,
                    tuner: this.tuner,
                    onDropSlot: (slotIdx, qty) => this._dropFromSlot(slotIdx, qty),
                    onRerollZone: () => this.rerollTestingGroundsLoot(),
                    onModalStateChange: (state, payload) => {
                        if (state === 'opened') {
                            this.input.exitLock();
                            this.hud.hidePauseOverlay();
                        } else if (state === 'closed') {
                            this.input.requestLock();
                        } else if (state === 'use_item' && payload) {
                            return this._handleItemUsed(payload);
                        }
                    }
                });

                this.combat = new CombatSystem({
                    scene: this.scene,
                    camera: this.camera,
                    inventory: this.inventory,
                    itemRig: this.itemRig,
                    audio: this.audio,
                    hud: this.hud,
                    vitals: this.vitals,
                    furnitureSystem: this.furnitureSystem
                });

                this._devSpawnIndex = 0;
                this.devMenu = new DevelopmentMenu({
                    lootManager: this.lootManager,
                    furnitureSystem: this.furnitureSystem,
                    environment: this.environment,
                    assetRegistry: this.assetRegistry,
                    onRerollLoot: () => this.rerollTestingGroundsLoot(),
                    onSpawnItem: (itemId, quantity) => this._spawnDevItem(itemId, quantity),
                    onGiveItem: (itemId, quantity) => this._giveDevItem(itemId, quantity),
                    onStateChange: (isOpen) => {
                        if (isOpen) {
                            this.input.exitLock();
                            this.hud.hidePauseOverlay();
                        } else if (!this.hud.isModalOpen && this.hud.el.pauseOverlay.classList.contains('hidden')) {
                            this.input.requestLock();
                        }
                    }
                });

                this._initTestingGroundsZone();
                this._seedStarterLoadout();
                this._bindWindowEvents();

                this.clock = new THREE.Clock();
                this._animate = this._animate.bind(this);
            }

            _initTestingGroundsZone() {
                const zone = this.lootManager.registerZone({
                    id: 'zone_testing_grounds',
                    name: 'TESTING GROUNDS',
                    zoneType: 'testing_grounds',
                    centerX: Config.TESTING_GROUNDS_CENTER.x,
                    centerZ: Config.TESTING_GROUNDS_CENTER.z,
                    width: Config.TESTING_GROUNDS_SIZE,
                    depth: Config.TESTING_GROUNDS_SIZE
                });

                this._populateTestingGroundsFurniture(zone.id, zone.zoneType);
                this.lootManager.populateZone(zone.id);
            }

            _populateTestingGroundsFurniture(zoneId, zoneType) {
                const cx = Config.TESTING_GROUNDS_CENTER.x;
                const cz = Config.TESTING_GROUNDS_CENTER.z;

                const layout = [
                    // --- BAY 1 (SOUTH-WEST): LOGISTICS, WAREHOUSE & WORKSHOP ---
                    { type: 'crate',           x: cx - 10.5, z: cz + 11.5, rotationY: 0.2 },
                    { type: 'pallet_stack',    x: cx - 13.2, z: cz + 11.2, rotationY: 0 },
                    { type: 'barrel_fuel',     x: cx - 13.6, z: cz + 8.6,  rotationY: 0 },
                    { type: 'barrel_hazard',   x: cx - 12.6, z: cz + 8.2,  rotationY: 0.4 },
                    { type: 'shelf',           x: cx - 13.2, z: cz + 4.8,  rotationY: Math.PI / 2 },
                    { type: 'workbench',       x: cx - 9.8,  z: cz + 5.2,  rotationY: 0 },
                    { type: 'toolbox',         x: cx - 7.6,  z: cz + 5.2,  rotationY: -0.25 },
                    { type: 'traffic_cone',    x: cx - 5.5,  z: cz + 12.5, rotationY: 0 },

                    // --- BAY 2 (SOUTH-EAST): HABITATION, KITCHENETTE & HYDRATION ---
                    { type: 'counter',         x: cx + 9.2,  z: cz + 11.8, rotationY: Math.PI },
                    { type: 'fridge',          x: cx + 12.2, z: cz + 11.8, rotationY: Math.PI },
                    { type: 'water_dispenser', x: cx + 6.8,  z: cz + 11.8, rotationY: Math.PI },
                    { type: 'table',           x: cx + 9.5,  z: cz + 7.2,  rotationY: 0 },
                    { type: 'office_chair',    x: cx + 9.5,  z: cz + 8.4,  rotationY: Math.PI },
                    { type: 'potted_plant',    x: cx + 13.4, z: cz + 7.4,  rotationY: 0 },
                    { type: 'bed',             x: cx + 12.4, z: cz + 2.8,  rotationY: -Math.PI / 2 },

                    // --- BAY 3 (NORTH-WEST): COMMAND, ARCHIVES, MEDICAL & TELEMETRY ---
                    { type: 'desk',            x: cx - 9.8,  z: cz - 3.2,  rotationY: 0 },
                    { type: 'office_chair',    x: cx - 9.8,  z: cz - 4.3,  rotationY: 0 },
                    { type: 'filing_cabinet',  x: cx - 12.2, z: cz - 3.2,  rotationY: 0.15 },
                    { type: 'drawer',          x: cx - 7.6,  z: cz - 3.2,  rotationY: -0.15 },
                    { type: 'radio_console',   x: cx - 10.2, z: cz - 8.5,  rotationY: 0 },
                    { type: 'server_rack',     x: cx - 13.0, z: cz - 8.5,  rotationY: 0.2 },
                    { type: 'medical_cabinet', x: cx - 7.4,  z: cz - 8.5,  rotationY: 0 },
                    { type: 'med_station',     x: cx - 5.6,  z: cz - 8.5,  rotationY: 0 },

                    // --- BAY 4 (NORTH-EAST): ARMORY, POWER GRID & FORTIFICATIONS ---
                    { type: 'wardrobe',        x: cx + 5.8,  z: cz - 11.5, rotationY: 0 },
                    { type: 'locker',          x: cx + 8.0,  z: cz - 11.5, rotationY: 0 },
                    { type: 'gun_safe',        x: cx + 10.2, z: cz - 11.5, rotationY: 0 },
                    { type: 'chest',           x: cx + 12.6, z: cz - 11.2, rotationY: -0.2 },
                    { type: 'generator',       x: cx + 12.4, z: cz - 5.4,  rotationY: -Math.PI / 2 },
                    { type: 'work_lamp',       x: cx + 9.2,  z: cz - 5.4,  rotationY: -0.4 },
                    { type: 'sandbag_wall',    x: cx + 5.5,  z: cz - 4.5,  rotationY: 0 },
                    { type: 'floodlight_mast', x: cx + 14.2, z: cz - 14.2, rotationY: -0.78 },
                    { type: 'floodlight_mast', x: cx - 14.2, z: cz - 14.2, rotationY: 0.78 }
                ];

                layout.forEach((cfg) => {
                    this.furnitureSystem.spawnFurniture({
                        type: cfg.type,
                        x: cfg.x,
                        z: cfg.z,
                        rotationY: cfg.rotationY,
                        zoneId,
                        zoneType
                    });
                });
            }

            _seedStarterLoadout() {
                [
                    ['test_scanner', 1],
                    ['flashlight', 1],
                    ['knife', 1],
                    ['pistol', 1],
                    ['pistol_ammo', 2]
                ].forEach(([itemId, quantity]) => this.inventory.addItem(itemId, quantity));
                this.inventory.selectHotbarSlot(0);
                this._syncHeldItemWithHotbar();
            }

            rerollTestingGroundsLoot() {
                this.lootManager.populateZone('zone_testing_grounds');
                this.audio.playScannerBeep();
                this.hud.pushToast('Reset furniture loot and respawned Testing Grounds pickups', '#fbbf24');
                if (this.devMenu) this.devMenu.refreshStatus();
            }

            _toggleDevMenu() {
                if (!this.devMenu || (this.hud && this.hud.isModalOpen)) return;
                this.devMenu.toggle();
            }

            _closeActiveOverlay() {
                if (this.devMenu && this.devMenu.isOpen) this.devMenu.close();
                else if (this.hud && this.hud.isModalOpen) this.hud.closeModal();
            }

            _spawnDevItem(itemId, quantity) {
                const columns = 5;
                const slot = this._devSpawnIndex++ % (columns * columns);
                const x = Config.TESTING_GROUNDS_CENTER.x + (slot % columns - 2) * 1.15;
                const z = Config.TESTING_GROUNDS_CENTER.z + (Math.floor(slot / columns) - 2) * 1.15;
                const pickup = this.lootManager.spawnWorldItem({
                    itemId,
                    quantity,
                    x,
                    y: 0.25,
                    z,
                    zoneId: 'zone_testing_grounds',
                    containerLabel: 'DEV SPAWN'
                });
                if (pickup) {
                    this.hud.pushToast(`Spawned ${quantity} ${ITEM_DB[itemId].name} on the Testing Grounds`, '#38bdf8');
                }
            }

            _giveDevItem(itemId, quantity) {
                const leftover = this.inventory.addItem(itemId, quantity);
                const added = quantity - leftover;
                if (added > 0) {
                    this.hud.pushToast(`Added ${added} ${ITEM_DB[itemId].name} to inventory`, '#34d399');
                }
                if (leftover > 0) {
                    this.hud.pushToast(`Inventory full: ${leftover} could not be added`, '#f43f5e');
                }
            }

            _bindWindowEvents() {
                window.addEventListener('resize', () => {
                    this.camera.aspect = window.innerWidth / window.innerHeight;
                    this.camera.updateProjectionMatrix();
                    this.renderer.setPixelRatio(Math.min(
                        window.devicePixelRatio || 1,
                        window.innerWidth < 768 ? 1.5 : 2
                    ));
                    this.renderer.setSize(window.innerWidth, window.innerHeight);
                });

                const startBtn = document.getElementById('btn-start');
                if (startBtn) {
                    startBtn.addEventListener('click', () => {
                        this.audio.unlock();
                        this.hud.hidePauseOverlay();
                        this.input.requestLock();
                    });
                }
            }

            _handleLockChange(locked) {
                this.hud.setPointerLockBadge(locked);
                if (locked) {
                    this.hud.hidePauseOverlay();
                } else if (!this.hud.isModalOpen && !(this.devMenu && this.devMenu.isOpen)) {
                    this.hud.showPauseOverlay();
                }
            }

            _syncHeldItemWithHotbar() {
                const slot = this.inventory.getSelectedSlot();
                const itemId = slot ? slot.itemId : null;
                this.itemRig.setActiveItem(itemId);
                const item = ITEM_DB[itemId];
                if (this.combat) this.combat.setEquippedWeapon(item && item.weaponId ? item.weaponId : null);
            }

            _handleWorldInteract() {
                // Priority 1: Pick up targeted loose world item
                const pickup = this.lootManager.targetedPickup;
                if (pickup) {
                    const def = ITEM_DB[pickup.itemId];
                    const leftover = this.inventory.addItem(pickup.itemId, pickup.quantity);
                    const picked = pickup.quantity - leftover;

                    if (picked > 0) {
                        this.audio.playPickupSound();
                        this.hud.pushToast(
                            `+${picked} ${def.name}`,
                            def.accentColor || '#34d399'
                        );
                        if (leftover <= 0) {
                            this.lootManager.removePickup(pickup);
                        } else {
                            pickup.quantity = leftover;
                        }
                    } else {
                        this.hud.pushToast('Inventory full!', '#f43f5e');
                    }
                    return;
                }

                // Priority 2: Interact with targeted container furniture or functional station
                const furn = this.lootManager.targetedFurniture;
                if (!furn) return;

                if (furn.interactionType === 'container') {
                    this.audio.playFurnitureInteract('hinge', true);
                    this.hud.openContainerModal(furn);
                } else if (furn.interactionType === 'functional') {
                    const result = this.furnitureSystem.activateFunctionalAsset(furn, {
                        vitals: this.vitals,
                        audio: this.audio,
                        lootManager: this.lootManager,
                        playerPos: this.player.position
                    });
                    if (result) {
                        this.hud.pushToast(result.message, result.color);
                    }
                }
            }

            _useSelectedHotbarItem() {
                const idx = this.inventory.selectedHotbarIndex;
                this.inventory.useSlot(idx, (def) => {
                    return this._handleItemUsed(def);
                });
            }

            _handlePrimaryAction() {
                const slot = this.inventory.getSelectedSlot();
                const def = slot && ITEM_DB[slot.itemId];
                if (def && def.weaponId) return;
                this._useSelectedHotbarItem();
            }

            _handleItemUsed(def) {
                if (def.category === 'ammo') {
                    if (!this.combat.addAmmo(def.ammoType, def.ammoAmount)) {
                        this.hud.pushToast('Ammo reserve is full or this ammunition is incompatible', '#fbbf24');
                        return false;
                    }
                    this.audio.playPickupSound();
                    this.hud.pushToast(`Added ${def.ammoAmount} ${def.name} to reserve`, def.accentColor || '#38bdf8');
                    return true;
                }

                this.itemRig.triggerUseAnimation();

                if (def.category === 'consumable' || def.category === 'medical') {
                    this.vitals.applyConsumable(def.vitals);
                    this.audio.playConsumeSound(def.consumeType || 'food');
                    this.hud.pushToast(`Used ${def.name}`, def.accentColor || '#34d399');
                } else if (def.id === 'flashlight') {
                    this._toggleFlashlightAction();
                } else if (def.id === 'test_scanner') {
                    const count = this.lootManager.pulseScanNearbyPickups(this.player.position, 35);
                    this.audio.playScannerBeep();
                    const zoneLabel = this.lootManager.activePlayerZone ? this.lootManager.activePlayerZone.name : 'Open Perimeter';
                    this.hud.pushToast(`Scanner: ${count} loot nodes pulsed (${zoneLabel})`, '#fbbf24');
                } else if (def.id === 'intel_folder') {
                    const unsearched = this.furnitureSystem.furnitureList.filter(
                        (f) => f.isContainer && !f.searchedOnce
                    ).length;
                    this.audio.playScannerBeep();
                    this.hud.pushToast(`Dossier Audit: ${unsearched} unsearched containers remain in compound`, '#38bdf8');
                }
            }

            _toggleFlashlightAction() {
                const slot = this.inventory.getSelectedSlot();
                if (!slot || slot.itemId !== 'flashlight') return;
                const isOn = this.itemRig.toggleFlashlight();
                this.audio.playFlashlightClick(isOn);
                this.hud.pushToast(`Flashlight ${isOn ? 'ON' : 'OFF'}`, '#38bdf8');
            }

            _dropSelectedHotbarItem(qty = 1) {
                this._dropFromSlot(this.inventory.selectedHotbarIndex, qty);
            }

            _dropFromSlot(slotIdx, qty = 1) {
                const slot = this.inventory.slots[slotIdx];
                if (!slot) return;
                const itemId = slot.itemId;
                const removed = this.inventory.removeFromSlot(slotIdx, qty);
                if (removed <= 0) return;

                const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
                forward.y = 0;
                if (forward.lengthSq() > 0.001) forward.normalize();
                else forward.set(0, 0, -1);

                const dropPos = this.player.position.clone().addScaledVector(forward, 1.15);
                this.lootManager.spawnWorldItem({
                    itemId,
                    quantity: removed,
                    x: dropPos.x,
                    y: 0.22,
                    z: dropPos.z,
                    isDropped: true
                });

                this.audio.playDropSound();
                this.hud.pushToast(`Dropped ${ITEM_DB[itemId].name}${removed > 1 ? ` (x${removed})` : ''}`, '#fbbf24');
            }

            start() {
                this.assetRegistry.ready.catch((error) => {
                    this.assetRegistry.onError('Asset manifest could not be loaded; custom assets are unavailable.', error);
                });
                this.clock.start();
                requestAnimationFrame(this._animate);
            }

            _animate() {
                requestAnimationFrame(this._animate);

                if (document.hidden) {
                    this.clock.getDelta();
                    return;
                }

                const dt = Math.min(this.clock.getDelta(), 0.05);
                const elapsedTime = this.clock.elapsedTime;

                const inputState = this.hud.isModalOpen
                    || (this.devMenu && this.devMenu.isOpen)
                    ? {
                        moveInput: { x: 0, y: 0 },
                        jumpPressed: false,
                        sprintPressed: false,
                        crouchPressed: this.player.isCrouching,
                        yaw: this.input.yaw,
                        pitch: this.input.pitch,
                        yawDelta: 0
                    }
                    : this.input.getMovementState();

                const moveMetrics = this.player.update(dt, inputState, this.vitals);
                const overlayOpen = this.hud.isModalOpen || (this.devMenu && this.devMenu.isOpen);
                if (overlayOpen) this.input.consumeCombatInput();
                this.combat.setInputState(overlayOpen
                    ? { primaryHeld: false, primaryJustPressed: false, reloadPressed: false, moveSpeedRatio: 0, isSprinting: false }
                    : {
                        ...this.input.consumeCombatInput(),
                        moveSpeedRatio: moveMetrics.speed / Config.SPRINT_SPEED,
                        isSprinting: moveMetrics.isSprinting
                    });
                this.combat.update(dt);
                this.vitals.update(dt, moveMetrics.isSprinting, moveMetrics.speed);
                this.audio.updateContinuous(dt, { speed: moveMetrics.speed, stamina: this.vitals.stamina });
                this.world.update(this.player.position);
                this.environment.update(dt, this.player.position);

                this.lootManager.update(dt, elapsedTime, this.player.position);
                this.itemRig.update(dt, {
                    speed: moveMetrics.speed,
                    isSprinting: moveMetrics.isSprinting,
                    yawDelta: inputState.yawDelta,
                    combatAnimation: this.combat.getViewmodelAnimation()
                });

                this.hud.updateZoneAndInteractHUD(
                    this.lootManager.activePlayerZone,
                    this.lootManager.targetedPickup,
                    this.lootManager.targetedFurniture
                );

                this.hud.updateTelemetry({
                    position: this.player.position,
                    speed: moveMetrics.speed,
                    gaitLabel: moveMetrics.gaitLabel,
                    fov: this.camera.fov,
                    vitals: this.vitals,
                    culling: this.cullingManager
                });

                this.renderer.render(this.scene, this.camera);
            }
        }

export { SurvivalEngine };
