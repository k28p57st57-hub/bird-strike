# BIRD STRIKE 4.3.4

Play: https://bird-strike.rightwood1.chatgpt.site/

This release refines gradual horizontal pad response without changing camera or combat rules.

`dist/` contains the exact static game files used by the public build. To run locally: `python3 -m http.server 8000 --directory dist`. After editing runtime assets in `dist/`, run `node tools/build-restore43.mjs` to refresh this release’s asset namespace. Hosting metadata and private backups are kept separate.
