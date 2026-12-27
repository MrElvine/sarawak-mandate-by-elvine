# Sarawak Mandate

A browser political strategy game set in the Sarawak State Legislative Assembly. You lead a party through weekly decisions, the Dewan, and election night.

## Play the modular project

Open `index.html` in a browser, or serve this folder and open the page. The game uses classic scripts and relative files, so it also opens directly from disk. The current look is the command-centre layout in `css/phase3.css`. Policy writing is now the decree desk in `js/08-decrees.js`.

```bash
python3 -m http.server 43129
```

## Rebuild the single file

```bash
npm install
npm run build
```

The standalone file is written to `dist/sarawak-mandate.html`.

## Checks

```bash
npm run check
npm run test:smoke
node tests/decrees.js
```

Saves stay in the browser under `sps_v20`.
