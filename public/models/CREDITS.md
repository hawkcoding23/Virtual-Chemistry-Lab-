# 3D model credits

No third-party model files are included in this folder yet. The app currently uses its built-in primitive fallbacks. The copied Draco and Basis Universal decoder files in `codecs/` are upstream Three.js support files; their upstream READMEs identify both decoder libraries as Apache-2.0. Three.js is MIT-licensed.

Before adding a downloaded or commissioned model, add a row with its asset ID, exact filename, author, source URL, licence name or SPDX identifier, and required attribution. Keep the licence text or a link to it with the project's distribution materials. Do not use an asset unless its licence permits this project's use.

| Asset ID | Filename | Author | Source URL | Licence / SPDX | Attribution required |
| --- | --- | --- | --- | --- | --- |
| _Add a row for each model you install._ | | | | | |

## Runtime decoder notices

- Google Draco glTF decoder: Apache-2.0. Upstream documentation: https://github.com/google/draco
- Basis Universal KTX2 transcoder: Apache-2.0. Upstream documentation: https://github.com/BinomialLLC/basis_universal
- Three.js loader and meshopt decoder integration: MIT. The project dependency is in `package.json`.
