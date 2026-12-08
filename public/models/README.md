# Chemistry World model drop-in guide

Put each downloaded **binary glTF (`.glb`)** file directly in this folder with the exact filename in the table. The app reads `assets.json`, checks for the file, and keeps the current procedural model when the file is absent or fails to load. Add only assets whose licence allows use in this project, and record the source and licence in `CREDITS.md`.

| Asset ID | Download a model with these features | Save as |
| --- | --- | --- |
| `reagent_bottle_round` | Small round laboratory reagent bottle with a cap and broad label area | `reagent_bottle_round.glb` |
| `beaker` | 250–500 mL low-form glass beaker with spout and graduations | `beaker.glb` |
| `conical_flask` | 250 mL Erlenmeyer flask with narrow neck and pouring lip | `conical_flask.glb` |
| `test_tube` | Standard borosilicate test tube with rounded base | `test_tube.glb` |
| `burette_stand` | Metal retort stand with base, rod, boss head and clamp | `burette_stand.glb` |
| `bunsen_burner` | Tabletop Bunsen burner with barrel, air collar, base and gas inlet | `bunsen_burner.glb` |
| `lab_coat` | Open-front adult lab coat with collar, sleeves and pockets | `lab_coat.glb` |
| `gloves` | Pair of five-finger laboratory gloves | `gloves.glb` |
| `goggles` | Clear-lens wraparound laboratory safety goggles | `goggles.glb` |
| `stool` | Adjustable laboratory stool with seat, stem and stable feet | `stool.glb` |
| `bench` | Laboratory workbench with a durable top and storage below | `bench.glb` |
| `shelf` | Freestanding chemical storage shelving unit | `shelf.glb` |
| `teacher` | Rigged, clothed adult lab teacher. Include `Idle`, `Talk` and `Wave` animation clips in the same GLB; use a Mixamo-compatible humanoid skeleton and keep the character facing local +Z (or adjust `rotation` in `assets.json`). | `teacher.glb` |
| `player_arms` | First-person pair of forearms and hands, rigged if possible | `player_arms.glb` |

## Export checklist

- Export one object per GLB, with Y up and a sensible origin near the floor/base (the loader normalizes the bounding box to `targetHeight` metres and centers it on the floor).
- Keep transforms applied and remove hidden/helper objects. Use embedded textures; KTX2 textures and Draco or meshopt geometry are supported.
- The teacher needs one skinned mesh/skeleton and named idle, talk and wave clips. Clip matching ignores case and looks for the names listed in `assets.json`.
- After adding a file, reload the app. Edit its `rotation`, `pivotOffset`, `gripSocket`, or `pourLip` in `assets.json` if the model needs a placement correction. Socket and lip values are metres from the normalized floor-centered origin.
- Record every model's author, source URL, licence name/SPDX identifier, and any attribution text in `CREDITS.md` before sharing a build.

Only the teacher is connected to this drop-in pipeline in Step 1. The other IDs are ready for later scene integration; their current primitive versions remain active.
