# Handraw mobile gallery

Find a style, edit or copy its photo prompt, then paste it into an AI image editor with your own photo. The gallery uses 372 local reference images. It does not collect photos or generate images. Favorites stay in browser storage. Prompt edits last until reload.

Serve this folder with `python3 -m http.server 4173` and visit http://localhost:4173/. For installation on phones, serve over HTTPS. The offline cache stores the gallery and thumbnails requested after worker activation. Increment the version in worker.js when updating cached files.

This preview includes only the mobile gallery. The separate Studio workflow and reports are excluded.
