# Changelog

Notable project updates, newest first. Commit links point to the changes on
GitHub.

## 2026-12-03 — Zombie survival gameplay

[`533881a`](https://github.com/RenTakenaka/Zombie-Game/commit/533881a3e761ef792c213701fdaaa064fe589ed1)

- Added hostile zombie walkers, runners, and brutes with patrol, pursuit, attacks,
  damage reactions, and escalating waves.
- Gunfire attracts nearby zombies. Nighttime and extraction holdouts increase
  the threat.
- Added the main-game objective and extraction sequence: power the generator,
  activate the radio, then survive a 45-second holdout.
- Added damage feedback, game-over and respawn flow, and zombie audio.
- Added deployable sandbag barricades (`B`, using one Composite Test Plate).
- Added loading Map Builder JSON from the developer menu.
- Added firearm aiming with right-click and field suppressors fitted at a
  workbench.
- Fixed pickup cleanup required when loading a custom map.

## 2026-12-03 — Game source and Vercel setup

[`d36d8fe`](https://github.com/RenTakenaka/Zombie-Game/commit/d36d8fe363d2257c47c8a3b9682085f9469d1ec0)

- Added the modular game source and Survival Workbench navigation for the game,
  Model Builder, Map Builder, Combat Lab, and Asset Foundry.
- Added organized custom and generated asset folders, an asset manifest, and
  direct-save support for editor exports.
- Integrated eight melee and firearm weapons into the main game, including
  procedural first-person models, combat animations, ammunition, reloading,
  effects, damageable practice targets, and combat HUD feedback.
- Added static Vercel deployment configuration, response headers, and basic
  rendering optimizations.

## 2026-12-03 — Initial repository setup

[`46bc702`](https://github.com/RenTakenaka/Zombie-Game/commit/46bc702e6225a13307d34d53ce14ccdadb82fbb2)

- Added the initial README with local run instructions, project structure, and
  gameplay controls.
