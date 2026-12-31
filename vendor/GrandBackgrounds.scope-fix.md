# Grand Backgrounds local preview scope guard

Source: the official unminified [v1.2.0 build](https://cdn.jsdelivr.net/gh/travisjmac/grand-backgrounds-js@v1.2.0/dist/GrandBackgrounds.js). This local review copy preserves its MIT banner and accompanies the exact release's LICENSE and THIRD_PARTY_NOTICES files.

The released renderer can encounter a missing scope/band/wave buffer while switching or interrupting audio-responsive shaders. `uniform1fv` then receives undefined, or accessing `scope.wave` throws. The player catches the configuration error and turns backgrounds off, making later layer actions appear broken.

Only three expressions in `drawPicture` are changed: band, peak and wave uniforms use the existing zero-filled `quietBands` buffer when their corresponding live buffer is absent. This retains a valid silent frame during the transition and leaves ordinary rendering, the catalog, simulation and API unchanged.

The main player, layout previews and linked receivers use this local build for review. CDN-only delivery can resume after this fix is reviewed and released upstream. No upstream working files were modified; that checkout contains other ongoing work. Fireworks retains its pinned CDN build and its existing WebGL preference/Canvas2D fallback.
