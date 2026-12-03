import * as THREE from 'three';
import { Config } from '../core/config.js';
import { ITEM_DB } from '../data/items.js';
const FURNITURE_CATALOG = Object.freeze({
            // === 1. OPENABLE CONTAINER FURNITURE (Opens Container Inventory on [E]) ===
            drawer: {
                type: 'drawer',
                name: '3-Drawer Steel Cabinet',
                labelTag: 'CONTAINER · OFFICE STORAGE',
                interactionType: 'container',
                isContainer: true,
                slotCount: 6,
                spawnChance: 0.65,
                minRolls: 1,
                maxRolls: 2,
                footprint: { w: 0.85, d: 0.65, h: 1.05 },
                lootBias: ['test_scanner', 'flashlight', 'bandage', 'painkillers'],
                surfaceSlots: []
            },
            filing_cabinet: {
                type: 'filing_cabinet',
                name: '4-Drawer Filing Cabinet',
                labelTag: 'CONTAINER · ARCHIVE RECORDS',
                interactionType: 'container',
                isContainer: true,
                slotCount: 6,
                spawnChance: 0.60,
                minRolls: 1,
                maxRolls: 2,
                footprint: { w: 0.56, d: 0.68, h: 1.38 },
                lootBias: ['intel_folder', 'test_scanner', 'painkillers', 'bandage', 'soda_can'],
                surfaceSlots: []
            },
            chest: {
                type: 'chest',
                name: 'Reinforced Supply Chest',
                labelTag: 'CONTAINER · HEAVY STASH',
                interactionType: 'container',
                isContainer: true,
                slotCount: 8,
                spawnChance: 0.72,
                minRolls: 1,
                maxRolls: 3,
                footprint: { w: 1.25, d: 0.72, h: 0.64 },
                lootBias: ['trauma_kit', 'test_scanner', 'polymer_plate'],
                surfaceSlots: []
            },
            wardrobe: {
                type: 'wardrobe',
                name: 'Double Steel Wardrobe',
                labelTag: 'CONTAINER · APPAREL & GEAR',
                interactionType: 'container',
                isContainer: true,
                slotCount: 10,
                spawnChance: 0.62,
                minRolls: 1,
                maxRolls: 2,
                footprint: { w: 1.15, d: 0.65, h: 2.05 },
                lootBias: ['flashlight', 'test_mre', 'canteen', 'bandage'],
                surfaceSlots: []
            },
            locker: {
                type: 'locker',
                name: 'Armory Supply Locker',
                labelTag: 'CONTAINER · TACTICAL LOCKER',
                interactionType: 'container',
                isContainer: true,
                slotCount: 6,
                spawnChance: 0.60,
                minRolls: 1,
                maxRolls: 2,
                footprint: { w: 0.75, d: 0.65, h: 1.95 },
                lootBias: ['flashlight', 'trauma_kit'],
                surfaceSlots: []
            },
            gun_safe: {
                type: 'gun_safe',
                name: 'Reinforced Armory Gun Safe',
                labelTag: 'CONTAINER · HIGH-SECURITY VAULT',
                interactionType: 'container',
                isContainer: true,
                slotCount: 6,
                spawnChance: 0.52,
                minRolls: 1,
                maxRolls: 2,
                footprint: { w: 0.85, d: 0.68, h: 1.65 },
                lootBias: ['intel_folder', 'trauma_kit'],
                surfaceSlots: []
            },
            crate: {
                type: 'crate',
                name: 'Field Equipment Crate',
                labelTag: 'CONTAINER · MILITARY CARGO',
                interactionType: 'container',
                isContainer: true,
                slotCount: 6,
                spawnChance: 0.68,
                minRolls: 1,
                maxRolls: 2,
                footprint: { w: 1.15, d: 0.78, h: 0.62 },
                lootBias: ['polymer_plate', 'trauma_kit', 'test_mre'],
                surfaceSlots: []
            },
            toolbox: {
                type: 'toolbox',
                name: 'Rolling Mechanic Tool Chest',
                labelTag: 'CONTAINER · WORKSHOP TOOLS',
                interactionType: 'container',
                isContainer: true,
                slotCount: 6,
                spawnChance: 0.64,
                minRolls: 1,
                maxRolls: 2,
                footprint: { w: 0.95, d: 0.56, h: 0.96 },
                lootBias: ['flashlight', 'polymer_plate'],
                surfaceSlots: []
            },
            fridge: {
                type: 'fridge',
                name: 'Commercial Field Refrigerator',
                labelTag: 'CONTAINER · COLD RATIONS',
                interactionType: 'container',
                isContainer: true,
                slotCount: 8,
                spawnChance: 0.68,
                minRolls: 1,
                maxRolls: 3,
                footprint: { w: 0.88, d: 0.82, h: 1.92 },
                lootBias: ['soda_can', 'canteen', 'beans', 'test_mre', 'saline_iv'],
                surfaceSlots: []
            },
            medical_cabinet: {
                type: 'medical_cabinet',
                name: 'First-Aid Medical Cabinet',
                labelTag: 'CONTAINER · CLINICAL SUPPLIES',
                interactionType: 'container',
                isContainer: true,
                slotCount: 6,
                spawnChance: 0.66,
                minRolls: 1,
                maxRolls: 2,
                footprint: { w: 0.72, d: 0.42, h: 0.92 },
                lootBias: ['bandage', 'painkillers', 'trauma_kit', 'saline_iv'],
                surfaceSlots: []
            },
            counter: {
                type: 'counter',
                name: 'Lab & Kitchen Counter',
                labelTag: 'CONTAINER · CABINETRY',
                interactionType: 'container',
                isContainer: true,
                slotCount: 6,
                spawnChance: 0.58,
                minRolls: 1,
                maxRolls: 2,
                footprint: { w: 2.2, d: 0.85, h: 0.92 },
                lootBias: ['test_mre', 'beans', 'canteen', 'soda_can', 'bandage'],
                surfaceSlots: []
            },
            bed: {
                type: 'bed',
                name: 'Field Medical Bunk Bed',
                labelTag: 'CONTAINER · UNDER-BED STASH',
                interactionType: 'container',
                isContainer: true,
                slotCount: 4,
                spawnChance: 0.52,
                minRolls: 1,
                maxRolls: 1,
                footprint: { w: 1.15, d: 2.15, h: 0.65 },
                lootBias: ['trauma_kit', 'bandage', 'painkillers', 'test_mre', 'canteen'],
                surfaceSlots: []
            },

            // === 2. FUNCTIONAL / INTERACTIVE ASSETS (Executes Station Utility on [E]) ===
            water_dispenser: {
                type: 'water_dispenser',
                name: 'Purified Water Cooler',
                labelTag: 'FUNCTIONAL · HYDRATION STATION',
                interactionType: 'functional',
                actionVerb: 'Drink Water from',
                isContainer: false,
                maxUses: 5,
                footprint: { w: 0.48, d: 0.48, h: 1.38 },
                surfaceSlots: []
            },
            generator: {
                type: 'generator',
                name: 'Portable Diesel Generator',
                labelTag: 'FUNCTIONAL · COMPOUND POWER',
                interactionType: 'functional',
                actionVerb: 'Toggle Power on',
                isContainer: false,
                footprint: { w: 1.15, d: 0.72, h: 0.86 },
                surfaceSlots: []
            },
            work_lamp: {
                type: 'work_lamp',
                name: 'Tripod Halogen Work Lamp',
                labelTag: 'FUNCTIONAL · PORTABLE FLOODLIGHT',
                interactionType: 'functional',
                actionVerb: 'Switch Light on',
                isContainer: false,
                footprint: { w: 0.62, d: 0.62, h: 1.68 },
                surfaceSlots: []
            },
            med_station: {
                type: 'med_station',
                name: 'Automated Triage Dispenser',
                labelTag: 'FUNCTIONAL · FIRST-AID UNIT',
                interactionType: 'functional',
                actionVerb: 'Administer Aid from',
                isContainer: false,
                maxUses: 3,
                footprint: { w: 0.56, d: 0.42, h: 1.32 },
                surfaceSlots: []
            },
            radio_console: {
                type: 'radio_console',
                name: 'Field Comms Transceiver',
                labelTag: 'FUNCTIONAL · TELEMETRY RADAR',
                interactionType: 'functional',
                actionVerb: 'Broadcast Scan on',
                isContainer: false,
                footprint: { w: 1.25, d: 0.75, h: 1.28 },
                surfaceSlots: []
            },

            // === 3. DISPLAY SURFACE FURNITURE (Spawns Sparse Loose Items on Top) ===
            table: {
                type: 'table',
                name: 'Utility Evaluation Table',
                labelTag: 'DISPLAY SURFACE · LOOTABLE',
                interactionType: 'surface',
                isContainer: false,
                spawnChance: 0.55,
                minRolls: 1,
                maxRolls: 1,
                footprint: { w: 2.2, d: 1.1, h: 0.82 },
                lootBias: ['test_scanner', 'flashlight', 'test_mre', 'polymer_plate'],
                surfaceSlots: [
                    { x: -0.55, y: 0.82, z: 0.0 },
                    { x: 0.55, y: 0.82, z: 0.0 }
                ]
            },
            workbench: {
                type: 'workbench',
                name: 'Heavy Steel Workbench',
                labelTag: 'CRAFT & UPGRADE · WORKSHOP',
                interactionType: 'functional',
                isContainer: false,
                spawnChance: 0.62,
                minRolls: 1,
                maxRolls: 2,
                footprint: { w: 2.1, d: 0.92, h: 0.88 },
                lootBias: ['polymer_plate', 'flashlight'],
                surfaceSlots: [
                    { x: -0.52, y: 0.88, z: 0.05 },
                    { x: 0.48, y: 0.88, z: 0.05 }
                ]
            },
            desk: {
                type: 'desk',
                name: 'Office Command Desk',
                labelTag: 'DISPLAY SURFACE · ADMINISTRATION',
                interactionType: 'surface',
                isContainer: false,
                spawnChance: 0.58,
                minRolls: 1,
                maxRolls: 1,
                footprint: { w: 1.85, d: 0.88, h: 0.78 },
                lootBias: ['intel_folder', 'test_scanner', 'soda_can', 'flashlight'],
                surfaceSlots: [
                    { x: -0.45, y: 0.78, z: 0.0 },
                    { x: 0.45, y: 0.78, z: 0.0 }
                ]
            },
            shelf: {
                type: 'shelf',
                name: 'Multi-Tier Industrial Shelf',
                labelTag: 'DISPLAY SURFACE · RACK STORAGE',
                interactionType: 'surface',
                isContainer: false,
                spawnChance: 0.60,
                minRolls: 1,
                maxRolls: 2,
                footprint: { w: 1.6, d: 0.58, h: 1.85 },
                lootBias: ['polymer_plate', 'test_mre', 'beans', 'canteen'],
                surfaceSlots: [
                    { x: -0.38, y: 0.42, z: 0 },
                    { x: 0.38, y: 0.96, z: 0 },
                    { x: 0.0, y: 1.50, z: 0 }
                ]
            },

            // === 4. DECORATIVE PROPS & STRUCTURAL ASSETS (Properly Named & Labeled) ===
            barrel_fuel: {
                type: 'barrel_fuel',
                name: '55-Gallon Fuel Drum',
                labelTag: 'DECORATION · INDUSTRIAL DRUM',
                interactionType: 'decoration',
                isContainer: false,
                footprint: { w: 0.64, d: 0.64, h: 0.92 },
                surfaceSlots: []
            },
            barrel_hazard: {
                type: 'barrel_hazard',
                name: 'Bio-Containment Drum',
                labelTag: 'DECORATION · HAZARD STORAGE',
                interactionType: 'decoration',
                isContainer: false,
                footprint: { w: 0.64, d: 0.64, h: 0.92 },
                surfaceSlots: []
            },
            pallet_stack: {
                type: 'pallet_stack',
                name: 'Stacked Timber Pallets',
                labelTag: 'DECORATION · LOGISTICS DUNNAGE',
                interactionType: 'decoration',
                isContainer: false,
                footprint: { w: 1.25, d: 1.05, h: 0.48 },
                surfaceSlots: []
            },
            traffic_cone: {
                type: 'traffic_cone',
                name: 'High-Vis Safety Cone',
                labelTag: 'DECORATION · PERIMETER MARKER',
                interactionType: 'decoration',
                isContainer: false,
                footprint: { w: 0.36, d: 0.36, h: 0.68 },
                surfaceSlots: []
            },
            sandbag_wall: {
                type: 'sandbag_wall',
                name: 'Tactical Sandbag Barricade',
                labelTag: 'DECORATION · FIELD FORTIFICATION',
                interactionType: 'decoration',
                isContainer: false,
                footprint: { w: 2.1, d: 0.55, h: 0.78 },
                surfaceSlots: []
            },
            office_chair: {
                type: 'office_chair',
                name: 'Ergonomic Swivel Chair',
                labelTag: 'DECORATION · SEATING',
                interactionType: 'decoration',
                isContainer: false,
                footprint: { w: 0.58, d: 0.58, h: 0.98 },
                surfaceSlots: []
            },
            potted_plant: {
                type: 'potted_plant',
                name: 'Compound Planter Box',
                labelTag: 'DECORATION · FOLIAGE',
                interactionType: 'decoration',
                isContainer: false,
                footprint: { w: 0.56, d: 0.56, h: 1.05 },
                surfaceSlots: []
            },
            server_rack: {
                type: 'server_rack',
                name: 'Telemetry Server Rack',
                labelTag: 'DECORATION · NETWORK HARDWARE',
                interactionType: 'decoration',
                isContainer: false,
                footprint: { w: 0.78, d: 0.85, h: 2.02 },
                surfaceSlots: []
            },
            floodlight_mast: {
                type: 'floodlight_mast',
                name: 'Perimeter Floodlight Mast',
                labelTag: 'DECORATION · GENERATOR-LINKED LIGHT',
                interactionType: 'decoration',
                isContainer: false,
                footprint: { w: 0.45, d: 0.45, h: 3.4 },
                surfaceSlots: []
            }
        });

        /* ----------------------------------------------------------------------------
         * [08B] PROCEDURAL PBR TEXTURES & 3D MESH FACTORY (FurnitureMeshFactory)
         * ---------------------------------------------------------------------------- */
        class ProceduralMaterialLibrary {
            static _cache = new Map();

            static _makeCanvasTexture(key, drawFn, repeatX = 1, repeatY = 1, isColor = true) {
                const cacheKey = `${key}_${repeatX}_${repeatY}`;
                if (this._cache.has(cacheKey)) return this._cache.get(cacheKey);

                const canvas = document.createElement('canvas');
                canvas.width = 256;
                canvas.height = 256;
                const ctx = canvas.getContext('2d');
                drawFn(ctx, 256, 256);

                const tex = new THREE.CanvasTexture(canvas);
                tex.wrapS = THREE.RepeatWrapping;
                tex.wrapT = THREE.RepeatWrapping;
                tex.repeat.set(repeatX, repeatY);
                tex.anisotropy = 4;
                if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
                this._cache.set(cacheKey, tex);
                return tex;
            }

            static wood(baseHex = '#78350f', grainHex = '#451a03', repeatX = 2, repeatY = 2) {
                const map = this._makeCanvasTexture(`wood_${baseHex}_${grainHex}`, (ctx, w, h) => {
                    ctx.fillStyle = baseHex;
                    ctx.fillRect(0, 0, w, h);
                    // Plank seams
                    ctx.fillStyle = 'rgba(15, 10, 5, 0.35)';
                    for (let y = 0; y < h; y += 64) {
                        ctx.fillRect(0, y, w, 2);
                    }
                    // Organic wood grain fibers & knots
                    ctx.strokeStyle = grainHex;
                    for (let i = 0; i < 140; i++) {
                        ctx.globalAlpha = 0.08 + Math.random() * 0.14;
                        ctx.lineWidth = 1 + Math.random() * 1.5;
                        const y = Math.random() * h;
                        ctx.beginPath();
                        ctx.moveTo(0, y);
                        ctx.bezierCurveTo(w * 0.33, y + (Math.random() - 0.5) * 8, w * 0.66, y + (Math.random() - 0.5) * 8, w, y);
                        ctx.stroke();
                    }
                    ctx.globalAlpha = 1;
                }, repeatX, repeatY, true);

                const bump = this._makeCanvasTexture(`wood_bump`, (ctx, w, h) => {
                    ctx.fillStyle = '#808080';
                    ctx.fillRect(0, 0, w, h);
                    ctx.fillStyle = '#303030';
                    for (let y = 0; y < h; y += 64) ctx.fillRect(0, y, w, 2);
                    ctx.strokeStyle = '#606060';
                    for (let i = 0; i < 90; i++) {
                        const y = Math.random() * h;
                        ctx.beginPath();
                        ctx.moveTo(0, y);
                        ctx.lineTo(w, y + (Math.random() - 0.5) * 3);
                        ctx.stroke();
                    }
                }, repeatX, repeatY, false);

                return new THREE.MeshStandardMaterial({
                    map,
                    bumpMap: bump,
                    bumpScale: 0.008,
                    roughness: 0.72,
                    metalness: 0.06
                });
            }

            static brushedMetal(baseHex = '#334155', roughness = 0.42, metalness = 0.72, repeatX = 1, repeatY = 1) {
                const map = this._makeCanvasTexture(`metal_${baseHex}`, (ctx, w, h) => {
                    ctx.fillStyle = baseHex;
                    ctx.fillRect(0, 0, w, h);
                    // Fine horizontal brushed streaks
                    for (let i = 0; i < 260; i++) {
                        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.06)';
                        ctx.fillRect(Math.random() * w, Math.random() * h, 24 + Math.random() * 60, 1);
                    }
                    // Subtle panel edge & corner rivets
                    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(3, 3, w - 6, h - 6);
                    ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
                    [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]].forEach(([rx, ry]) => {
                        ctx.beginPath();
                        ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
                        ctx.fill();
                    });
                }, repeatX, repeatY, true);

                return new THREE.MeshStandardMaterial({
                    map,
                    roughness,
                    metalness
                });
            }

            static diamondPlate(baseHex = '#1e293b', repeatX = 2, repeatY = 2) {
                const bump = this._makeCanvasTexture('diamond_bump', (ctx, w, h) => {
                    ctx.fillStyle = '#707070';
                    ctx.fillRect(0, 0, w, h);
                    ctx.fillStyle = '#d8d8d8';
                    const step = 32;
                    for (let y = 0; y < h; y += step) {
                        for (let x = 0; x < w; x += step) {
                            ctx.save();
                            ctx.translate(x + 16, y + 16);
                            ctx.rotate(((x + y) / step) % 2 === 0 ? Math.PI / 4 : -Math.PI / 4);
                            ctx.fillRect(-7, -2.5, 14, 5);
                            ctx.restore();
                        }
                    }
                }, repeatX, repeatY, false);

                return new THREE.MeshStandardMaterial({
                    color: baseHex,
                    bumpMap: bump,
                    bumpScale: 0.015,
                    roughness: 0.38,
                    metalness: 0.82
                });
            }

            static hazardStripe(repeatX = 3, repeatY = 1) {
                const map = this._makeCanvasTexture('hazard_stripe', (ctx, w, h) => {
                    ctx.fillStyle = '#eab308';
                    ctx.fillRect(0, 0, w, h);
                    ctx.fillStyle = '#18181b';
                    for (let x = -h; x < w + h; x += 48) {
                        ctx.beginPath();
                        ctx.moveTo(x, 0);
                        ctx.lineTo(x + 24, 0);
                        ctx.lineTo(x + 24 - h, h);
                        ctx.lineTo(x - h, h);
                        ctx.closePath();
                        ctx.fill();
                    }
                }, repeatX, repeatY, true);

                return new THREE.MeshStandardMaterial({ map, roughness: 0.5, metalness: 0.25 });
            }

            static burlap(baseHex = '#854d0e') {
                const map = this._makeCanvasTexture(`burlap_${baseHex}`, (ctx, w, h) => {
                    ctx.fillStyle = baseHex;
                    ctx.fillRect(0, 0, w, h);
                    for (let y = 0; y < h; y += 4) {
                        for (let x = 0; x < w; x += 4) {
                            ctx.fillStyle = ((x + y) / 4) % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
                            ctx.fillRect(x, y, 3, 3);
                        }
                    }
                }, 2, 2, true);

                return new THREE.MeshStandardMaterial({
                    map,
                    bumpMap: map,
                    bumpScale: 0.012,
                    roughness: 0.92,
                    metalness: 0.02
                });
            }

            static stoneCounter() {
                const map = this._makeCanvasTexture('stone_counter', (ctx, w, h) => {
                    ctx.fillStyle = '#e2e8f0';
                    ctx.fillRect(0, 0, w, h);
                    for (let i = 0; i < 650; i++) {
                        ctx.fillStyle = i % 3 === 0 ? 'rgba(100,116,139,0.16)' : 'rgba(255,255,255,0.28)';
                        ctx.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 2 + Math.random() * 4);
                    }
                }, 2, 1, true);
                return new THREE.MeshStandardMaterial({ map, roughness: 0.26, metalness: 0.14 });
            }

            static fabricMattress() {
                const map = this._makeCanvasTexture('fabric_mattress', (ctx, w, h) => {
                    ctx.fillStyle = '#cbd5e1';
                    ctx.fillRect(0, 0, w, h);
                    ctx.strokeStyle = 'rgba(100, 116, 139, 0.22)';
                    ctx.lineWidth = 2;
                    for (let i = -h; i < w + h; i += 28) {
                        ctx.beginPath();
                        ctx.moveTo(i, 0);
                        ctx.lineTo(i + h, h);
                        ctx.stroke();
                        ctx.beginPath();
                        ctx.moveTo(i + h, 0);
                        ctx.lineTo(i, h);
                        ctx.stroke();
                    }
                }, 2, 3, true);
                return new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.008, roughness: 0.88, metalness: 0.02 });
            }

            static serverBlade() {
                const map = this._makeCanvasTexture('server_blade', (ctx, w, h) => {
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(0, 0, w, h);
                    // Ventilation honeycomb slots
                    ctx.fillStyle = '#020617';
                    for (let x = 18; x < w - 18; x += 12) {
                        for (let y = 24; y < h - 24; y += 16) {
                            ctx.fillRect(x, y, 7, 10);
                        }
                    }
                    // Status LEDs
                    const cols = ['#34d399', '#38bdf8', '#fbbf24', '#34d399'];
                    cols.forEach((c, idx) => {
                        ctx.fillStyle = c;
                        ctx.fillRect(20 + idx * 18, 8, 10, 5);
                    });
                }, 1, 1, true);
                return new THREE.MeshStandardMaterial({ map, roughness: 0.35, metalness: 0.78 });
            }
        }

        class FurnitureMeshFactory {
            static build(item) {
                const { type } = item;
                const root = item.visualRoot;
                const mat = (color, roughness = 0.65, metalness = 0.25) =>
                    new THREE.MeshStandardMaterial({ color, roughness, metalness });

                const addAll = (...meshes) => {
                    meshes.forEach((m) => {
                        if (m.isMesh) {
                            m.castShadow = true;
                            m.receiveShadow = true;
                        }
                        root.add(m);
                    });
                };

                switch (type) {
                    case 'table': {
                        const woodTopMat = ProceduralMaterialLibrary.wood('#854d0e', '#422006', 2, 1);
                        const steelMat = ProceduralMaterialLibrary.brushedMetal('#1e293b', 0.38, 0.78);
                        const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.065, 1.1), woodTopMat);
                        top.position.y = 0.788;
                        // Under-table steel apron & cross-stretcher
                        const apronF = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.08, 0.03), steelMat);
                        apronF.position.set(0, 0.72, 0.44);
                        const apronB = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.08, 0.03), steelMat);
                        apronB.position.set(0, 0.72, -0.44);
                        const stretcher = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.035, 0.035), steelMat);
                        stretcher.position.set(0, 0.22, 0);
                        addAll(top, apronF, apronB, stretcher);
                        // Tubular legs with rubber leveling feet
                        const footMat = mat(0x090d16, 0.9, 0.1);
                        [[-0.98, -0.44], [0.98, -0.44], [-0.98, 0.44], [0.98, 0.44]].forEach(([lx, lz]) => {
                            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.75, 0.065), steelMat);
                            leg.position.set(lx, 0.38, lz);
                            const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.025, 10), footMat);
                            foot.position.set(lx, 0.012, lz);
                            addAll(leg, foot);
                        });
                        break;
                    }
                    case 'workbench': {
                        const butcherMat = ProceduralMaterialLibrary.wood('#9a3412', '#431407', 3, 1);
                        const steelMat = ProceduralMaterialLibrary.brushedMetal('#334155', 0.42, 0.74);
                        const pegMat = ProceduralMaterialLibrary.diamondPlate('#1e293b', 3, 1);
                        const top = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.085, 0.94), butcherMat);
                        top.position.y = 0.84;
                        // Steel edge trim
                        const trim = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.03, 0.96), steelMat);
                        trim.position.y = 0.84;
                        // Heavy legs & lower storage shelf
                        const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.04, 0.80), pegMat);
                        lowerShelf.position.y = 0.18;
                        [[-0.96, -0.39], [0.96, -0.39], [-0.96, 0.39], [0.96, 0.39]].forEach(([lx, lz]) => {
                            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.80, 0.08), steelMat);
                            leg.position.set(lx, 0.40, lz);
                            addAll(leg);
                        });
                        // Detailed bench vise with jaws & screw handle
                        const viseBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), mat(0x1d4ed8, 0.35, 0.8));
                        viseBase.position.set(-0.82, 0.94, 0.36);
                        const viseJaw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.06), mat(0x94a3b8, 0.28, 0.9));
                        viseJaw.position.set(-0.82, 0.97, 0.48);
                        const viseBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), mat(0xe2e8f0, 0.2, 0.9));
                        viseBar.rotation.z = Math.PI / 2;
                        viseBar.position.set(-0.82, 0.92, 0.53);
                        // Pegboard backboard + top canopy light hood
                        const backboard = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.56, 0.04), pegMat);
                        backboard.position.set(0, 1.16, -0.44);
                        const hood = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.06, 0.24), steelMat);
                        hood.position.set(0, 1.46, -0.34);
                        addAll(top, trim, lowerShelf, viseBase, viseJaw, viseBar, backboard, hood);
                        break;
                    }
                    case 'desk': {
                        const topMat = ProceduralMaterialLibrary.wood('#57534e', '#292524', 2, 1);
                        const bodyMat = ProceduralMaterialLibrary.brushedMetal('#334155', 0.46, 0.58);
                        const top = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.06, 0.90), topMat);
                        top.position.y = 0.75;
                        const modestyPanel = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.44, 0.03), bodyMat);
                        modestyPanel.position.set(0, 0.50, -0.34);
                        const blotter = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.01, 0.44), mat(0x0f172a, 0.85, 0.05));
                        blotter.position.set(0, 0.785, 0.08);
                        // Keyboard & monitor stand prop
                        const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.15), mat(0x1e293b, 0.5, 0.4));
                        keyboard.position.set(0, 0.798, 0.12);
                        const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.12), mat(0x1e293b, 0.4, 0.7));
                        monStand.position.set(0, 0.85, -0.22);
                        const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.03), mat(0x0f172a, 0.35, 0.6));
                        monitor.position.set(0, 1.04, -0.20);
                        const screenGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.51, 0.29), new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }));
                        screenGlow.position.set(0, 1.04, -0.183);

                        [-0.68, 0.68].forEach((px) => {
                            const ped = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.80), bodyMat);
                            ped.position.set(px, 0.36, 0);
                            addAll(ped);
                            [0.22, 0.52].forEach((dy) => {
                                const face = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.02), mat(0x475569, 0.4, 0.65));
                                face.position.set(px, dy, 0.405);
                                const pull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.025), mat(0x94a3b8, 0.25, 0.85));
                                pull.position.set(px, dy, 0.42);
                                addAll(face, pull);
                            });
                        });
                        addAll(top, modestyPanel, blotter, keyboard, monStand, monitor, screenGlow);
                        break;
                    }
                    case 'shelf': {
                        const postMat = ProceduralMaterialLibrary.brushedMetal('#334155', 0.42, 0.75);
                        const plankMat = ProceduralMaterialLibrary.wood('#78350f', '#451a03', 2, 1);
                        [[-0.75, -0.25], [0.75, -0.25], [-0.75, 0.25], [0.75, 0.25]].forEach(([px, pz]) => {
                            const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.86, 0.055), postMat);
                            post.position.set(px, 0.93, pz);
                            addAll(post);
                        });
                        // X-brace stability bars on sides & back
                        const brace1 = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.025, 0.02), postMat);
                        brace1.position.set(0, 0.95, -0.26);
                        brace1.rotation.z = 0.72;
                        const brace2 = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.025, 0.02), postMat);
                        brace2.position.set(0, 0.95, -0.26);
                        brace2.rotation.z = -0.72;
                        addAll(brace1, brace2);

                        [0.39, 0.93, 1.47, 1.82].forEach((sy) => {
                            const plank = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.045, 0.54), plankMat);
                            plank.position.set(0, sy, 0);
                            const lip = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.055, 0.58), postMat);
                            lip.position.set(0, sy - 0.01, 0);
                            addAll(lip, plank);
                        });
                        break;
                    }
                    case 'drawer': {
                        const bodyMat = ProceduralMaterialLibrary.brushedMetal('#334155', 0.44, 0.65);
                        const frontMat = ProceduralMaterialLibrary.brushedMetal('#475569', 0.38, 0.72);
                        const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.65), bodyMat);
                        body.position.y = 0.525;
                        const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.035, 0.68), ProceduralMaterialLibrary.diamondPlate('#1e293b', 2, 2));
                        topCap.position.y = 1.065;
                        addAll(body, topCap);
                        const handleMat = mat(0xfbbf24, 0.28, 0.85);
                        [0.22, 0.52, 0.82].forEach((dy) => {
                            const face = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.25, 0.035), frontMat);
                            face.position.set(0, dy, 0.33);
                            const handle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.032, 0.035), handleMat);
                            handle.position.set(0, dy + 0.02, 0.355);
                            const labelSlot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.015), mat(0xe2e8f0, 0.3, 0.4));
                            labelSlot.position.set(0, dy + 0.075, 0.35);
                            addAll(face, handle, labelSlot);
                        });
                        break;
                    }
                    case 'filing_cabinet': {
                        const bodyMat = ProceduralMaterialLibrary.brushedMetal('#475569', 0.46, 0.62);
                        const drawerMat = ProceduralMaterialLibrary.brushedMetal('#64748b', 0.40, 0.68);
                        const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.38, 0.68), bodyMat);
                        body.position.y = 0.69;
                        const lockCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), mat(0xfbbf24, 0.25, 0.9));
                        lockCyl.rotation.x = Math.PI / 2;
                        lockCyl.position.set(0.20, 1.32, 0.345);
                        addAll(body, lockCyl);
                        const tagMat = mat(0xf8fafc, 0.3, 0.3);
                        [0.21, 0.53, 0.85, 1.17].forEach((dy) => {
                            const face = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.27, 0.035), drawerMat);
                            face.position.set(0, dy, 0.345);
                            const tag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.02), tagMat);
                            tag.position.set(0, dy + 0.05, 0.368);
                            const pull = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.03), mat(0x1e293b, 0.35, 0.8));
                            pull.position.set(0, dy - 0.02, 0.37);
                            addAll(face, tag, pull);
                        });
                        break;
                    }
                    case 'chest': {
                        const plankMat = ProceduralMaterialLibrary.wood('#78350f', '#451a03', 2, 1);
                        const lidMat = ProceduralMaterialLibrary.wood('#92400e', '#451a03', 2, 1);
                        const bandMat = ProceduralMaterialLibrary.brushedMetal('#1e293b', 0.36, 0.82);
                        const base = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.44, 0.72), plankMat);
                        base.position.y = 0.22;
                        const lid = new THREE.Mesh(new THREE.BoxGeometry(1.29, 0.18, 0.76), lidMat);
                        lid.position.y = 0.53;
                        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 1.28, 12, 1, false, 0, Math.PI), lidMat);
                        crown.rotation.z = Math.PI / 2;
                        crown.rotation.y = Math.PI / 2;
                        crown.scale.set(1, 0.28, 1);
                        crown.position.y = 0.62;
                        const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.05), mat(0xfbbf24, 0.28, 0.85));
                        clasp.position.set(0, 0.44, 0.385);
                        addAll(base, lid, crown, clasp);
                        [-0.50, 0, 0.50].forEach((bx) => {
                            const strap = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.66, 0.78), bandMat);
                            strap.position.set(bx, 0.33, 0);
                            addAll(strap);
                        });
                        // Side carry handles
                        [-0.64, 0.64].forEach((sx) => {
                            const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 14, Math.PI), bandMat);
                            handle.rotation.y = Math.PI / 2;
                            handle.rotation.z = Math.PI;
                            handle.position.set(sx, 0.32, 0);
                            addAll(handle);
                        });
                        break;
                    }
                    case 'wardrobe': {
                        const shellMat = ProceduralMaterialLibrary.brushedMetal('#475569', 0.48, 0.55, 1, 2);
                        const doorMat = ProceduralMaterialLibrary.brushedMetal('#64748b', 0.42, 0.62, 1, 2);
                        const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.02, 0.65), shellMat);
                        cabinet.position.y = 1.04;
                        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.68), mat(0x1e293b, 0.5, 0.6));
                        plinth.position.y = 0.04;
                        const cornice = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.07, 0.70), mat(0x334155, 0.45, 0.65));
                        cornice.position.y = 2.06;
                        const seam = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.88, 0.03), mat(0x0f172a, 0.5, 0.5));
                        seam.position.set(0, 1.04, 0.33);
                        addAll(cabinet, plinth, cornice, seam);
                        [-0.28, 0.28].forEach((dx) => {
                            const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.51, 1.84, 0.025), doorMat);
                            doorPanel.position.set(dx, 1.04, 0.33);
                            const vent = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.015), mat(0x0f172a));
                            vent.position.set(dx, 1.76, 0.345);
                            addAll(doorPanel, vent);
                        });
                        const handleMat = mat(0x38bdf8, 0.28, 0.8);
                        [-0.06, 0.06].forEach((hx) => {
                            const knob = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.26, 0.04), handleMat);
                            knob.position.set(hx, 1.05, 0.35);
                            addAll(knob);
                        });
                        break;
                    }
                    case 'locker': {
                        const lockerMat = ProceduralMaterialLibrary.brushedMetal('#1e3a5f', 0.40, 0.68, 1, 2);
                        const locker = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.92, 0.65), lockerMat);
                        locker.position.y = 0.99;
                        const base = new THREE.Mesh(new THREE.BoxGeometry(0.77, 0.07, 0.67), mat(0x0f172a, 0.5, 0.7));
                        base.position.y = 0.035;
                        const slopeTop = new THREE.Mesh(new THREE.BoxGeometry(0.77, 0.08, 0.67), lockerMat);
                        slopeTop.position.y = 1.97;
                        const door = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.80, 0.025), ProceduralMaterialLibrary.brushedMetal('#254b7a', 0.38, 0.72));
                        door.position.set(0, 0.99, 0.33);
                        addAll(locker, base, slopeTop, door);
                        // Louvered air vents (top & bottom)
                        [1.68, 1.60, 1.52, 0.34, 0.26].forEach((vy) => {
                            const louver = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.02), mat(0x0f172a));
                            louver.position.set(0, vy, 0.345);
                            addAll(louver);
                        });
                        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.04), mat(0xfbbf24, 0.28, 0.85));
                        handle.position.set(0.25, 0.98, 0.35);
                        addAll(handle);
                        break;
                    }
                    case 'gun_safe': {
                        const armorMat = ProceduralMaterialLibrary.diamondPlate('#0f172a', 2, 3);
                        const doorMat = ProceduralMaterialLibrary.brushedMetal('#1e293b', 0.32, 0.88);
                        const safe = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.65, 0.68), armorMat);
                        safe.position.y = 0.825;
                        const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.50, 0.04), doorMat);
                        doorTrim.position.set(0, 0.825, 0.345);
                        // 3-spoke vault wheel
                        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.07, 12), mat(0xfbbf24, 0.22, 0.92));
                        hub.rotation.x = Math.PI / 2;
                        hub.position.set(0.10, 0.86, 0.375);
                        const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 18), mat(0xfbbf24, 0.22, 0.92));
                        wheelRing.position.set(0.10, 0.86, 0.395);
                        [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((ang) => {
                            const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.22, 6), mat(0xfbbf24, 0.22, 0.92));
                            spoke.rotation.z = ang;
                            spoke.position.set(0.10, 0.86, 0.395);
                            addAll(spoke);
                        });
                        // Heavy exterior hinges
                        [0.35, 1.30].forEach((hy) => {
                            const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 10), mat(0x94a3b8, 0.3, 0.9));
                            hinge.position.set(-0.37, hy, 0.36);
                            addAll(hinge);
                        });
                        const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.03), mat(0x020617, 0.25, 0.7));
                        keypad.position.set(-0.15, 0.98, 0.37);
                        const led = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.04), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
                        led.position.set(-0.15, 1.03, 0.386);
                        addAll(safe, doorTrim, hub, wheelRing, keypad, led);
                        break;
                    }
                    case 'crate': {
                        const oliveMat = ProceduralMaterialLibrary.brushedMetal('#3f6212', 0.65, 0.35);
                        const ribMat = ProceduralMaterialLibrary.brushedMetal('#1a2e05', 0.55, 0.45);
                        const crate = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.60, 0.78), oliveMat);
                        crate.position.y = 0.32;
                        const lid = new THREE.Mesh(new THREE.BoxGeometry(1.19, 0.08, 0.82), oliveMat);
                        lid.position.y = 0.62;
                        // Corner reinforcement ribs
                        [[-0.55, -0.37], [0.55, -0.37], [-0.55, 0.37], [0.55, 0.37]].forEach(([rx, rz]) => {
                            const corner = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 0.08), ribMat);
                            corner.position.set(rx, 0.33, rz);
                            addAll(corner);
                        });
                        // Hazard caution stencil strip on front
                        const stencil = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.015), ProceduralMaterialLibrary.hazardStripe(4, 1));
                        stencil.position.set(0, 0.32, 0.395);
                        const latch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.05), mat(0xfbbf24, 0.28, 0.8));
                        latch.position.set(0, 0.54, 0.405);
                        addAll(crate, lid, stencil, latch);
                        break;
                    }
                    case 'toolbox': {
                        const redMat = ProceduralMaterialLibrary.brushedMetal('#b91c1c', 0.34, 0.72);
                        const trimMat = ProceduralMaterialLibrary.brushedMetal('#cbd5e1', 0.25, 0.88);
                        const chest = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.86, 0.56), redMat);
                        chest.position.y = 0.53;
                        const topMat = ProceduralMaterialLibrary.diamondPlate('#0f172a', 2, 1);
                        const topTray = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.04, 0.58), topMat);
                        topTray.position.y = 0.97;
                        // Side push handle
                        const pushBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 10), trimMat);
                        pushBar.rotation.x = Math.PI / 2;
                        pushBar.position.set(0.54, 0.86, 0);
                        addAll(chest, topTray, pushBar);
                        // 5 individual drawers with chrome trim pulls
                        [0.20, 0.36, 0.52, 0.68, 0.84].forEach((dy) => {
                            const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.13, 0.025), redMat);
                            drawer.position.set(0, dy, 0.285);
                            const chromePull = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.022, 0.02), trimMat);
                            chromePull.position.set(0, dy + 0.03, 0.302);
                            addAll(drawer, chromePull);
                        });
                        const wheelMat = mat(0x0f172a, 0.85, 0.15);
                        [[-0.38, -0.20], [0.38, -0.20], [-0.38, 0.20], [0.38, 0.20]].forEach(([wx, wz]) => {
                            const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.045, 12), wheelMat);
                            caster.rotation.z = Math.PI / 2;
                            caster.position.set(wx, 0.055, wz);
                            addAll(caster);
                        });
                        break;
                    }
                    case 'fridge': {
                        const enamelMat = ProceduralMaterialLibrary.brushedMetal('#f1f5f9', 0.26, 0.35, 1, 2);
                        const chromeMat = mat(0x94a3b8, 0.22, 0.9);
                        const body = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.88, 0.82), enamelMat);
                        body.position.y = 0.98;
                        const grille = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.10, 0.80), mat(0x1e293b, 0.5, 0.6));
                        grille.position.y = 0.05;
                        const gasket = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.03, 0.84), mat(0x334155, 0.6, 0.3));
                        gasket.position.y = 1.32;
                        const handle1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 10), chromeMat);
                        handle1.position.set(-0.34, 1.56, 0.44);
                        const handle2 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.52, 10), chromeMat);
                        handle2.position.set(-0.34, 0.92, 0.44);
                        const badge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.015), mat(0x0ea5e9, 0.2, 0.7));
                        badge.position.set(0, 1.78, 0.415);
                        addAll(body, grille, gasket, handle1, handle2, badge);
                        break;
                    }
                    case 'medical_cabinet': {
                        const standMat = ProceduralMaterialLibrary.brushedMetal('#334155', 0.4, 0.75);
                        const boxMat = ProceduralMaterialLibrary.brushedMetal('#f8fafc', 0.32, 0.25);
                        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.58, 12), standMat);
                        stand.position.y = 0.29;
                        const footBase = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.36), standMat);
                        footBase.position.y = 0.02;
                        const box = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.68, 0.42), boxMat);
                        box.position.y = 0.90;
                        const redTrim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.44), mat(0xe11d48, 0.4, 0.2));
                        redTrim.position.y = 1.24;
                        const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.02), mat(0xe11d48, 0.35, 0.1));
                        crossH.position.set(0, 0.90, 0.215);
                        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.02), mat(0xe11d48, 0.35, 0.1));
                        crossV.position.set(0, 0.90, 0.215);
                        addAll(stand, footBase, box, redTrim, crossH, crossV);
                        break;
                    }
                    case 'counter': {
                        const cabMat = ProceduralMaterialLibrary.wood('#334155', '#1e293b', 3, 1);
                        const stoneMat = ProceduralMaterialLibrary.stoneCounter();
                        const kickplate = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.08, 0.74), mat(0x0f172a, 0.6, 0.4));
                        kickplate.position.y = 0.04;
                        const body = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.80, 0.80), cabMat);
                        body.position.y = 0.46;
                        const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.055, 0.90), stoneMat);
                        counterTop.position.y = 0.888;
                        const backsplash = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.14, 0.04), stoneMat);
                        backsplash.position.set(0, 0.98, -0.43);
                        // Recessed sink basin & gooseneck faucet
                        const sinkRim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 0.44), mat(0x94a3b8, 0.25, 0.88));
                        sinkRim.position.set(-0.55, 0.92, 0.02);
                        const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.025, 0.36), mat(0x1e293b, 0.3, 0.8));
                        sinkBasin.position.set(-0.55, 0.922, 0.02);
                        const faucet = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 8, 14, Math.PI), mat(0xe2e8f0, 0.2, 0.92));
                        faucet.rotation.y = Math.PI / 2;
                        faucet.position.set(-0.55, 1.02, -0.16);
                        addAll(kickplate, body, counterTop, backsplash, sinkRim, sinkBasin, faucet);

                        // 4 cabinet doors with chrome pulls
                        [-0.78, -0.26, 0.26, 0.78].forEach((dx) => {
                            const door = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.025), ProceduralMaterialLibrary.brushedMetal('#475569', 0.45, 0.4));
                            door.position.set(dx, 0.46, 0.405);
                            const pull = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.025), mat(0xe2e8f0, 0.25, 0.85));
                            pull.position.set(dx + (dx < 0 ? 0.17 : -0.17), 0.56, 0.425);
                            addAll(door, pull);
                        });
                        break;
                    }
                    case 'bed': {
                        const frameMat = ProceduralMaterialLibrary.brushedMetal('#1e293b', 0.42, 0.75);
                        const mattressMat = ProceduralMaterialLibrary.fabricMattress();
                        const blanketMat = ProceduralMaterialLibrary.burlap('#334155');
                        // Corner posts & side rails
                        [[-0.54, -1.03], [0.54, -1.03], [-0.54, 1.03], [0.54, 1.03]].forEach(([px, pz], idx) => {
                            const h = idx < 2 ? 0.92 : 0.62;
                            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, h, 10), frameMat);
                            post.position.set(px, h * 0.5, pz);
                            addAll(post);
                        });
                        [0.52, 0.76].forEach((hy) => {
                            const hBar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.04, 0.04), frameMat);
                            hBar.position.set(0, hy, -1.03);
                            addAll(hBar);
                        });
                        const fBar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.04, 0.04), frameMat);
                        fBar.position.set(0, 0.52, 1.03);
                        const deck = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.10, 2.08), frameMat);
                        deck.position.y = 0.28;
                        const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.19, 1.98), mattressMat);
                        mattress.position.set(0, 0.425, 0.0);
                        const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.07, 0.04, 1.15), blanketMat);
                        blanket.position.set(0, 0.525, 0.42);
                        const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.11, 0.36), mat(0xf8fafc, 0.88, 0.02));
                        pillow.position.set(0, 0.56, -0.72);
                        addAll(fBar, deck, mattress, blanket, pillow);
                        break;
                    }

                    // === FUNCTIONAL ASSETS ===
                    case 'water_dispenser': {
                        const bodyMat = ProceduralMaterialLibrary.brushedMetal('#f1f5f9', 0.30, 0.30);
                        const base = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.92, 0.44), bodyMat);
                        base.position.y = 0.46;
                        const dripTray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.14), mat(0x0f172a, 0.4, 0.6));
                        dripTray.position.set(0, 0.64, 0.22);
                        const recess = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), mat(0x1e293b, 0.4, 0.4));
                        recess.position.set(0, 0.76, 0.18);
                        // Hot & Cold dispenser taps
                        const coldTap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.04), mat(0x0284c7, 0.3, 0.4));
                        coldTap.position.set(-0.06, 0.82, 0.21);
                        const hotTap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.04), mat(0xe11d48, 0.3, 0.4));
                        hotTap.position.set(0.06, 0.82, 0.21);

                        const jugMat = new THREE.MeshStandardMaterial({
                            color: 0x38bdf8,
                            roughness: 0.12,
                            metalness: 0.1,
                            transparent: true,
                            opacity: 0.78
                        });
                        const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.46, 18), jugMat);
                        jug.position.y = 1.15;
                        // Ribbed rings on water jug
                        [1.04, 1.15, 1.26].forEach((ry) => {
                            const rib = new THREE.Mesh(new THREE.TorusGeometry(0.178, 0.01, 8, 18), jugMat);
                            rib.rotation.x = Math.PI / 2;
                            rib.position.y = ry;
                            addAll(rib);
                        });
                        item.stateRefs.jugMesh = jug;
                        addAll(base, dripTray, recess, coldTap, hotTap, jug);
                        break;
                    }
                    case 'generator': {
                        const tankMat = ProceduralMaterialLibrary.brushedMetal('#d97706', 0.42, 0.58);
                        const frameMat = ProceduralMaterialLibrary.brushedMetal('#1e293b', 0.38, 0.82);
                        const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.48, 0.52), mat(0x334155, 0.45, 0.75));
                        engineBlock.position.y = 0.34;
                        const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.56), tankMat);
                        fuelTank.position.y = 0.66;
                        const fuelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), mat(0x0f172a, 0.4, 0.8));
                        fuelCap.position.set(0.24, 0.76, 0);
                        // Tubular roll-cage bars
                        [[-0.54, -0.33], [0.54, -0.33], [-0.54, 0.33], [0.54, 0.33]].forEach(([cx, cz]) => {
                            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.76, 8), frameMat);
                            post.position.set(cx, 0.42, cz);
                            addAll(post);
                        });
                        [0.06, 0.80].forEach((ry) => {
                            const railF = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.12, 8), frameMat);
                            railF.rotation.z = Math.PI / 2;
                            railF.position.set(0, ry, 0.33);
                            const railB = railF.clone();
                            railB.position.z = -0.33;
                            addAll(railF, railB);
                        });
                        // Control faceplate + status LED
                        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.04), mat(0x0f172a, 0.35, 0.7));
                        panel.position.set(-0.30, 0.42, 0.28);
                        const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.30, 12), mat(0x475569, 0.35, 0.88));
                        exhaust.position.set(0.38, 0.84, -0.14);
                        const ledMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
                        const led = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), ledMat);
                        led.position.set(-0.36, 0.50, 0.31);
                        item.stateRefs.ledMat = ledMat;
                        addAll(engineBlock, fuelTank, fuelCap, panel, exhaust, led);
                        break;
                    }
                    case 'work_lamp': {
                        const steelMat = ProceduralMaterialLibrary.brushedMetal('#1e293b', 0.38, 0.82);
                        const headMat = ProceduralMaterialLibrary.brushedMetal('#eab308', 0.38, 0.55);
                        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.038, 1.48, 12), steelMat);
                        pole.position.y = 0.76;
                        // 3 angled tripod legs
                        [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((ang) => {
                            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.54, 8), steelMat);
                            leg.position.set(Math.sin(ang) * 0.18, 0.22, Math.cos(ang) * 0.18);
                            leg.rotation.z = -Math.sin(ang) * 0.65;
                            leg.rotation.x = Math.cos(ang) * 0.65;
                            addAll(leg);
                        });
                        const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.045), headMat);
                        crossbar.position.y = 1.42;
                        const housing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.25, 0.18), headMat);
                        housing.position.y = 1.56;
                        const grille = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.21, 0.02), steelMat);
                        grille.position.set(0, 1.56, 0.095);
                        const lensMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
                        const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.17), lensMat);
                        lens.position.set(0, 1.56, 0.088);
                        const spot = new THREE.SpotLight(0xfef9c3, 2.8, 22, THREE.MathUtils.degToRad(48), 0.5, 1.2);
                        spot.position.set(0, 1.56, 0.12);
                        const target = new THREE.Object3D();
                        target.position.set(0, 0.4, 6);
                        root.add(spot, target);
                        spot.target = target;
                        item.stateRefs.spotLight = spot;
                        item.stateRefs.lensMat = lensMat;
                        addAll(pole, crossbar, housing, grille, lens);
                        break;
                    }
                    case 'med_station': {
                        const pillarMat = ProceduralMaterialLibrary.brushedMetal('#334155', 0.42, 0.68);
                        const shellMat = ProceduralMaterialLibrary.brushedMetal('#f8fafc', 0.28, 0.30);
                        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.25, 0.24), pillarMat);
                        pillar.position.y = 0.625;
                        const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.42), pillarMat);
                        basePlate.position.y = 0.02;
                        const unit = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.60, 0.36), shellMat);
                        unit.position.set(0, 1.02, 0.06);
                        const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.02), mat(0xe11d48, 0.35, 0.1));
                        crossH.position.set(0, 0.86, 0.245);
                        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.16, 0.02), mat(0xe11d48, 0.35, 0.1));
                        crossV.position.set(0, 0.86, 0.245);
                        const screenMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
                        const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.18), screenMat);
                        screen.position.set(0, 1.14, 0.242);
                        item.stateRefs.screenMat = screenMat;
                        addAll(pillar, basePlate, unit, crossH, crossV, screen);
                        break;
                    }
                    case 'radio_console': {
                        const deskMat = ProceduralMaterialLibrary.brushedMetal('#1e293b', 0.46, 0.66);
                        const rigMat = ProceduralMaterialLibrary.serverBlade();
                        const desk = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.78, 0.76), deskMat);
                        desk.position.y = 0.39;
                        const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.04, 0.80), ProceduralMaterialLibrary.diamondPlate('#334155', 2, 1));
                        deskTop.position.y = 0.79;
                        const rig = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.46, 0.48), rigMat);
                        rig.position.set(0, 1.04, -0.06);
                        const display = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
                        display.position.set(-0.20, 1.06, 0.185);
                        const handset = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), mat(0x0f172a, 0.4, 0.5));
                        handset.position.set(0.34, 1.02, 0.20);
                        const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.022, 0.85, 8), mat(0x94a3b8, 0.28, 0.88));
                        antenna.position.set(0.40, 1.62, -0.14);
                        const tipLed = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
                        tipLed.position.set(0.40, 2.05, -0.14);
                        addAll(desk, deskTop, rig, display, handset, antenna, tipLed);
                        break;
                    }

                    // === DECORATIVE ASSETS ===
                    case 'barrel_fuel':
                    case 'barrel_hazard': {
                        const drumMat = type === 'barrel_fuel'
                            ? ProceduralMaterialLibrary.brushedMetal('#b91c1c', 0.44, 0.58)
                            : ProceduralMaterialLibrary.brushedMetal('#eab308', 0.44, 0.52);
                        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.90, 22), drumMat);
                        drum.position.y = 0.45;
                        const ribMat = mat(0x1e293b, 0.38, 0.78);
                        [0.02, 0.28, 0.62, 0.88].forEach((ry) => {
                            const rib = new THREE.Mesh(new THREE.TorusGeometry(0.304, 0.015, 8, 22), ribMat);
                            rib.rotation.x = Math.PI / 2;
                            rib.position.y = ry;
                            addAll(rib);
                        });
                        // Top filler bung cap
                        const bung = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10), mat(0x94a3b8, 0.25, 0.9));
                        bung.position.set(0.14, 0.91, 0);
                        if (type === 'barrel_hazard') {
                            const band = new THREE.Mesh(new THREE.CylinderGeometry(0.303, 0.303, 0.14, 22, 1, true), ProceduralMaterialLibrary.hazardStripe(4, 1));
                            band.position.y = 0.45;
                            addAll(band);
                        }
                        addAll(drum, bung);
                        break;
                    }
                    case 'pallet_stack': {
                        const woodMat = ProceduralMaterialLibrary.wood('#a16207', '#713f12', 2, 2);
                        for (let layer = 0; layer < 3; layer++) {
                            const baseY = layer * 0.15;
                            // 3 stringer blocks per pallet
                            [-0.50, 0, 0.50].forEach((sx) => {
                                const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.09, 1.02), woodMat);
                                stringer.position.set(sx, baseY + 0.045, 0);
                                addAll(stringer);
                            });
                            // 5 top deck slats
                            [-0.42, -0.21, 0, 0.21, 0.42].forEach((dz) => {
                                const slat = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.028, 0.14), woodMat);
                                slat.position.set(0, baseY + 0.105, dz);
                                addAll(slat);
                            });
                        }
                        break;
                    }
                    case 'traffic_cone': {
                        const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.36), mat(0x0f172a, 0.85, 0.1));
                        base.position.y = 0.02;
                        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.64, 18), mat(0xf97316, 0.42, 0.1));
                        cone.position.y = 0.34;
                        const stripe1 = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, 0.11, 18), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
                        stripe1.position.y = 0.44;
                        const stripe2 = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.118, 0.08, 18), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
                        stripe2.position.y = 0.27;
                        addAll(base, cone, stripe1, stripe2);
                        break;
                    }
                    case 'sandbag_wall': {
                        const bagMat = ProceduralMaterialLibrary.burlap('#854d0e');
                        for (let row = 0; row < 3; row++) {
                            for (let col = -1; col <= 1; col++) {
                                const bag = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.24, 0.48), bagMat);
                                bag.position.set(col * 0.68 + (row % 2) * 0.12, 0.12 + row * 0.24, 0);
                                addAll(bag);
                            }
                        }
                        break;
                    }
                    case 'office_chair': {
                        const chromeMat = mat(0x94a3b8, 0.25, 0.88);
                        const leatherMat = ProceduralMaterialLibrary.fabricMattress();
                        leatherMat.color.setHex(0x1e293b);
                        // 5-star caster base
                        for (let i = 0; i < 5; i++) {
                            const ang = (i * Math.PI * 2) / 5;
                            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.28), chromeMat);
                            leg.rotation.y = ang;
                            leg.position.set(Math.sin(ang) * 0.14, 0.045, Math.cos(ang) * 0.14);
                            const wheel = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), mat(0x0f172a, 0.8, 0.2));
                            wheel.position.set(Math.sin(ang) * 0.26, 0.025, Math.cos(ang) * 0.26);
                            addAll(leg, wheel);
                        }
                        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.40, 10), chromeMat);
                        stem.position.y = 0.25;
                        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.46), leatherMat);
                        seat.position.y = 0.47;
                        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.04), chromeMat);
                        spine.position.set(0, 0.60, -0.22);
                        const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.07), leatherMat);
                        back.position.set(0, 0.76, -0.20);
                        // Armrests
                        [-0.26, 0.26].forEach((ax) => {
                            const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.20, 0.03), chromeMat);
                            armPost.position.set(ax, 0.56, 0);
                            const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.025, 0.26), mat(0x0f172a, 0.7, 0.2));
                            armPad.position.set(ax, 0.66, 0.02);
                            addAll(armPost, armPad);
                        });
                        addAll(stem, seat, spine, back);
                        break;
                    }
                    case 'potted_plant': {
                        const planter = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 0.54), ProceduralMaterialLibrary.stoneCounter());
                        planter.position.y = 0.23;
                        const soil = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.48), mat(0x3f2e21, 0.95, 0.0));
                        soil.position.y = 0.45;
                        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.42, 8), mat(0x78350f, 0.85, 0.02));
                        trunk.position.y = 0.62;
                        const foliageMat1 = mat(0x15803d, 0.82, 0.02);
                        const foliageMat2 = mat(0x16a34a, 0.78, 0.02);
                        const bush1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 1), foliageMat1);
                        bush1.position.set(0, 0.78, 0);
                        const bush2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 1), foliageMat2);
                        bush2.position.set(0.13, 0.92, 0.06);
                        const bush3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 1), foliageMat1);
                        bush3.position.set(-0.12, 0.88, -0.06);
                        addAll(planter, soil, trunk, bush1, bush2, bush3);
                        break;
                    }
                    case 'server_rack': {
                        const frameMat = ProceduralMaterialLibrary.brushedMetal('#0f172a', 0.36, 0.84);
                        const bladeMat = ProceduralMaterialLibrary.serverBlade();
                        const rack = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.02, 0.85), frameMat);
                        rack.position.y = 1.01;
                        const topExhaust = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.06, 0.68), ProceduralMaterialLibrary.diamondPlate('#1e293b', 2, 2));
                        topExhaust.position.y = 2.04;
                        addAll(rack, topExhaust);
                        [0.36, 0.72, 1.08, 1.44, 1.78].forEach((ly) => {
                            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.035), bladeMat);
                            blade.position.set(0, ly, 0.43);
                            addAll(blade);
                        });
                        break;
                    }
                    case 'floodlight_mast': {
                        const mastMat = ProceduralMaterialLibrary.brushedMetal('#334155', 0.40, 0.82);
                        const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.46), ProceduralMaterialLibrary.hazardStripe(2, 1));
                        basePlinth.position.y = 0.08;
                        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 3.35, 12), mastMat);
                        mast.position.y = 1.75;
                        const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.08), mastMat);
                        yoke.position.y = 3.34;
                        const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.22), mat(0x1e293b, 0.35, 0.82));
                        head.position.y = 3.48;
                        const bulbMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
                        const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.20), bulbMat);
                        bulb.position.set(0, 3.48, 0.115);
                        const flood = new THREE.PointLight(0xfef3c7, 0, 26, 1.4);
                        flood.position.set(0, 3.25, 0.6);
                        item.stateRefs.floodLight = flood;
                        item.stateRefs.bulbMat = bulbMat;
                        addAll(basePlinth, mast, yoke, head, bulb, flood);
                        break;
                    }
                }
            }
        }

        /* ----------------------------------------------------------------------------
         * [08C] FURNITURE & INTERACTIVE ASSET CONTROLLER (FurnitureSystem)
         * ---------------------------------------------------------------------------- */
        class FurnitureSystem {
            constructor(scene, assetRegistry = null) {
                this.scene = scene;
                this.assetRegistry = assetRegistry;
                this.furnitureList = [];
                this.interactColliders = [];
                this.aabbColliders = [];
                this.generatorPowered = false;
                this._nextId = 1;
            }

            spawnFurniture({ type, x, y = 0.08, z, rotationY = 0, zoneId = null, zoneType = 'testing_grounds', customName = null }) {
                const spec = FURNITURE_CATALOG[type];
                if (!spec) return null;

                const root = new THREE.Group();
                const visualRoot = new THREE.Group();
                root.add(visualRoot);
                root.position.set(x, y, z);
                root.rotation.y = rotationY;
                this.scene.add(root);

                const item = {
                    uid: this._nextId++,
                    type,
                    name: customName || spec.label || spec.name,
                    labelTag: spec.labelTag || spec.interactionType.toUpperCase(),
                    interactionType: spec.interactionType || (spec.isContainer ? 'container' : 'decoration'),
                    spec,
                    isContainer: Boolean(spec.isContainer),
                    slotCount: spec.slotCount || 0,
                    slots: spec.isContainer ? new Array(spec.slotCount).fill(null) : [],
                    searchedOnce: false,
                    usesRemaining: spec.maxUses !== undefined ? spec.maxUses : null,
                    isPoweredOn: type === 'work_lamp',
                    stateRefs: {},
                    root,
                    visualRoot,
                    zoneId,
                    zoneType,
                    surfaceWorldAnchors: []
                };

                FurnitureMeshFactory.build(item);
                root.updateMatrixWorld(true);
                this._loadCustomModel(item);

                (spec.surfaceSlots || []).forEach((slotOffset) => {
                    const anchor = new THREE.Object3D();
                    anchor.position.set(slotOffset.x, slotOffset.y, slotOffset.z);
                    root.add(anchor);
                    anchor.updateMatrixWorld(true);
                    const wp = new THREE.Vector3();
                    anchor.getWorldPosition(wp);
                    item.surfaceWorldAnchors.push({
                        anchorObj: anchor,
                        worldPos: wp
                    });
                });

                const hitBox = new THREE.Mesh(
                    new THREE.BoxGeometry(spec.footprint.w + 0.08, spec.footprint.h + 0.08, spec.footprint.d + 0.08),
                    new THREE.MeshBasicMaterial({ visible: false })
                );
                hitBox.position.y = spec.footprint.h * 0.5;
                hitBox.userData.furnitureRef = item;
                root.add(hitBox);
                this.interactColliders.push(hitBox);

                const hw = spec.footprint.w * 0.5;
                const hd = spec.footprint.d * 0.5;
                const cos = Math.abs(Math.cos(rotationY));
                const sin = Math.abs(Math.sin(rotationY));
                const extX = hw * cos + hd * sin;
                const extZ = hw * sin + hd * cos;

                this.aabbColliders.push({
                    minX: x - extX,
                    maxX: x + extX,
                    minZ: z - extZ,
                    maxZ: z + extZ,
                    topY: y + spec.footprint.h
                });

                this.furnitureList.push(item);
                return item;
            }

            _loadCustomModel(item) {
                if (!this.assetRegistry) return;
                this.assetRegistry.loadModel('furniture', item.type).then((asset) => {
                    if (!asset || !this.furnitureList.includes(item)) return;
                    const lights = [];
                    item.visualRoot.traverse((object) => {
                        if (object.isLight) lights.push(object);
                    });
                    lights.forEach((light) => item.root.attach(light));
                    item.visualRoot.visible = false;
                    asset.scene.traverse((object) => {
                        if (object.isMesh) {
                            object.castShadow = true;
                            object.receiveShadow = true;
                        }
                    });
                    item.root.add(asset.scene);
                    item.customModelRoot = asset.scene;
                });
            }

            clearAll() {
                for (const item of this.furnitureList) {
                    if (item.root) this.scene.remove(item.root);
                }
                this.furnitureList = [];
                this.aabbColliders = [];
                this.interactColliders = [];
                this.generatorPowered = false;
            }

            clearContainerSlots(zoneId = null) {
                this.furnitureList.forEach((f) => {
                    if (zoneId && f.zoneId !== zoneId) return;
                    if (f.isContainer) {
                        f.slots.fill(null);
                        f.searchedOnce = false;
                    }
                    if (f.spec.maxUses !== undefined) {
                        f.usesRemaining = f.spec.maxUses;
                        if (f.type === 'water_dispenser' && f.stateRefs.jugMesh) {
                            f.stateRefs.jugMesh.scale.y = 1.0;
                            f.stateRefs.jugMesh.position.y = 1.15;
                        }
                        if (f.type === 'med_station' && f.stateRefs.screenMat) {
                            f.stateRefs.screenMat.color.setHex(0x34d399);
                        }
                    }
                });
            }

            activateFunctionalAsset(item, { vitals, audio, lootManager, playerPos, combat, itemRig, inventory, onStartExtraction }) {
                if (!item || item.interactionType !== 'functional') return null;

                if (item.type === 'water_dispenser') {
                    if (item.usesRemaining <= 0) {
                        audio.playClickSound(320);
                        return { message: `${item.name} is empty! Use World Reset to refill stations.`, color: '#94a3b8' };
                    }
                    item.usesRemaining -= 1;
                    vitals.applyConsumable({ thirst: 35, stamina: 8 });
                    audio.playWaterDispense();
                    if (item.stateRefs.jugMesh) {
                        const ratio = Math.max(0.15, item.usesRemaining / item.spec.maxUses);
                        item.stateRefs.jugMesh.scale.y = ratio;
                        item.stateRefs.jugMesh.position.y = 0.92 + (0.46 * ratio) * 0.5;
                    }
                    return {
                        message: `Drank Purified Water (+35 Thirst · ${item.usesRemaining}/${item.spec.maxUses} left)`,
                        color: '#38bdf8'
                    };
                }

                if (item.type === 'generator') {
                    this.generatorPowered = !this.generatorPowered;
                    item.isPoweredOn = this.generatorPowered;
                    audio.playGeneratorToggle(this.generatorPowered);
                    if (item.stateRefs.ledMat) {
                        item.stateRefs.ledMat.color.setHex(this.generatorPowered ? 0x34d399 : 0xf43f5e);
                    }
                    this.furnitureList.forEach((f) => {
                        if (f.type === 'floodlight_mast' && f.stateRefs.floodLight) {
                            f.stateRefs.floodLight.intensity = this.generatorPowered ? 3.2 : 0;
                            if (f.stateRefs.bulbMat) {
                                f.stateRefs.bulbMat.color.setHex(this.generatorPowered ? 0xfef08a : 0x334155);
                            }
                        }
                    });
                    return {
                        message: `Diesel Generator ${this.generatorPowered ? 'ONLINE — Compound Floodlights Powered' : 'SHUT DOWN'}`,
                        color: this.generatorPowered ? '#34d399' : '#fbbf24'
                    };
                }

                if (item.type === 'work_lamp') {
                    item.isPoweredOn = !item.isPoweredOn;
                    audio.playSwitchClick(item.isPoweredOn);
                    if (item.stateRefs.spotLight) {
                        item.stateRefs.spotLight.intensity = item.isPoweredOn ? 2.8 : 0;
                    }
                    if (item.stateRefs.lensMat) {
                        item.stateRefs.lensMat.color.setHex(item.isPoweredOn ? 0xfef08a : 0x475569);
                    }
                    return {
                        message: `Tripod Work Lamp ${item.isPoweredOn ? 'ON' : 'OFF'}`,
                        color: '#fbbf24'
                    };
                }

                if (item.type === 'med_station') {
                    if (item.usesRemaining <= 0) {
                        audio.playClickSound(320);
                        return { message: `${item.name} depleted (0/3 charges)`, color: '#94a3b8' };
                    }
                    item.usesRemaining -= 1;
                    const healAmount = this.generatorPowered ? 40 : 20;
                    vitals.applyConsumable({ health: healAmount, stamina: 15 });
                    audio.playConsumeSound('medical');
                    if (item.usesRemaining <= 0 && item.stateRefs.screenMat) {
                        item.stateRefs.screenMat.color.setHex(0xf43f5e);
                    }
                    return {
                        message: `Triage Aid Applied (+${healAmount} Health${this.generatorPowered ? ' · Powered Boost' : ' · Battery'} · ${item.usesRemaining}/${item.spec.maxUses} left)`,
                        color: '#fb7185'
                    };
                }

                if (item.type === 'workbench') {
                    if (itemRig) itemRig.rechargeFlashlight(100);
                    const res = combat ? combat.suppressActiveWeapon() : null;
                    audio.playClickSound(780);
                    if (res && !res.already) {
                        return {
                            message: `Workbench: Fitted Field Suppressor on ${res.name} + Flashlight Recharged (100%)`,
                            color: '#34d399'
                        };
                    }
                    return {
                        message: `Workbench: Flashlight Recharged (100%)${res ? ` · ${res.name} already suppressed` : ' · Hold a firearm to suppress'}`,
                        color: '#38bdf8'
                    };
                }

                if (item.type === 'radio_console') {
                    const count = lootManager.pulseScanNearbyPickups(playerPos, 45);
                    audio.playScannerBeep();
                    if (this.generatorPowered && !item._supplyDropCalled) {
                        item._supplyDropCalled = true;
                        const drops = [['trauma_kit', 1], ['rifle_ammo', 2], ['pistol_ammo', 2]];
                        drops.forEach(([dropId, qty], idx) => {
                            lootManager.spawnWorldItem({
                                itemId: dropId,
                                quantity: qty,
                                x: playerPos.x + (idx - 1) * 1.1,
                                y: 0.25,
                                z: playerPos.z - 1.4,
                                containerLabel: 'AIRDROP'
                            });
                        });
                        if (onStartExtraction) onStartExtraction();
                        return {
                            message: `Extraction Beacon Activated! Supply Drop delivered + 45s Holdout Started`,
                            color: '#fbbf24'
                        };
                    }
                    return {
                        message: `Comms Transceiver Pulse: ${count} loot nodes highlighted (Power Generator to call Extraction)`,
                        color: '#38bdf8'
                    };
                }

                return null;
            }

            addItemToContainer(furniture, itemId, quantity = 1) {
                if (!furniture || !furniture.isContainer || quantity <= 0) return quantity;
                const def = ITEM_DB[itemId];
                if (!def) return quantity;

                let remaining = quantity;
                for (let i = 0; i < furniture.slots.length && remaining > 0; i++) {
                    const s = furniture.slots[i];
                    if (s && s.itemId === itemId && s.quantity < def.maxStack) {
                        const add = Math.min(def.maxStack - s.quantity, remaining);
                        s.quantity += add;
                        remaining -= add;
                    }
                }
                for (let i = 0; i < furniture.slots.length && remaining > 0; i++) {
                    if (!furniture.slots[i]) {
                        const add = Math.min(def.maxStack, remaining);
                        furniture.slots[i] = { itemId, quantity: add };
                        remaining -= add;
                    }
                }
                return remaining;
            }

            removeItemFromContainer(furniture, slotIdx, quantity = 1) {
                if (!furniture || !furniture.isContainer) return 0;
                const slot = furniture.slots[slotIdx];
                if (!slot || quantity <= 0) return 0;

                const removed = Math.min(slot.quantity, quantity);
                slot.quantity -= removed;
                if (slot.quantity <= 0) {
                    furniture.slots[slotIdx] = null;
                }
                return removed;
            }

            moveContainerSlot(furniture, fromIdx, toIdx) {
                if (!furniture || !furniture.isContainer) return;
                if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= furniture.slots.length || toIdx >= furniture.slots.length) return;
                const src = furniture.slots[fromIdx];
                const dst = furniture.slots[toIdx];
                if (!src) return;

                if (dst && dst.itemId === src.itemId) {
                    const def = ITEM_DB[src.itemId];
                    const space = def.maxStack - dst.quantity;
                    if (space > 0) {
                        const add = Math.min(space, src.quantity);
                        dst.quantity += add;
                        src.quantity -= add;
                        if (src.quantity <= 0) furniture.slots[fromIdx] = null;
                        return;
                    }
                }
                furniture.slots[toIdx] = src;
                furniture.slots[fromIdx] = dst;
            }

            resolvePlayerCollision(playerPos, radius) {
                for (let i = 0; i < this.aabbColliders.length; i++) {
                    const box = this.aabbColliders[i];
                    if (playerPos.y >= box.topY - 0.1) continue;

                    const closestX = Math.max(box.minX, Math.min(playerPos.x, box.maxX));
                    const closestZ = Math.max(box.minZ, Math.min(playerPos.z, box.maxZ));
                    const dx = playerPos.x - closestX;
                    const dz = playerPos.z - closestZ;
                    const distSq = dx * dx + dz * dz;

                    if (distSq < radius * radius) {
                        const dist = Math.sqrt(distSq);
                        if (dist > 0.0001) {
                            const overlap = radius - dist;
                            playerPos.x += (dx / dist) * overlap;
                            playerPos.z += (dz / dist) * overlap;
                        } else {
                            playerPos.z += radius;
                        }
                    }
                }
            }
        }

        /* ============================================================================
         * SECTION 09: LOCATION-BASED LOOT & RAYCAST MANAGER (LocationLootManager)
         * Description: Manages LocationZones, populates container inventories and
         *              display surfaces using probabilistic scarcity & LOOT_RARITY_TIERS,
         *              builds procedural 3D item meshes, runs distance culling, and
         *              performs center-screen raycasting against items and all 30 assets.
         * Key Classes / Exports: LocationLootManager
         * Dependencies: THREE, Config, ITEM_DB, LOOT_RARITY_TIERS, LOCATION_LOOT_TABLES
         * ============================================================================ */

export { ProceduralMaterialLibrary, FurnitureMeshFactory, FurnitureSystem, FURNITURE_CATALOG };
