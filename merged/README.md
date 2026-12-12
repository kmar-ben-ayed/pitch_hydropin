# HydroPin pitch deck (merged)

This is Israa's 3D deck (pitch-deck-dheben) merged with the HydroPin pitch deck:
her dot engine, 3D farm, plants and transitions, with the other deck's big text,
its 30% slide, "One message" text, 15 GDAs economics, SDG globe, "This time, his
phone…" slide and the botanical plant on "To the roots". "What exists" and the
separate 2030 slide are out; Detect, Locate and Pinpoint are three slides.
Sources and S/M marks are hidden on screen (`css/merge.css`) and stay in the
presenter notes.

A live, 3D-animated deck for the TSYP 14 final, built from pitch script v5 and the HydroPin brand kit. It runs offline from a double-click: no internet, no install.

## Before you present

1. **Open `index.html` in Chrome or Edge**, then press **F** for full screen. Keep the folder together: the deck needs `kit/`, `js/`, `css/`, `vendor/` and `media/`.
2. **Press P** to open the presenter view on your laptop screen. It shows the line each speaker says on this click, the next click's line, a timer, and whether you're on pace for each part of the 7:00. Drag it to the laptop screen and put the deck on the projector.
3. **Set the brightness for the room**: projectors wash out dark slides. Press **]** to make the dots brighter and **[** to dim them. The setting is remembered on that laptop.
4. **Rehearse once on the venue laptop.** The deck lowers its own resolution if the laptop struggles, but check the slides with heavy animation, such as "Dig here" and the network.

## Keys

| Key | Does |
|---|---|
| → · Space · Page Down · click | Next click |
| ← · Page Up · right-click | Back |
| P | Presenter view (script + timer) |
| F | Full screen |
| B or . | Black screen (press again to return) |
| [ · ] | Dimmer · brighter dots |
| G, a number, Enter | Jump to that slide |
| Home · End | Cover · backup slides for Q&A |
| T | Restart the timer |
| ? | Shortcut help |

Presentation clickers work as they are: they send Page Up/Down or the arrow keys.

## Add your media (optional, recommended)

- **`media/prototype.mp4`**: your 10-second bench clip. When it's there, slide 21 plays it instead of the animated bench schematic. Name it exactly `prototype.mp4`.
- **`media/app.png`**: a screenshot of Ahmad's app (about 400×800). It replaces the drawn app screen in the phone on slide 21.
- The app's status changes (healthy → watching → leak → healthy) follow `HP.APP_TIMELINE` in `js/deck.js`. If your clip's timing differs, change the seconds there.

## What to check before the final

These come from the "Facts to confirm" list in the script; the deck is built so each fix is one edit.

- **"One farmer in five buries his lines"** is unsourced, so it is not on any slide. The presenter note flags it.
- **1,179 DT vs 1,200 DT**: the slide shows the sourced 1,179 DT; the script says "1,200 dinars". Either works if you say "about".
- **Tagline**: the logo slide shows "Every drop, *pinned.*" (the brand line). The v5 script's last spoken words are "because every drop matters". Pick one.
- **Backup · Pricing** still has the two farm tiers as `[__ DT / season]`, shown in Dawn so they stand out. Fill them in `index.html` (search for `todo`).
- **Naming INAT, INRGREF, INRAT, ENIT and GDA Laouina** (slide 19): confirm you may name them.

## Files

- `index.html`: the slides (text and layout)
- `js/formations.js`: the 3D shapes the 24,000 dots take on each slide
- `js/deck.js`: which shape, camera and timing each click uses
- `js/script.js`: the script lines shown in the presenter view
- `css/deck.css`: typography and layout, using the brand kit's tokens
- `BRAND.md`, `kit/`: the HydroPin brand kit, unchanged

## Auto-play

Inside a slide, each build plays by itself, timed to the animation and to the speaker's line in the script. A click jumps ahead; a click on the last build goes to the next slide. Press **A** to switch auto-play off or on, or open `index.html?manual`.

## Team

Israa Soudani, Kmar Ben Ayed, Talel Laarif, Houda Jardak and Eya Fetni · TSYP 14.
