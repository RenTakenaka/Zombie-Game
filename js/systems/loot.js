import * as THREE from 'three';
import { Config } from '../core/config.js';
import { ITEM_DB, LOOT_RARITY_TIERS, LOCATION_LOOT_TABLES } from '../data/items.js';
import { createWeaponModel } from './viewmodel.js';
class LocationLootManager {
            constructor(scene, camera, cullingManager, furnitureSystem, assetRegistry = null) {
                this.scene = scene;
                this.camera = camera;
                this.culling = cullingManager;
                this.furniture = furnitureSystem;
                this.assetRegistry = assetRegistry;

                this.zones = new Map();
                this.pickups = [];
                this.activePlayerZone = null;
                this.targetedPickup = null;
                this.targetedFurniture = null;

                this.raycaster = new THREE.Raycaster();
                this.raycaster.far = Config.INTERACT_RANGE;
            }

            registerZone({ id, name, zoneType, centerX, centerZ, width, depth }) {
                const zone = {
                    id,
                    name,
                    zoneType,
                    minX: centerX - width * 0.5,
                    maxX: centerX + width * 0.5,
                    minZ: centerZ - depth * 0.5,
                    maxZ: centerZ + depth * 0.5
                };
                this.zones.set(id, zone);
                return zone;
            }

            populateZone(zoneId) {
                const zone = this.zones.get(zoneId);
                if (!zone) return;
                const table = LOCATION_LOOT_TABLES[zone.zoneType];
                if (!table) return;

                // Remove existing loose pickups in this zone
                for (let i = this.pickups.length - 1; i >= 0; i--) {
                    if (this.pickups[i].zoneId === zoneId) {
                        this.removePickup(this.pickups[i]);
                    }
                }

                // Clear container slots & reset functional stations
                this.furniture.clearContainerSlots(zoneId);

                // Populate furniture inside this zone with probabilistic scarcity & rarity weights
                const zoneFurniture = this.furniture.furnitureList.filter((f) => f.zoneId === zoneId);
                zoneFurniture.forEach((furn) => {
                    if (furn.interactionType === 'container') {
                        const effectiveChance = (furn.spec.spawnChance || 0.6) * (table.containerSpawnChanceMult || 1.0);
                        if (Math.random() <= effectiveChance) {
                            const minR = furn.spec.minRolls || 1;
                            const maxR = furn.spec.maxRolls || 2;
                            const rollCount = minR + Math.floor(Math.random() * (maxR - minR + 1));
                            for (let r = 0; r < rollCount; r++) {
                                const rolled = this._rollWeightedEntry(table, furn.spec.lootBias);
                                if (rolled) {
                                    this.furniture.addItemToContainer(furn, rolled.itemId, rolled.quantity);
                                }
                            }
                        }
                    } else if (furn.interactionType === 'surface' && furn.surfaceWorldAnchors.length > 0) {
                        const effectiveChance = (furn.spec.spawnChance || 0.55) * (table.containerSpawnChanceMult || 1.0);
                        if (Math.random() <= effectiveChance) {
                            const maxS = Math.min(furn.surfaceWorldAnchors.length, furn.spec.maxRolls || 1);
                            const count = 1 + Math.floor(Math.random() * maxS);
                            const shuffledAnchors = [...furn.surfaceWorldAnchors].sort(() => Math.random() - 0.5);
                            for (let a = 0; a < count; a++) {
                                const rolled = this._rollWeightedEntry(table, furn.spec.lootBias);
                                if (rolled) {
                                    const wp = shuffledAnchors[a].worldPos;
                                    this.spawnWorldItem({
                                        itemId: rolled.itemId,
                                        quantity: rolled.quantity,
                                        x: wp.x,
                                        y: wp.y + 0.08,
                                        z: wp.z,
                                        zoneId,
                                        containerLabel: furn.name
                                    });
                                }
                            }
                        }
                    }
                });
            }

            _rollWeightedEntry(table, preferredItemIds = []) {
                const weightedPool = [];
                let totalWeight = 0;

                for (let i = 0; i < table.entries.length; i++) {
                    const entry = table.entries[i];
                    const def = ITEM_DB[entry.itemId];
                    if (!def) continue;

                    const rarityTier = LOOT_RARITY_TIERS[def.rarity || 'common'];
                    const zoneBias = table.rarityBias ? (table.rarityBias[def.rarity || 'common'] ?? 1.0) : 1.0;
                    const furnitureBias = preferredItemIds && preferredItemIds.includes(entry.itemId) ? 1.85 : 0.75;

                    const finalWeight = entry.baseWeight * rarityTier.weightMult * zoneBias * furnitureBias;
                    if (finalWeight > 0.01) {
                        totalWeight += finalWeight;
                        weightedPool.push({ entry, cumulative: totalWeight });
                    }
                }

                if (weightedPool.length === 0 || totalWeight <= 0) return null;

                const roll = Math.random() * totalWeight;
                const chosen = weightedPool.find((w) => roll <= w.cumulative)?.entry || weightedPool[0].entry;
                const qty = chosen.minQty + Math.floor(Math.random() * (chosen.maxQty - chosen.minQty + 1));
                return { itemId: chosen.itemId, quantity: qty };
            }

            spawnWorldItem({ itemId, quantity = 1, x, y = 0.25, z, zoneId = null, containerLabel = null, isDropped = false }) {
                const def = ITEM_DB[itemId];
                if (!def) return null;

                const group = new THREE.Group();
                group.position.set(x, y, z);
                const visualRoot = new THREE.Group();
                group.add(visualRoot);

                const materials = [];
                const makeMat = (color, roughness = 0.45, metalness = 0.4) => {
                    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
                    materials.push(m);
                    return m;
                };

                if (def.weaponId) {
                    const model = createWeaponModel(def.weaponId);
                    model.scale.setScalar(0.52);
                    model.rotation.x = Math.PI / 2;
                    visualRoot.add(model);
                } else switch (itemId) {
                    case 'test_scanner': {
                        const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.07), makeMat(0xf59e0b, 0.35, 0.5));
                        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 12), makeMat(0x38bdf8, 0.2, 0.8));
                        lens.rotation.x = Math.PI / 2;
                        lens.position.set(0, 0.05, 0.02);
                        visualRoot.add(body, lens);
                        break;
                    }
                    case 'trauma_kit':
                    case 'bandage': {
                        const kit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.18), makeMat(0xf43f5e, 0.55, 0.15));
                        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.125, 0.04), makeMat(0xffffff, 0.4, 0.1));
                        visualRoot.add(kit, stripe);
                        break;
                    }
                    case 'flashlight': {
                        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.26, 12), makeMat(0x0f172a, 0.35, 0.8));
                        tube.rotation.z = Math.PI / 2;
                        const head = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.07, 12), makeMat(0x38bdf8, 0.25, 0.7));
                        head.rotation.z = Math.PI / 2;
                        head.position.x = 0.14;
                        visualRoot.add(tube, head);
                        break;
                    }
                    case 'pistol_ammo':
                    case 'rifle_ammo':
                    case 'precision_ammo': {
                        const color = itemId === 'pistol_ammo' ? 0x60a5fa : itemId === 'rifle_ammo' ? 0x38bdf8 : 0xc084fc;
                        const box = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.18), makeMat(0x1e293b, 0.48, 0.35));
                        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.145, 0.19), makeMat(color, 0.32, 0.3));
                        visualRoot.add(box, stripe);
                        break;
                    }
                    case 'shotgun_shells': {
                        const shell = new THREE.Mesh(
                            new THREE.CylinderGeometry(0.035, 0.035, 0.16, 10),
                            makeMat(0xb91c1c, 0.42, 0.15)
                        );
                        const cap = new THREE.Mesh(
                            new THREE.CylinderGeometry(0.036, 0.036, 0.018, 10),
                            makeMat(0xc49a46, 0.3, 0.75)
                        );
                        cap.position.y = 0.085;
                        visualRoot.add(shell, cap);
                        break;
                    }
                    default: {
                        const colorMap = {
                            test_mre: 0xd97706,
                            beans: 0xf59e0b,
                            canteen: 0x0284c7,
                            soda_can: 0x38bdf8,
                            saline_iv: 0x0ea5e9,
                            painkillers: 0xfb7185,
                            polymer_plate: 0x7c3aed,
                            intel_folder: 0xfbbf24
                        };
                        const box = new THREE.Mesh(
                            new THREE.BoxGeometry(0.20, 0.12, 0.16),
                            makeMat(colorMap[itemId] || 0x34d399, 0.5, 0.3)
                        );
                        visualRoot.add(box);
                        break;
                    }
                }

                // Invisible raycast hit-box for reliable crosshair targeting
                const hitBox = new THREE.Mesh(
                    new THREE.BoxGeometry(0.38, 0.34, 0.38),
                    new THREE.MeshBasicMaterial({ visible: false })
                );
                group.add(hitBox);

                // Scanner highlight beacon ring (hidden unless pulsed)
                const beaconRing = new THREE.Mesh(
                    new THREE.RingGeometry(0.18, 0.26, 24),
                    new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
                );
                beaconRing.rotation.x = -Math.PI / 2;
                beaconRing.position.y = -0.06;
                beaconRing.visible = false;
                group.add(beaconRing);

                this.scene.add(group);

                const pickup = {
                    itemId,
                    quantity,
                    zoneId,
                    containerLabel,
                    isDropped,
                    baseY: y,
                    phase: Math.random() * Math.PI * 2,
                    scanTimer: 0,
                    mesh: group,
                    visualRoot,
                    hitBox,
                    beaconRing,
                    materials
                };
                hitBox.userData.pickupRef = pickup;
                this.pickups.push(pickup);
                if (this.assetRegistry) {
                    this.assetRegistry.loadModel('loot', itemId).then((asset) => {
                        if (!asset || !this.pickups.includes(pickup)) return;
                        pickup.visualRoot.visible = false;
                        pickup.customModel = asset.scene;
                        asset.scene.traverse((object) => {
                            if (object.isMesh) {
                                object.castShadow = true;
                                object.receiveShadow = true;
                            }
                        });
                        group.add(asset.scene);
                    });
                }
                return pickup;
            }

            pulseScanNearbyPickups(origin, radius = 35) {
                const radSq = radius * radius;
                let count = 0;
                for (let i = 0; i < this.pickups.length; i++) {
                    const p = this.pickups[i];
                    if (origin.distanceToSquared(p.mesh.position) <= radSq) {
                        p.scanTimer = 6.0;
                        p.beaconRing.visible = true;
                        count++;
                    }
                }
                return count;
            }

            clearWorldPickups() {
                for (const pickup of [...this.pickups]) {
                    this.removePickup(pickup);
                }
                this.targetedPickup = null;
            }

            removePickup(pickup) {
                const idx = this.pickups.indexOf(pickup);
                if (idx !== -1) {
                    this.scene.remove(pickup.mesh);
                    const sharedObjects = new Set();
                    if (pickup.customModel) {
                        pickup.customModel.traverse((object) => sharedObjects.add(object));
                    }
                    pickup.mesh.traverse((object) => {
                        if (sharedObjects.has(object)) return;
                        if (object.geometry) object.geometry.dispose();
                        const materials = Array.isArray(object.material) ? object.material : [object.material];
                        materials.forEach((material) => material && material.dispose());
                    });
                    this.pickups.splice(idx, 1);
                }
                if (this.targetedPickup === pickup) {
                    this.targetedPickup = null;
                }
            }

            update(dt, elapsedTime, playerPos) {
                // 1. Determine active location zone
                this.activePlayerZone = null;
                for (const zone of this.zones.values()) {
                    if (
                        playerPos.x >= zone.minX &&
                        playerPos.x <= zone.maxX &&
                        playerPos.z >= zone.minZ &&
                        playerPos.z <= zone.maxZ
                    ) {
                        this.activePlayerZone = zone;
                        break;
                    }
                }

                // 2. Run Distance-Based Item Render Culling
                const visiblePickups = this.culling.evaluate(this.camera.position, this.pickups);
                const visibleHitTargets = [];

                for (let i = 0; i < visiblePickups.length; i++) {
                    const p = visiblePickups[i];
                    p.mesh.rotation.y += dt * 0.85;
                    p.mesh.position.y = p.baseY + Math.sin(elapsedTime * 2.4 + p.phase) * 0.025;

                    if (p.scanTimer > 0) {
                        p.scanTimer -= dt;
                        const s = 1.0 + Math.sin(elapsedTime * 10) * 0.25;
                        p.beaconRing.scale.set(s, s, 1);
                        if (p.scanTimer <= 0) {
                            p.beaconRing.visible = false;
                        }
                    }

                    for (let m = 0; m < p.materials.length; m++) {
                        p.materials[m].emissive.setHex(0x000000);
                        p.materials[m].emissiveIntensity = 0;
                    }
                    visibleHitTargets.push(p.hitBox);
                }

                // 3. Raycast against visible loose pickups AND all labeled furniture/assets
                this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
                const combinedTargets = visibleHitTargets.concat(this.furniture.interactColliders);
                const intersects = this.raycaster.intersectObjects(combinedTargets, false);

                this.targetedPickup = null;
                this.targetedFurniture = null;

                if (intersects.length > 0) {
                    const hitObj = intersects[0].object;
                    if (hitObj.userData.pickupRef) {
                        this.targetedPickup = hitObj.userData.pickupRef;
                        const pulse = 0.28 + Math.sin(elapsedTime * 6) * 0.12;
                        for (let m = 0; m < this.targetedPickup.materials.length; m++) {
                            this.targetedPickup.materials[m].emissive.setHex(0x34d399);
                            this.targetedPickup.materials[m].emissiveIntensity = pulse;
                        }
                    } else if (hitObj.userData.furnitureRef) {
                        this.targetedFurniture = hitObj.userData.furnitureRef;
                    }
                }
            }
        }

        /* ============================================================================
         * SECTION 10: PLAYER MOVEMENT, INPUT & COLLISION CONTROLLER
         * Description: Handles Pointer Lock mouse-look, fallback drag-look, WASD
         *              movement, sprint/crouch/jump, hotbar keys, furniture AABB
         *              collision resolution, and mobile touch controls.
         * Key Classes / Exports: InputController, PlayerController
         * Dependencies: THREE, Config
         * ============================================================================ */

export { LocationLootManager };
