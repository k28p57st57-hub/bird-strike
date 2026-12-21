# BIRD STRIKE 4.3.9

Live game: https://bird-strike.rightwood1.chatgpt.site/

This visual-only update uses the published 4.3.8 build as its baseline.
It refreshes six airframes and 24 compatible parts. Mechanics, prices,
catalogue IDs, controls, camera, tracks, and saved data are unchanged.

## Build

Run `node tools/build-art439.mjs` from the repository root. Serve `dist/`.
The `dist/_workshop439/` tree is a generated browser-cache namespace.
The editable modules live directly in `dist/`.

See `art-439-test.mjs` for the model, compatibility, and race checks.
For the optional old/new module and anchor checks, set `BIRD_ART438_BASE`
to a checkout of the previously published 4.3.8 baseline.

To avoid spoilers, no model names, details, or preview images are listed here.
