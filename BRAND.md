# HydroPin — Brand & Design Context

> **For Claude / Claude Code.** Read this whole file before making any slide, deck, video, page or graphic for HydroPin. Every rule here is deliberate. When a rule and a request conflict, follow the request and say which rule you broke.
>
> **In Claude Code:** put this file at the project root as `CLAUDE.md` (or reference it from there) and keep the `kit/` folder next to it.

---

## 0. The ten non‑negotiables

1. **Fewer words.** Every slide carries **one idea**. Titles are 8 words max (aim for 3–5). Body is 2 lines max. If a sentence isn't essential, delete it — never add one to fill space.
2. **White space is the design.** Content should cover **less than half** of the frame. Empty areas are deliberate, so leave them empty.
3. **One accent per slide.** Flow `#7FE3E8` marks one thing per slide: the single italic word, the key number, or the pin.
4. **One italic word per title.** Newsreader Italic in Flow, on the most human or emotional word: *listen*, *nobody*, *found*, *way back*, *whole*.
5. **Dark, deep, quiet.** Cosmos `#070A1F` background, the dot field, and soft glows behind key content only.
6. **Two fonts only.** Newsreader Light handles titles and big numbers. Hanken Grotesk handles everything else.
7. **No decoration without meaning.** That means no stock photos, emoji, clip‑art, drop shadows, bevels, or gradient text.
8. **Never invent data.** Use only numbers the team provides. When one is missing, write `[number]` and flag it.
9. **Tag every figure with its source:** `S` = simulated, `M` = measured. Add the matching footnote.
10. **Things emerge; they don't enter.** In motion, elements rise out of the dots (fade and un‑blur), never fly in.

---

## 1. Brand essence

**HydroPin** detects, locates and confirms leaks in farm drip‑irrigation networks in Tunisia. A low‑cost sensor node reads pressure and flow, the farmer's phone gets an alert, and a drone checks the spot from above.

**Mood (three words):** *quiet, deep, alive.*

**Inspiration:** the soft light of the AOTN book (TSYP 14, *Architects of the Noosphere — Minds designing resilience*), dotted poster textures, and water seen from above.

**Core metaphor.** The noosphere is a field of dots that breathes like water. The mark is never drawn; it *emerges* from that field. A leak is a single bright dot (the **pin**) sending ripples outward. *The leak, found.*

**Narrative chapters.** Use these as section labels:

| # | Chapter | Meaning | Label colour |
|---|---|---|---|
| i. | Noosphere | Who it is for / vision | Flow |
| ii. | Giving hands | The problem, the people | **Dawn** (only chapter that uses Dawn) |
| iii. | Signal | How it works | Flow |
| iv. | Flow | Results | Flow |
| v. | Horizon | Next steps | Dawn or Flow |

Label format: `ii. Giving hands · The problem` (lowercase roman numeral, chapter name, middle dot `·`, slide topic).

**Voice.** Calm, precise, confident. Short declarative sentences. The tone of a scientist who is also a poet: concrete numbers, one human word.

Signature lines (tone reference, reuse freely):
- *Every drop, found.*
- Farms that *listen* to their water.
- Drip lines run for hours with *nobody* watching.
- Detect, locate, *confirm.*
- The wave finds its *way back.*

---

## 2. Colour

### Core palette

| Name | Hex | RGB | Meaning / role |
|---|---|---|---|
| **Cosmos** | `#070A1F` | 7 10 31 | Background of everything. Never pure black. |
| **Nebula** | `#2A2D7A` | 42 45 122 | Glows, card tints, depth. Never used for text. |
| **Aurora** · *noosphere* | `#B7A8FF` | 183 168 255 | Secondary accent: source tags, second data series, planet rim. |
| **Dawn** · *hands* | `#F2B8A2` | 242 184 162 | People / human side. Rare warm accent, mainly chapter ii labels. |
| **Flow** · *water* | `#7FE3E8` | 127 227 232 | **The** accent: italic word, key number, pin, icons. |
| **Starlight** | `#EEF0FF` | 238 240 255 | Text and logo on dark. Never pure white. |

### Derived tones (use these, don't invent new ones)

| Token | Value | Use |
|---|---|---|
| text‑primary | `#EEF0FF` | Titles, numbers |
| text‑secondary | Starlight 72% → `#ADB0C0` | Body text |
| text‑muted | Starlight 48% → `#76788B` | Footnotes, axis labels (on Cosmos only) |
| hairline | Starlight 10% | Dividers, footnote rule |
| card‑fill | Nebula 14% | Card backgrounds |
| card‑border | Starlight 8% | Card outline, 1 px |
| flow‑deep | `#13434D` | Centre of teal glow ("results" slides) |
| teal‑night | `#08161F` | Edge of teal‑glow slides |
| flow‑on‑light | `#1FA7AE` | Logo dot on light backgrounds (graphics only) |
| flow‑text‑on‑light | `#0B6B70` | Accent **text** on light backgrounds |

### Proportions (per slide)

- **~70%** Cosmos + dot field
- **~20%** Nebula / teal glows
- **~8%** Starlight text
- **≤2%** Flow accent
- Aurora/Dawn only as tiny touches

### Contrast (WCAG, checked)

- Starlight on Cosmos **17.3:1**, Flow **13.1:1**, Aurora **9.4:1**, Dawn **11.3:1**, body 72% **9.1:1**. All pass.
- Muted 48% on Cosmos is 4.5:1 (passes for footnotes). On teal glows it drops to 2.5:1, so **use 60%+ there**.
- Nebula on Cosmos is 1.6:1: **decorative only, never text.**
- On light backgrounds, `#1FA7AE` is 2.6:1, so for text use `#0B6B70`.

### Colour don'ts

- No pure `#000000` or `#FFFFFF`.
- No gradients inside text, no rainbow or multi‑hue gradients.
- No more than **one** bright accent colour visible at the same time (Flow *or* Dawn, not both competing).
- No coloured backgrounds other than Cosmos variants (the light version exists only for print/documents).

---

## 3. Typography

### Fonts (both free, SIL Open Font License, included in `kit/fonts/`)

| Role | Font | Weight | Notes |
|---|---|---|---|
| Titles, big numbers | **Newsreader** (Display / opsz 72) | **Light 300** | Static file: `Newsreader 72pt Light` |
| The one human word | **Newsreader Italic** | Light 300 | Always in Flow |
| Body, labels, captions, footnotes | **Hanken Grotesk** | 400 body · 500 labels · 300 large light text | 600 only for tiny uppercase‑free emphasis in UI, rarely |

Web: Google Fonts `Newsreader:ital,opsz,wght@0,6..72,300;1,6..72,300` and `Hanken+Grotesk:wght@300;400;500;600`. Set `font-variation-settings: "opsz" 72` on Newsreader titles.

### Type scale (px at 1920×1080; for PowerPoint pt ≈ px × 0.75)

| Style | Font | Size | Line height | Tracking |
|---|---|---|---|---|
| Hero statement | Newsreader Light | 160 | 1.0 | −2% |
| Number XL | Newsreader Light | 200 | 1.0 | −3% |
| H1 slide title | Newsreader Light | 96 | 1.05 | −2% |
| H2 | Newsreader Light | 64 | 1.1 | −1% |
| H3 card title | Newsreader Light | 40 | 1.15 | −0.5% |
| Number (stat row) | Newsreader Light | 120 | 1.0 | −2% |
| Body large | Hanken 400 | 30 | 1.45 | 0 |
| Body | Hanken 400 | 26 | 1.5 | 0 |
| Label (chapter) | Hanken 500 | 20 | 1.3 | +1% |
| Caption / stat descriptor | Hanken 400 | 18–22 | 1.4 | 0 |
| Footnote | Hanken 400 | 16 | 1.4 | +1% |
| Source tag (S / M) | Hanken 500 | 20, superscript beside number | — | — |

### Type rules

- **Sentence case** everywhere. Titles end with a full stop: *Every drop, found.*
- **No ALL CAPS**, no underlines, no bold inside body text.
- **One italic word or short phrase per title**, in Flow. Never italicise a whole sentence; never use italics in body for emphasis.
- Body line length is **45–60 characters** max (≈ 30ch box width at 26 px).
- **No widows:** never leave a single word alone on the last line of a title. Rebalance with a manual break.
- Big numbers: Newsreader Light, in Flow when it's *the* number, Starlight otherwise. Unit or descriptor below in Hanken, never inside the number.
- Ranges use an en dash: `5–7`. Separators use a middle dot: `HydroPin · Team Ceres`.
- Left‑align by default. Center only statement slides, cover, and closing.

### Other scripts

- **French:** both fonts support all accents. Use French typographic spaces before `: ; ? !` (non‑breaking).
- **Arabic:** neither font supports it. Pair **IBM Plex Sans Arabic Light** (body/labels) with **Noto Naskh Arabic** (titles), same sizes, right‑aligned layouts mirrored.

---

## 4. Copywriting rules — minimal by default

This is the most important section. **The audience should understand each slide in 3 seconds.**

### Word budgets (hard limits)

| Element | Max |
|---|---|
| Slide title | **8 words** (aim for 3–5) |
| Statement slide | **5 words** |
| Body paragraph | **2 lines / ~25 words**, one per slide |
| Side notes / bullets | **3 items × 10 words** |
| Card text (3‑step cards) | title 1 word + 2 short lines |
| Stat descriptor | **6 words** |
| Footnote | 1 line |
| Total words on a slide (excl. footnote) | **~40** |

### How to write

- **One idea per slide.** If you need "and", consider two slides.
- **Lead with the number or the verb.** "1 second to find the branch", not "Our system is able to quickly identify…".
- **Show, don't claim.** Replace adjectives with figures.
- **The title says the conclusion**, the visual proves it, and the body (if any) adds only what the visual can't.
- **Never restate** the title in the body, or the visual in words.
- **Details go to speaker notes**, not the slide.
- **When unsure, cut.** Then cut once more.

### Never add (unless explicitly asked)

- Subtitles, taglines or "kicker" sentences under titles
- Intro sentences ("In this slide…", "Let's look at…", "As we can see…")
- Concluding sentences ("This shows that…", "In summary…")
- Generic bullet lists, "Key takeaways" boxes, "Thank you for your attention"
- Decorative quotes, invented testimonials, invented numbers
- Extra labels on things that are already obvious

### Banned words

innovative, revolutionary, cutting‑edge, state‑of‑the‑art, game‑changer, seamless, leverage, robust, holistic, synergy, next‑generation, smart solution, powerful, unlock, empower, journey, "a solution that…", "we are proud to…"

### Self‑check before output

> For every sentence ask: *If I delete this, does the slide still work?* If yes → delete it.

---

## 5. Layout & white space

### Canvas & grid

- **1920 × 1080** (16:9). Vertical videos 1080 × 1920; square 1080 × 1080.
- **12‑column grid**, 48 px gutters, **outer margins 128 px left/right, 112 px top/bottom**.
- 8 px base unit; all spacing is a multiple of 8 (16, 24, 32, 48, 64, 96, 128).

### Fixed anchors (every content slide)

- **Chapter label:** top‑left at the margin (x 128, y 112).
- **Title:** 32–48 px below the label, left‑aligned.
- **Footnote:** bottom‑left on the bottom margin, with a full‑width hairline 24 px above it. Footnotes carry sources (`S simulated, 160 bench runs`) or the doc reference.
- Nothing else sits in the corners. Don't put page numbers or logos on every slide (logo only on cover and closing).

### White‑space rules

- Content occupies **≤ 50%** of the frame; statement slides **≤ 25%**.
- **One focal point** per slide, and it's the biggest, brightest thing.
- **Max 5 elements** per slide (a title, a number, a caption and a visual count as 4).
- Prefer **asymmetry**: text on the left 5–6 columns, visual on the right, generous gap.
- Space between groups ≥ 2× space within groups (proximity).
- Don't fill an empty right half "because it's empty": a glow and the dot field are enough.

### Slide archetypes (from the reference deck)

| Code | Archetype | Composition | Example |
|---|---|---|---|
| **A** | Statement | One centred line, Hero size, one italic word, blur‑in | *Every drop, found.* |
| **B** | Problem | Title left (2 lines), one body line lower‑left, 2 icon side notes on the right | *Drip lines run for hours with nobody watching.* |
| **C** | Big number + visual | Number XL left, 2‑line explanation, diagram/curve on the right | *0.27 m — The wave finds its way back.* |
| **D** | Stat row | Title + up to **4** stats in one row, each number + ≤6‑word descriptor, optional process strip | *Every leak, found.* |
| **E** | Process cards | Title + **3** cards (icon, number 01–03, one‑word title, 2 lines) | *Detect, locate, confirm.* |
| **F** | Network / map | Title + stats placed on a connected dot network | *Built for a whole farm.* |
| **G** | Hero globe | Planet arc (bg‑06), pins with small tooltips, title top‑centre | *Farms that listen to their water.* |
| **H** | Timeline | Rising pins on a perspective grid, ≤ **5** steps, label `Built / Next / Then / Horizon` | *What comes next.* |
| **I** | Closing | Dotted mark centred, *Thank you.*, one credit line | HydroPin · Team Ceres, INSAT · University of Carthage |
| **J** | Section opener | Chapter numeral + name only, huge white space, soft shade | *iii. Signal* |

---

## 6. Visual language (the 4 characteristics)

1. **Dot waves.** The noosphere is a field of dots that breathes like water.
   - Grid 36 px; dot Ø 4 px; Starlight at 15–35% opacity, brighter near glows.
   - Dots can gather into shapes (the logo, a wave, a network), but keep it subtle.
2. **Pinning.** One bright dot lands and ripples spread: *the leak, found.*
   - A Flow dot with a white core, plus 2–3 thin ripple rings at decreasing opacity (80% / 45% / 20%).
   - **Max one live pin per slide** (static secondary pins at 40% are fine on maps).
3. **Soft shades.** Blurred light (Nebula / Aurora / teal) sits **behind key content only**.
   - Max 2 per slide, very large (60–90% of frame), very soft (blur ≥ 200 px), opacity 30–60%.
   - Blue/violet glow for vision and problem; teal glow (`flow-deep`) for signal and results.
4. **Water signs.** Thin‑line pictograms: drop, flow, drip line, sensor, locate, detect, confirm, pin.
   - 24 px grid, **1.5 px stroke**, round caps and joins, Flow colour, never filled shapes (except tiny dots), never emoji.
   - Icon size 32–48 px next to text, 64 px max as a card icon.

**Lines & diagrams:** 1.5–2 px strokes, Starlight 40–70% or Flow, a soft outer glow allowed on the one "hero" line. Nodes are small open circles (reservoir, sensor) or squares for devices. Labels are Hanken 18 px, muted.

**Cards:** fill Nebula 14%, 1 px border Starlight 8%, radius 20 px, padding 40 px. No shadows. Max 3–4 per row.

**Photos (only if truly needed):** desaturate, multiply over Cosmos, tint with Nebula at 40%, overlay the dot grid, and fade edges into the background. Never full‑bleed bright photos, never stock "business people".

---

## 7. Data & numbers

- One chart per slide. Highlight **the one series that matters** in Flow; secondary in Aurora; everything else Starlight 25%.
- No chart borders, no heavy gridlines (hairline 8% max, or none), no 3D, no pie charts with > 3 slices.
- Label data directly; drop the legend whenever possible.
- Round numbers (`0.27 m`, not `0.2714 m`). Units in Hanken, smaller, after or under.
- **Source tags:** small Aurora `S` (simulated) or `M` (measured) superscript next to each figure, explained once in the footnote: `M measured on the lab bench   S simulated, 160 bench runs`.
- Stat rows max 4 numbers. If you have more, split slides or use archetype F.

---

## 8. Logo

Files in `kit/logo/`:

| File | Use |
|---|---|
| `hydropin-lockup.svg` | Default: mark + wordmark on dark. "Hydro" is Newsreader **Regular** in Starlight; "*Pin*" is Newsreader **Regular Italic** in Flow `#7FE3E8` (on light backgrounds, `#0B6B70`) |
| `hydropin-lockup-on-light.svg` | Light backgrounds / print |
| `hydropin-mark.svg` | Mark alone on dark (favicon, small spaces) |
| `hydropin-mark-on-light.svg` | Mark alone on light |
| `hydropin-mark-mono-white.svg` | Single colour (embossing, photos) |
| `hydropin-app-icon.svg` | Square icon with Cosmos background |
| `hydropin-mark-dotted.png` | The *emergent* dotted mark, used in motion before the solid mark (and on large hero screens) |

The mark is a pipe (a square-cut bar) with a drop hanging from it. The drop's sharp tip is fused into the bar, and the pin (a teal disc) sits inside. It has the same shape and thickness as the dotted mark: solid, firm and sharp-edged, never rounded or bubbly. The dotted version is how it first appears; the solid version is the logo.

- **Clear space:** at least the height of the drop on all sides.
- **Min size:** mark 24 px; lockup 140 px wide.
- **Placement:** cover and closing only (plus video end card). Not on every slide.
- **Don't:** recolour (other than the provided versions), stretch, rotate, outline, add shadows/glows to the vector lockup, place on busy areas, or retype the wordmark in another font or weight. The wordmark is Newsreader Regular (400), heavier than the Light titles so it can stand next to the solid mark.

---

## 9. Motion

### Principles

- **Emerge, don't enter.** Elements fade up from 0 → 100% opacity while blur 12 px → 0 and y +16 px → 0. Nothing flies in from off‑screen.
- **The dot field is alive but calm:** slow wave of brightness, glow drifting ±120 px over 10 s.
- **One thing moves at a time.** Stagger children 80 ms. Wait for one idea to settle before the next appears.
- **Pin moment:** when the key fact lands, a Flow dot appears with 2–3 ripples expanding (scale 0.4 → 1.6, opacity 0.8 → 0, 1.2 s, staggered 300 ms).
- **Logo reveal:** drop 1 lands as the pin, and the mark emerges out of the dot field as dots. On drop 2 (a second drip sound plus a ripple from the pin), the solid mark spreads out with the ripple (radial reveal, fade + un-blur) while the dots dissolve.

### Timing & easing

| Token | Value |
|---|---|
| ease‑out (entrances) | `cubic-bezier(0.16, 1, 0.3, 1)` |
| ease‑in‑out (moves) | `cubic-bezier(0.65, 0, 0.35, 1)` |
| fast | 300 ms (small UI, icons) |
| base | 600 ms (text, cards) |
| slow | 1200 ms (titles, glows, numbers counting up) |
| stagger | 80 ms |
| scene transition | 800–1000 ms cross‑dissolve with soft blur |

**Hold time** for any text in video = `words ÷ 3 + 1.5 s` (minimum 2.5 s). Numbers can count up over 1.2 s, ending on the final value with a pin.

### Never

Bounces, elastic, spins, 3D flips, wipes, star‑wipes, zooms > 1.05×, typewriter effects, shaking, flashing, more than one transition style in a piece.

### Export

- Video: 1920×1080 (or 3840×2160 for big screens), 30 fps (60 for UI captures), H.264 MP4, high bitrate (CRF ≤ 18), yuv420p. Vertical cuts at 1080×1920.
- Audio (optional): soft ambient pad, a single soft water‑drop sound on the pin moment. No stock "corporate" music.

---

## 10. Pitch deck blueprint (HydroPin)

Suggested 12 slides, about 4–5 minutes. Replace bracketed values with real team numbers only.

| # | Archetype | Label | Title (≤8 words) | On slide |
|---|---|---|---|---|
| 1 | I‑style cover | — | *Every drop, found.* | Dotted mark, lockup, one credit line |
| 2 | G | i. Noosphere · Who it is for | Farms that *listen* to their water. | Globe + 2–3 pins |
| 3 | B | ii. Giving hands · The problem | Drip lines run for hours with *nobody* watching. | 1 body line + 2 icon notes |
| 4 | D | ii. Giving hands · The cost | What one leak *costs*. | ≤3 stats [number] |
| 5 | E | iii. Signal · How it works | Detect, locate, *confirm.* | 3 cards |
| 6 | C | iii. Signal · Pressure waves | The wave finds its *way back.* | Number XL + curve |
| 7 | D | iv. Flow · Results on the bench | Every leak, *found.* | 4 stats + S/M tags |
| 8 | F | iv. Flow · At farm scale | Built for a *whole* farm. | Network of stats |
| 9 | B/D | iv. Flow · Cost | [Price] per *hectare*. | 1–2 numbers |
| 10 | E | v. Horizon · Business model | Who *pays*, and why. | 3 cards |
| 11 | H | v. Horizon · Next steps | What *comes* next. | ≤5 timeline pins |
| 12 | I | — | Thank *you.* | Dotted mark + team line |

Speaker notes hold the explanations; slides hold the proof.

---

## 11. Tools & production

- **Deck built by Claude Code (recommended):** HTML/CSS slides at a fixed 1920×1080 stage, fonts loaded locally from `kit/fonts/`, backgrounds from `kit/backgrounds/`. Export to PDF (Playwright/Chrome print, one slide per page) for presenting anywhere.
- **Motion videos by Claude Code:** Remotion (React) or HTML + GSAP captured frame by frame, using `bg-loop-nebula-10s.mp4` or a live dot field, then encoded H.264.
- **Hand editing:** Figma (Figma Slides for the deck). Install the static fonts locally first.
- **Fallback:** PowerPoint. Install the static fonts, set each slide's background to a `kit/backgrounds/*.png`, use *Morph* transitions only, and embed fonts on save (File → Options → Save → Embed fonts).
- **Avoid Canva** for this brand: weak typographic control (no optical sizes, limited tracking), custom fonts need a paid plan, and soft glows/dot fields degrade.

### Minimal HTML slide skeleton

```html
<section class="slide" style="background:url(kit/backgrounds/bg-01-nebula.png) center/cover">
  <p class="label">ii. Giving hands · The problem</p>
  <h1 class="display">Drip lines run for hours with <em>nobody</em> watching.</h1>
  <p class="body">Irrigation is the largest water use in Tunisia.</p>
  <footer class="foot">HydroPin technical report, section I</footer>
</section>
```

```css
@font-face{font-family:"Newsreader";src:url(kit/fonts/Newsreader-VF.ttf) format("truetype");font-weight:200 800;font-style:normal}
@font-face{font-family:"Newsreader";src:url(kit/fonts/Newsreader-Italic-VF.ttf) format("truetype");font-weight:200 800;font-style:italic}
@font-face{font-family:"Hanken Grotesk";src:url(kit/fonts/HankenGrotesk-VF.ttf) format("truetype");font-weight:100 900}
.slide{position:relative;width:1920px;height:1080px;padding:112px 128px;box-sizing:border-box;overflow:hidden;color:var(--text)}
.slide h1{font-size:var(--fs-h1);max-width:16ch;margin:40px 0 0}
.slide .foot{position:absolute;left:128px;right:128px;bottom:112px;padding-top:24px;border-top:1px solid var(--hairline)}
```

Tokens: `kit/tokens/tokens.css` and `kit/tokens/tokens.json`.

### Kit contents

```
kit/
  fonts/        Newsreader + Hanken Grotesk (variable for web, static/ for PowerPoint & Figma) + licenses
  logo/         lockups, marks, dotted mark
  icons/        10 water signs × 3 colours (flow, starlight, dark) — SVG
  backgrounds/  bg-01 nebula · bg-02 flow (teal) · bg-03 title · bg-04 quiet · bg-05 dawn ·
                bg-06 horizon (planet) · bg-07 vertical · dot-grid-overlay (transparent)
  motion/       bg-loop-nebula-10s.mp4 (seamless) · soft-shade-*.png · pin-glow.png ·
                pin-ripple.svg · dot-wave.svg
  tokens/       tokens.css · tokens.json
```

Which background for which chapter: i → bg‑06 horizon or bg‑03 · ii → bg‑01 / bg‑05 · iii → bg‑01 then bg‑02 · iv → bg‑02 · v → bg‑04 · cover/closing → bg‑03.

---

## 12. Quality checklist (run before delivering anything)

**Copy**
- [ ] Each slide has one idea; title ≤ 8 words; total ≤ ~40 words
- [ ] No banned words, no intro or outro sentences, no invented numbers
- [ ] Exactly one italic Flow word per title (or none)
- [ ] Every figure has an S/M tag and the footnote explains it
- [ ] Spelling and punctuation are consistent (sentence case, full stops on titles, `·` and `–`)

**Layout**
- [ ] Content ≤ 50% of the frame; margins respected (128 / 112)
- [ ] Label, title and footnote sit at the same positions on every slide
- [ ] Everything aligns to the grid; no element is "almost" aligned
- [ ] No widows; no title over 2 lines
- [ ] **Squint test:** blurred, the eye lands on one thing first

**Colour & type**
- [ ] Only palette colours; one accent visible; no pure black or white
- [ ] Only Newsreader Light and Hanken Grotesk; sizes from the scale
- [ ] Contrast ≥ 4.5:1 for all text

**Visuals & motion**
- [ ] Dot field subtle; ≤ 2 soft shades; ≤ 1 live pin
- [ ] Icons are line icons from `kit/icons/`, same stroke
- [ ] Motion: emerge only, eases from the table, one thing at a time, text held long enough to read twice

**Final question:** *Is there anything left on this slide that can be removed?* If yes, remove it.

---

## 13. How to ask Claude for a slide (template)

```
Slide: [archetype letter]  ·  Label: [chapter · topic]
Point: [the one idea, in plain words]
Data: [real numbers + S/M]
Visual: [what proves it]
```

Claude returns the slide plus speaker notes. It should not add text beyond what the point needs.
