# BIRD STRIKE 4.3.10

Live game: https://bird-strike.rightwood1.chatgpt.site/

The latest published 4.3.9 build was used as the baseline. This release revisits the ability balance and feedback of the 30 existing airframes. It does not add any content or change model geometry, camera, controls, courses, ownership, or save identifiers.

## Build and test

Run `node tools/build-frame440.mjs` from the repository root and serve `dist/`.
The `dist/_frame440/` tree is generated so existing browser caches retain their old resources; edit the files directly under `dist/`, not the generated copies.
Run `node --test frame-ability-440-test.mjs frame-ability-fx-440-test.mjs` for ability and presentation fixtures.
The production settings opt in via `PRODUCTION_BALANCE440`. Legacy callers that need a version-matched baseline can use `PRODUCTION_BALANCE40`.

Individual tuning values and FX details are omitted here to preserve discovery in play.
