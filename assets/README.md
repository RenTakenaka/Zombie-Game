# Game assets

Custom FBX, GLB/glTF models, image textures, and OGG/MP3/WAV sounds can be added
under their matching folders and registered in `manifest.json`. Paths are
relative to the project root. Empty manifest categories and `.gitkeep` files
are intentional.

## Folders and formats

- `models/`: `player/`, `weapons/`, `furniture/`, `enemies/`, `loot/`, `props/`,
  and `environment/` accept `.fbx`, `.glb`, or `.gltf` models.
- `textures/`: matching category folders accept browser-supported image files.
- `sounds/`: matching category folders accept `.ogg`, `.mp3`, or `.wav` audio.

The Model Builder and Map Builder are available from the Survival Workbench
menu. Generated exports are saved under `generated/` when a project folder is
selected. Otherwise, browser downloads can be moved there manually. Melee
combat is disabled in the main game; the Combat Lab is a separate prototype.
The Asset Foundry can export GLB models and batch archives for generated assets.

## Generated files

- `generated/models/<category>/`: exported GLB models
- `generated/projects/`: editable Model Builder project JSON
- `generated/maps/`: Map Builder layout JSON

GLB model paths must still be registered under the appropriate category in
`manifest.json`. Map layout JSON is saved for future integration; the game does
not currently load custom maps at runtime.

## Registering assets

Model keys use an item's or furniture's stable ID/type. Entries can be a path
string or an object with an optional transform:

```json
"models": {
  "furniture": {
    "crate": {
      "path": "assets/models/furniture/crate.glb",
      "scale": 1,
      "position": [0, 0, 0],
      "rotationDegrees": [0, 0, 0]
    }
  }
}
```

FBX files load through Three.js's FBX loader; glTF/GLB files load through
GLTFLoader. Texture records in the manifest's `textures` array appear in the
Developer Menu's **Texture Library**. External base-color maps can be referenced
from a model's `texture` field. Custom sounds use sound event names grouped by
category in the manifest.
