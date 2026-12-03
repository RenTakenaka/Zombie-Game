# Generated assets

The Model Builder and Map Builder use this folder for project exports.

- `models/`: GLB models, grouped by game category
- `maps/`: exported map layout JSON files
- `projects/`: editable Model Builder project JSON files

Use **Choose Project Folder** in the workbench menu and select the project root.
Exports will then be written here directly. If direct file access is unavailable,
the editor downloads the file and you can move it into this folder manually.

GLB files must be registered in `../manifest.json` under the appropriate model
category before the game can load them. Map JSON files are saved here, but the
game does not yet load custom map layouts at runtime.
