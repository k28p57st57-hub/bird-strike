# BIRD STRIKE 4.3.3

Play: https://bird-strike.rightwood1.chatgpt.site/

`dist/` contains the exact static game files used by the public build. To run locally: `python3 -m http.server 8000 --directory dist`. For edits to the runtime, change the source assets in `dist/`, then run `node tools/build-restore43.mjs` to refresh the release asset namespace. Hosting metadata and private backups are kept separate.
