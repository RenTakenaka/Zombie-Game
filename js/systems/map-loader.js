import { FURNITURE_CATALOG } from './furniture.js';

const MAP_FORMAT = 'zombie-survival-map';

export class MapLoader {
    constructor({ furnitureSystem, lootManager, zombieSystem, player, hud }) {
        this.furniture = furnitureSystem;
        this.lootManager = lootManager;
        this.zombies = zombieSystem;
        this.player = player;
        this.hud = hud;
    }

    loadFromJson(rawJson) {
        const data = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
        if (!data || data.format !== MAP_FORMAT || !Array.isArray(data.placements)) {
            throw new Error(`Invalid map file. Expected format "${MAP_FORMAT}" with a placements array.`);
        }

        // Clear existing furniture and pickups
        this.furniture.clearAll();
        this.lootManager.clearWorldPickups();

        const mapName = (data.map && data.map.name) || 'CUSTOM MAP';
        const mapId = (data.map && data.map.id) || 'zone_custom_map';
        const size = (data.map && Array.isArray(data.map.size) && data.map.size) || [48, 48];

        const zone = this.lootManager.registerZone({
            id: mapId,
            name: mapName.toUpperCase(),
            zoneType: 'testing_grounds',
            centerX: 0,
            centerZ: 0,
            width: Number(size[0]) || 48,
            depth: Number(size[1]) || 48
        });

        const enemySpawns = [];
        let spawnedFurniture = 0;

        for (const p of data.placements) {
            const pos = Array.isArray(p.position) ? p.position : [0, 0, 0];
            const rot = Array.isArray(p.rotationDegrees) ? p.rotationDegrees : [0, 0, 0];
            const rotY = ((Number(rot[1]) || 0) * Math.PI) / 180;

            if (p.category === 'enemies') {
                enemySpawns.push({ x: Number(pos[0]) || 0, z: Number(pos[2]) || 0 });
                continue;
            }

            const assetKey = p.assetId && FURNITURE_CATALOG[p.assetId] ? p.assetId : 'crate';
            this.furniture.spawnFurniture({
                type: assetKey,
                x: Number(pos[0]) || 0,
                z: Number(pos[2]) || 0,
                rotationY: rotY,
                zoneId: zone.id,
                zoneType: zone.zoneType
            });
            spawnedFurniture += 1;
        }

        this.lootManager.populateZone(zone.id);

        if (data.playerSpawn && Array.isArray(data.playerSpawn.position)) {
            const sp = data.playerSpawn.position;
            this.player.position.set(Number(sp[0]) || 0, Number(sp[1]) || 0, Number(sp[2]) || 0);
            this.player.velocity.set(0, 0, 0);
        }

        if (this.zombies) {
            if (enemySpawns.length > 0) {
                this.zombies.setSpawnPoints(enemySpawns);
            }
            this.zombies.reset();
        }

        if (this.hud) {
            this.hud.pushToast(`Loaded map "${mapName}" (${spawnedFurniture} props, ${enemySpawns.length || 'default'} enemy spawns)`, '#38bdf8');
        }
        return { mapName, spawnedFurniture, enemySpawns: enemySpawns.length };
    }
}
