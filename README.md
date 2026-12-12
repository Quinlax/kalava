# Kalava

Oʻzbekcha krossvordlar: a crossword game in Uzbek.

**Play / install:** https://quinlax.github.io/kalava/

- A new krossvord every day, with a streak.
- Endless generated krossvords in three sizes (9×9, 11×11, 13×13), built on the device from a bank of about 1,500 clued words.
- Twelve themed krossvords.
- Oʻ, Gʻ, Sh and Ch take one cell; both Uzbek Latin alphabets.
- Works offline after the first visit. Progress is saved on the device; Settings has a transfer code to move it.

## Install

- **Android:** open the link in Chrome, then menu → *Install app* (or *Add to Home screen*).
- **iPhone:** open the link in Safari, then Share → *Add to Home Screen*.

## What is in this repository

The site is served from the repository root: `index.html`, `manifest.webmanifest`, `sw.js`, `icons/`, `fonts/`.

`src/` holds the sources:

| Path | What |
|---|---|
| `src/app/template.html` | the game: markup, styles, engine, ikat renderer |
| `src/gen/gen.js` | the krossvord generator (also used by the tests under Node) |
| `src/gen/c1.txt … c4.txt`, `old_clues.json` | the clue bank, one `word = clue` per line |
| `src/gen/bank.py`, `tpl.py` | build the bank and the grid templates, with checks |
| `src/content/` | the twelve themed krossvords |
| `src/build/assemble.py` | template + data → single-page game |
| `src/build/pwa.py` | single page → installable app (manifest, service worker, local fonts) |
| `src/test/` | Playwright tests |

To change a clue, edit its line in `src/gen/c*.txt` (or the themed file in `src/content/`), rebuild, and replace the files in the root.

Fonts: Piazzolla and Onest, SIL Open Font License (see `fonts/`).
