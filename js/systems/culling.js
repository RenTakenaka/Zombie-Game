import * as THREE from 'three';
class DistanceCullingManager {
            constructor(tuner) {
                this.tuner = tuner;
                this.visibleCount = 0;
                this.totalCount = 0;
                this.lastCullRadius = tuner.cullDistance;
            }

            evaluate(cameraPos, pickups) {
                const cullDist = this.tuner.cullDistance;
                const cullDistSq = cullDist * cullDist;
                this.lastCullRadius = cullDist;
                this.totalCount = pickups.length;

                let visible = 0;
                const visibleList = [];

                for (let i = 0; i < pickups.length; i++) {
                    const p = pickups[i];
                    const distSq = cameraPos.distanceToSquared(p.mesh.position);
                    const shouldRender = distSq <= cullDistSq;

                    if (p.mesh.visible !== shouldRender) {
                        p.mesh.visible = shouldRender;
                    }

                    if (shouldRender) {
                        visible++;
                        visibleList.push(p);
                    }
                }

                this.visibleCount = visible;
                return visibleList;
            }
        }

        /* ============================================================================
         * SECTION 08: ASSETS, FURNITURES & FUNCTIONAL PROPS SYSTEM
         * Description: Divided into three clear sub-modules for maximum readability:
         *              [08A] FURNITURE_CATALOG: 30 named & labeled archetypes split across:
         *                    - CONTAINER (12): drawer, filing_cabinet, chest, wardrobe, locker,
         *                      gun_safe, crate, toolbox, fridge, medical_cabinet, counter, bed
         *                    - FUNCTIONAL (5): water_dispenser, generator, work_lamp,
         *                      med_station, radio_console
         *                    - SURFACE (4): table, workbench, desk, shelf
         *                    - DECORATION (9): barrel_fuel, barrel_hazard, pallet_stack,
         *                      traffic_cone, sandbag_wall, office_chair, potted_plant,
         *                      server_rack, floodlight_mast
         *              [08B] FurnitureMeshFactory: Procedural 3D geometry builders for all
         *                    30 archetypes plus dynamic indicator lights (generator/lamp).
         *              [08C] FurnitureSystem: Spawns assets, attaches raycast labels to
         *                    ALL assets, manages Container Inventories, executes Functional
         *                    station actions, and resolves AABB player collisions.
         * Key Classes / Exports: FURNITURE_CATALOG, FurnitureMeshFactory, FurnitureSystem
         * Dependencies: THREE, Config, ITEM_DB
         * ============================================================================ */

        /* ----------------------------------------------------------------------------
         * [08A] ASSET & FURNITURE CATALOG (FURNITURE_CATALOG)
         * ---------------------------------------------------------------------------- */

export { DistanceCullingManager };
