# THE 11 – zone14global.it

Sito di THE 11 (ex 4-2-3-1 Football / Z14 GLOBAL) e APEX Motorsport, su GitHub Pages.

- Le notizie sono negli array `news` e `apexNews` in fondo a `index.html`: si aggiungono lì, in cima.
- `node build.mjs` crea il sito finito in `dist/`: una pagina per articolo (`/news/...` e `/it/news/...`), archivio e sitemap. Non modificare `dist/` a mano.
- A ogni push su `main` GitHub esegue la build e pubblica (`.github/workflows/sito.yml`).
