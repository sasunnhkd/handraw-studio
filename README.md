# Handraw mobile gallery

Find a style, edit or copy its photo prompt, then paste it into an AI image editor with your own photo. The gallery uses 372 local reference images. It does not collect photos or generate images. Favorites stay in browser storage. Prompt edits last until reload.

Serve this folder with `python3 -m http.server 4173` and visit http://localhost:4173/. For installation on phones, serve over HTTPS. The offline cache stores the gallery and thumbnails requested after worker activation. Increment the version in worker.js when updating cached files.

## SVG report

Open [the study](https://sasunnhkd.github.io/handraw-studio/#report) to filter the 372 styles by static SVG and layered-video suitability. The ratings cover 247 Titanic illustrations. Another 125 styles had no study example. Select a style to inspect the assessment or open the same section in Explore or Saved.

The 2 December 2026 study identified 76 good SVG candidates, 86 needing simplification and 85 better kept as raster images. The separate 5 December assessment recommended 24 for video after layer preparation, 138 for simplification or redraw, and 85 for raster or hybrid workflows. All 76 downloadable traces need layer preparation. Ratings describe the examples and do not guarantee results on your photo.

Study notes & downloads contains the ZIP, CSV and Markdown report. Previews and downloads need a connection. Ratings and preparation notes are cached with the app. After an update, close all Handraw tabs and reopen the app online to activate the new worker.

Run `node tests/report.cjs` against the local preview with Playwright and Chrome installed. An optional first argument sets another base URL ending in a slash.
