# Architecture

## Runtime

This is a Vite single-page React app. `src/main.jsx` mounts `src/Root.jsx`, which provides the app shell and cursor treatment; `src/App.jsx` owns the lab state, user interface, canvas setup, sample inventory, and reaction workflow. `src/components/LabScene.jsx` composes the Three.js room and interactive objects. React Three Fiber renders the 3D scene, while the UI panels are regular DOM elements layered over the canvas.

The exhibition app bundles chemistry records into the browser. It can show the lab and curated simulations without calling the optional `backend/` Express service. Firebase integration is configured separately in `src/data/firebaseClient.js` and is used for supported profile features.

## Chemistry data path

- `backend/data/chemicals/*.json` contains source chemical records, grouped by category. `backend/data/chemicals/additions.json` holds curated additions.
- `backend/data/reactionCatalogue.json`, `backend/data/reactions/class9_current_ncert.json`, and the reaction modules in `src/data/` supply reaction records.
- `src/data/ncertChemicals.js` imports those sources, filters out reactions with unknown chemical IDs, derives the in-app shelf categories, and exports `NCERT_REACTIONS` and `loadChemicals()`.
- `src/data/simulation.js` calculates approximate product and excess-reactant masses from sample masses and balanced coefficients.
- `src/components/simulation/simulationEngine.js` maps records to apparatus and visual configuration. `reactionVisuals.js`, `ExperimentRenderer.jsx`, and `ExperimentOverlay.jsx` render the observation sequence and feedback.

## Main UI and scene modules

- `src/ui/ReactionTable.jsx` selects samples or a catalogue recipe and starts the simulation.
- `src/components/Player.jsx` handles first-person movement and interaction input.
- `src/components/FirstPersonBody.jsx` renders the simplified first-person coat, hands, legs, and shoes.
- `src/components/QualityRenderer.jsx` and `src/3d/renderer.js` configure scene rendering quality.
- `src/utils/soundManager.js` manages synthesized and supplied audio, respecting the in-app sound settings.
- Study notes and quiz panels are loaded with `React.lazy` when opened.

## Build and hosting

`npm run build` produces the static site in `dist/`; `npm run preview` serves that build locally. The current repository has no Wrangler configuration or deploy script, so Cloudflare publishing is managed outside this checkout. Configure the Cloudflare Pages/Workers build to run `npm ci` and `npm run build`, with `dist` as the output directory, or add the project's chosen Wrangler workflow before deploying from this repository.
