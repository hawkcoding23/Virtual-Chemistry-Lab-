# How to add an experiment

Experiments are data-driven. Add the chemical records first, add a reaction record that references them, then confirm the reaction resolves to an apparatus and visual configuration.

## 1. Add or find the chemicals

Add a record to the appropriate `backend/data/chemicals/*.json` category file, or to `backend/data/chemicals/additions.json` for a curated supplement. A chemical record needs a stable lowercase `id`, `name`, `formula`, `state` (`solid`, `liquid`, `aqueous`, or `gas`), and `category`. An optional hex `color` controls the sample appearance.

```json
{
  "id": "example_salt",
  "name": "Example Salt",
  "formula": "NaCl",
  "state": "solid",
  "category": "salt",
  "color": "#d8e4df"
}
```

Use formula notation understood by `src/data/simulation.js` when estimated masses matter. Include all reactant and product chemical IDs in the bundled chemical sources; unknown IDs cause the reaction record to be filtered out.

## 2. Add the reaction

Add the record to `backend/data/reactionCatalogue.json` (or the appropriate class-specific source). Each reactant and product can be a chemical ID string or an object with `chemicalId` and a balanced integer `coefficient`. Prefer objects so coefficients are explicit.

```json
{
  "id": "example_reaction",
  "classes": [10],
  "chapter": "Example chapter",
  "reactants": [{ "chemicalId": "example_metal", "coefficient": 1 }],
  "products": [{ "chemicalId": "example_salt", "coefficient": 1 }],
  "equation": "Example metal → Example salt",
  "reactionType": ["combination"],
  "conditions": { "heatRequired": false, "lightRequired": false, "catalyst": null },
  "observations": {
    "gas": null,
    "precipitate": null,
    "colorChange": null,
    "temperatureChange": null,
    "lightProduced": false
  },
  "gameEffect": { "bubbles": false, "precipitate": false, "heat": false, "glow": false },
  "source": { "curriculum": "NCERT", "class": 10, "chapter": 1 }
}
```

Replace the illustrative equation and fields with a scientifically reviewed, balanced equation and observed conditions. Put safety context in `hazardWarning`; simulations are educational and must not imply that a hazardous experiment is safe to perform.

## 3. Check presentation mapping

`src/components/simulation/simulationEngine.js` derives the station and default visual settings from the record's chemicals, observations, conditions, and `gameEffect`. Add a specific mapping there only when the default apparatus or visual behavior is unsuitable. `src/components/simulation/reactionVisuals.js` resolves colors, gas, precipitate, thermal, light, and sound cues. Keep effects restrained and consistent with the documented observations.

## 4. Review the change

Run `npm run build` to check that Vite can bundle the new records. Inspect the reaction table and run the recipe in the lab to verify the display equation, sample order, products, observations, warnings, and apparatus. Update the relevant class/chapter metadata and supporting study material when needed.
