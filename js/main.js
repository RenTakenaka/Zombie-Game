import * as THREE from 'three';
import { SurvivalEngine } from './engine.js';
import { ITEM_DB, LOCATION_LOOT_TABLES } from './data/items.js';
import { FURNITURE_CATALOG } from './systems/furniture.js';
import { installDebugApi } from './debug-api.js';

const game = new SurvivalEngine();
game.start();

installDebugApi(game);
window.SurvivalGame.itemDB = ITEM_DB;
window.SurvivalGame.lootTables = LOCATION_LOOT_TABLES;
window.SurvivalGame.furnitureCatalog = FURNITURE_CATALOG;
window.dispatchEvent(new Event('survivalengine:ready'));
