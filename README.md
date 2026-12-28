# Phulkari memory

[![Tests](https://github.com/Ritish-Jain/memorygame/actions/workflows/test.yml/badge.svg)](https://github.com/Ritish-Jain/memorygame/actions/workflows/test.yml)

A memory game with tiles stitched like phulkari, the embroidery of Punjab. **[Play it](https://ritish-jain.github.io/memorygame/)**

![The Twins game, half finished](docs/twins.webp)

- **Today's deck** is the same for everyone and changes at midnight, so you can compare results with a friend.
- **Twins** gives every tile a partner in the same colours. Only the stitches tell them apart.
- Your best results stay on your device. No accounts, no tracking.
- It can be played with a keyboard or a screen reader. Arrow keys move between cards.

## How it works

Plain HTML, CSS and JavaScript. No packages and no build step.

| File | What it does |
|---|---|
| `game.js` | The rules: shuffling, matching, scoring. Knows nothing about the page. |
| `patterns.js` | Draws each tile from a short rule, such as "colour by distance from the middle". There are no image files. |
| `app.js` | Connects the rules to the page. |

The daily deck needs no server. The date is the seed of a small random number generator, so every browser deals the same cards.

A card's pattern is added to the page only when the card is turned, so a quick look at the page's code doesn't show where the pairs are.

## Run it

```sh
python3 -m http.server    # then open http://localhost:8000
npm test                  # Node 22 or newer
```

My first version, from 2021, is kept in [`v1`](v1).
