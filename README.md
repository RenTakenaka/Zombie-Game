# Zombie Survival - Modular Source

## Run

Serve this folder with a local HTTP server because the project uses JavaScript modules:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080/`.

The Survival Workbench menu switches between the game, Model Builder, Map
Builder, Combat Lab, and Asset Foundry. Use **Choose Folder** and select the
project root to save supported editor exports directly under `assets/generated/`.
If browser folder access is unavailable, the editors download files for manual
placement.

## Structure

- `index.html` - page markup
- `css/styles.css` - custom styles
- `js/core/` - configuration, procedural/custom audio, and asset loading
- `js/data/` - items and loot tables
- `js/systems/` - gameplay subsystems
- `js/core/generated-file-store.js` - shared direct-save support for editor exports
- `js/engine.js` - Three.js bootstrap and main loop
- `js/main.js`, `js/workbench.js` - game startup and feature navigation
- `tools/asset-builder.html`, `tools/map-builder.html` - standalone editors embedded in the workbench
- `tools/combat-lab.html`, `tools/asset-foundry.html` - combat prototype and bulk asset generator
- `assets/models/`, `assets/textures/`, `assets/sounds/` - optional custom game assets organized by category
- `assets/generated/` - generated models, editable model projects, and saved map layouts
- `assets/manifest.json` - asset IDs, file paths, and texture-library records
- `assets/README.md` - supported formats, model transforms, and asset registration examples
- `archive/` - original monolithic HTML reference

## Controls

- Left-click / touch **USE**: use the selected item, swing melee weapons, or fire guns
- Hold left-click with automatic guns to sustain fire
- `R`: reload the selected firearm
- `F`: toggle the flashlight while it is selected
- `E`: interact with pickups, containers, and functional stations
- `Q`: drop the selected hotbar item
- `1` through `8`: select a hotbar item
- `F3`: open/close the developer menu

The starter hotbar contains a diagnostic scanner, flashlight, knife, pistol, and
pistol ammunition. The main game includes axe, knife, sword, pistol, assault
rifle, sniper rifle, shotgun, and machine gun; first-person procedural models;
alternating sword swings; firearm recoil and reload animations; hitscan spread;
pooled firing effects; ammo reserves; and damageable practice targets. Firearms
do not use aim-down-sights. The standalone Combat Lab remains available from the
workbench as a separate prototype.

Click **RESET FURNITURE LOOT** in the developer menu or inventory loot tab to
reset furniture loot and respawn Testing Grounds pickups. The developer menu can
spawn pickups, add items to the inventory, and switch the lighting between day,
night, and the automatic cycle. The menu's
**Texture Library** tab previews textures registered in `assets/manifest.json`.
Pressing `R` reloads the selected firearm; loot resets remain available from the
developer menu or inventory loot-table tab.

## Custom assets

Custom FBX, GLB/glTF models, image textures, and OGG/MP3/WAV sounds are optional.
Add files under the matching `assets/` category folder, then register their
stable item/furniture IDs or sound event names in `assets/manifest.json`.
Registered models replace their procedural equivalents; missing or failed
assets are reported and retain the procedural fallback. Custom audio replaces
matching sound events after the first user gesture. The `assets/README.md`
contains examples and the complete folder conventions. The asset registry is
also available through `window.SurvivalGame.assets`.

The Map Builder saves map layouts as JSON. Runtime loading for custom maps is
not yet implemented.

# Zombie-Game
