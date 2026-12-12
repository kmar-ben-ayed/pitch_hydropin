# HydroPin pitch deck

The HydroPin pitch for the TSYP 14 final: a live, 3D-animated deck in plain HTML, CSS and JavaScript. Nothing to install, and it runs offline.

**Live:** https://kmar-ben-ayed.github.io/pitch_hydropin/

It merges Israa's 3D dot-engine deck with the HydroPin pitch deck, built from the final script and the HydroPin brand kit.

## Before you present

1. **Open `index.html` in Chrome or Edge**, then press **F** for full screen. Keep the folder together: the deck needs `css/`, `js/`, `kit/`, `vendor/` and `media/`.
2. **Press P** to open the presenter view on your laptop screen: the line each speaker says on this click, the next line, and a timer. Put the deck on the projector.
3. **Set the brightness for the room**: press **]** for brighter dots and **[** to dim them. The setting is remembered on that laptop.
4. **Rehearse once on the venue laptop**, especially the slides with heavy animation.

## Keys

| Key | Does |
|---|---|
| → · Space · Page Down · click | Next |
| ← · Page Up | Back |
| P | Presenter view (script + timer) |
| F | Full screen |
| B or . | Black screen (press again to return) |
| [ · ] | Dimmer · brighter dots |
| A | Auto-play of the builds inside a slide: on · off |
| G, a number, Enter | Jump to that slide |
| Home · End | Cover · backup slides for Q&A |
| T | Restart the timer |
| ? | Shortcut help |

Presentation clickers work as they are: they send Page Up/Down or the arrow keys.

Inside a slide, each build plays by itself, timed to the animation and to the speaker's line. A click jumps ahead; a click on the last build goes to the next slide. Open `index.html?manual` to start with auto-play off.

## Prototype clip

Slide 25 plays `media/prototype.mp4` (10 seconds of the bench, rotated to landscape). If that file is missing, the deck falls back to a copy built into `js/clipdata.js`. The status cards follow `HP.APP_TIMELINE` in `js/deck.js`.

## Still to check

- The SWOT backup slide adds facts that are not yet sourced: agriculture's share of water (about 80%), drip subsidies (40 to 60%), the 2023 cuts and GDA debts to STEG.
- Naming INAT, INRGREF, INRAT, ENIT and GDA Laouina on the "three months" slide: confirm you may name them.

## Files

- `index.html`: the slides (text and layout)
- `css/deck.css`, `css/merge.css`: typography and layout
- `js/deck.js`: the order of the slides and what each click does
- `js/formations.js`, `js/engine.js`: the 3D dots
- `js/myfield.js`, `js/myplanet.js`, `js/myanim.js`, `js/botanical.js`: the background field, the globe, and the other animations
- `js/script.js`: the lines shown in the presenter view
- `BRAND.md`, `kit/`: the HydroPin brand kit

Older versions, kept for reference:

- `charte.html`: the graphic charter (palette, fonts, motion)
- `pitch.html`: the first 2D pitch deck
- `merged/`: redirects to the deck, for old links

## Team

Israa Soudani, Kmar Ben Ayed, Talel Laarif, Houda Jardak and Eya Fetni · TSYP 14.
