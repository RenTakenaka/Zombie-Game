import * as THREE from 'three';
import { Config } from '../core/config.js';
class FlatWorld {
            constructor(scene) {
                this.scene = scene;
                this.sunLight = null;
                this.wallColliders = [];
                this._buildTerrain();
                this._buildTestingGroundsCompound();
            }

            _buildTerrain() {
                const canvas = document.createElement('canvas');
                canvas.width = 512;
                canvas.height = 512;
                const ctx = canvas.getContext('2d');

                ctx.fillStyle = '#1e293b';
                ctx.fillRect(0, 0, 512, 512);

                // Subtle surface grain
                for (let i = 0; i < 3200; i++) {
                    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.022)' : 'rgba(0,0,0,0.04)';
                    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
                }

                // 1m sub-grid
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
                ctx.lineWidth = 1;
                const step = 512 / 8;
                for (let i = 0; i <= 8; i++) {
                    const p = i * step;
                    ctx.beginPath();
                    ctx.moveTo(p, 0);
                    ctx.lineTo(p, 512);
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.moveTo(0, p);
                    ctx.lineTo(512, p);
                    ctx.stroke();
                }

                // 8m major grid border
                ctx.strokeStyle = 'rgba(52, 211, 153, 0.16)';
                ctx.lineWidth = 2;
                ctx.strokeRect(1, 1, 510, 510);

                const tex = new THREE.CanvasTexture(canvas);
                tex.wrapS = THREE.RepeatWrapping;
                tex.wrapT = THREE.RepeatWrapping;
                tex.repeat.set(Config.WORLD_SIZE / 8, Config.WORLD_SIZE / 8);
                tex.anisotropy = 8;

                const ground = new THREE.Mesh(
                    new THREE.PlaneGeometry(Config.WORLD_SIZE, Config.WORLD_SIZE),
                    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, metalness: 0.08 })
                );
                ground.rotation.x = -Math.PI / 2;
                ground.receiveShadow = true;
                this.scene.add(ground);

                // Distance reference rings around spawn
                [15, 35, 65].forEach((radius) => {
                    const ring = new THREE.Mesh(
                        new THREE.RingGeometry(radius - 0.08, radius + 0.08, 64),
                        new THREE.MeshBasicMaterial({ color: 0x334155, side: THREE.DoubleSide })
                    );
                    ring.rotation.x = -Math.PI / 2;
                    ring.position.y = 0.01;
                    this.scene.add(ring);
                });
            }

            _buildTestingGroundsCompound() {
                const cx = Config.TESTING_GROUNDS_CENTER.x;
                const cz = Config.TESTING_GROUNDS_CENTER.z;
                const size = Config.TESTING_GROUNDS_SIZE;

                // Concrete Slab Texture
                const padCanvas = document.createElement('canvas');
                padCanvas.width = 1024;
                padCanvas.height = 1024;
                const pCtx = padCanvas.getContext('2d');

                pCtx.fillStyle = '#263142';
                pCtx.fillRect(0, 0, 1024, 1024);

                // Caution yellow-black border
                pCtx.strokeStyle = '#f59e0b';
                pCtx.lineWidth = 20;
                pCtx.strokeRect(16, 16, 992, 992);

                // Bay quadrant dividers
                pCtx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
                pCtx.lineWidth = 4;
                pCtx.setLineDash([16, 12]);
                pCtx.beginPath();
                pCtx.moveTo(512, 40);
                pCtx.lineTo(512, 984);
                pCtx.moveTo(40, 512);
                pCtx.lineTo(984, 512);
                pCtx.stroke();
                pCtx.setLineDash([]);

                pCtx.fillStyle = 'rgba(245, 158, 11, 0.25)';
                pCtx.font = 'bold 40px "JetBrains Mono", monospace';
                pCtx.textAlign = 'center';
                pCtx.fillText('TESTING GROUNDS // 30-ASSET & FURNITURE LAB', 512, 520);

                const padTex = new THREE.CanvasTexture(padCanvas);
                padTex.anisotropy = 8;

                const slab = new THREE.Mesh(
                    new THREE.BoxGeometry(size, 0.16, size),
                    new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.82, metalness: 0.15 })
                );
                slab.position.set(cx, 0.0, cz);
                slab.receiveShadow = true;
                this.scene.add(slab);

                // 4 Corner Beacon Pylons
                const half = size * 0.5 - 0.6;
                const pylonMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 });
                const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
                [[-half, -half], [half, -half], [-half, half], [half, half]].forEach(([dx, dz]) => {
                    const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.4, 0.36), pylonMat);
                    post.position.set(cx + dx, 1.28, cz + dz);
                    post.castShadow = true;
                    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), beaconMat);
                    cap.position.set(cx + dx, 2.56, cz + dz);
                    this.scene.add(post, cap);
                });

                // Entrance Overhead Gantry Sign (South Entrance at cz + size/2)
                const entranceZ = cz + size * 0.5;
                const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.75 });
                [-3.4, 3.4].forEach((lx) => {
                    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.8, 0.24), legMat);
                    leg.position.set(cx + lx, 1.9, entranceZ);
                    leg.castShadow = true;
                    this.scene.add(leg);
                });

                const signCanvas = document.createElement('canvas');
                signCanvas.width = 1024;
                signCanvas.height = 220;
                const sCtx = signCanvas.getContext('2d');
                sCtx.fillStyle = '#0f172a';
                sCtx.fillRect(0, 0, 1024, 220);
                sCtx.strokeStyle = '#f59e0b';
                sCtx.lineWidth = 10;
                sCtx.strokeRect(8, 8, 1008, 204);

                sCtx.fillStyle = '#fbbf24';
                sCtx.font = 'bold 48px "JetBrains Mono", monospace';
                sCtx.textAlign = 'center';
                sCtx.fillText('TESTING GROUNDS // [testing_grounds]', 512, 95);

                sCtx.fillStyle = '#34d399';
                sCtx.font = 'bold 29px "JetBrains Mono", monospace';
                sCtx.fillText('CONTAINERS · FUNCTIONAL STATIONS · DECORATIONS', 512, 162);

                const signTex = new THREE.CanvasTexture(signCanvas);
                const signBoard = new THREE.Mesh(
                    new THREE.BoxGeometry(7.2, 1.45, 0.22),
                    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.5 })
                );
                signBoard.position.set(cx, 3.45, entranceZ);
                this.scene.add(signBoard);

                // Compound Perimeter Walls with 4 Gateways (N/S/E/W)
                const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85, metalness: 0.25 });
                const trimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6, metalness: 0.3 });
                const wallH = 3.2;
                const wallT = 0.5;
                const halfSpan = size * 0.5;
                const gateHalf = 3.2;
                const segLen = halfSpan - gateHalf;

                const addWall = (wx, wz, w, d) => {
                    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), wallMat);
                    mesh.position.set(wx, wallH * 0.5, wz);
                    mesh.castShadow = true;
                    mesh.receiveShadow = true;
                    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.14, d + 0.04), trimMat);
                    cap.position.set(wx, wallH + 0.07, wz);
                    this.scene.add(mesh, cap);
                    this.wallColliders.push({
                        minX: wx - w * 0.5,
                        maxX: wx + w * 0.5,
                        minZ: wz - d * 0.5,
                        maxZ: wz + d * 0.5,
                        topY: wallH
                    });
                };

                // North & South walls
                const offset = gateHalf + segLen * 0.5;
                addWall(cx - offset, cz - halfSpan, segLen, wallT);
                addWall(cx + offset, cz - halfSpan, segLen, wallT);
                addWall(cx - offset, cz + halfSpan, segLen, wallT);
                addWall(cx + offset, cz + halfSpan, segLen, wallT);
                // East & West walls
                addWall(cx - halfSpan, cz - offset, wallT, segLen);
                addWall(cx - halfSpan, cz + offset, wallT, segLen);
                addWall(cx + halfSpan, cz - offset, wallT, segLen);
                addWall(cx + halfSpan, cz + offset, wallT, segLen);
            }

            update(playerPos) {
                void playerPos;
            }
        }

        /* ============================================================================
         * SECTION 07: DISTANCE-BASED ITEM RENDER CULLING (DistanceCullingManager)
         * Description: Anti-lag optimization safeguard that evaluates squared distance
         *              from the player camera to every loose world item each frame,
         *              hiding meshes beyond the configurable cull radius and skipping
         *              idle animations and raycast passes on culled items.
         * Key Classes / Exports: DistanceCullingManager
         * Dependencies: None
         * ============================================================================ */

export { FlatWorld };
