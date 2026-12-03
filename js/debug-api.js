export function installDebugApi(game) {
    window.SurvivalGame = {
        engine: game,
        itemDB: game.lootManager.itemDB || {},
        lootTables: game.lootManager.lootTables || {},
        furnitureCatalog: game.furnitureSystem.catalog || {},
        registerZone: (cfg) => game.lootManager.registerZone(cfg),
        populateZone: (zoneId) => game.lootManager.populateZone(zoneId),
        spawnFurniture: (cfg) => game.furnitureSystem.spawnFurniture(cfg),
        spawnItem: (cfg) => game.lootManager.spawnWorldItem(cfg),
        giveItem: (itemId, qty = 1) => game.inventory.addItem(itemId, qty),
        combat: game.combat,
        environment: game.environment,
        setTimeOfDay: (time) => game.environment.setTimeOfDay(time),
        setTimeScale: (scale) => game.environment.setTimeScale(scale),
        setDayNightCycle: (enabled) => game.environment.setCycleEnabled(enabled),
        assets: game.assetRegistry
    };
}
