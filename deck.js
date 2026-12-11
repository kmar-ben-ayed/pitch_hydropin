/* HydroPin charte deck: slide stage, the moving noosphere dot field and the
   pitch-slide motion (planet edge, water ribbons, travelling light, count-ups,
   logo assembly). Every animated piece is a "drawable" with enter(t, instant)
   and draw(t); only the visible slide's drawables run. */
(() => {
  'use strict';

  const DESIGN_W = 1920, DESIGN_H = 1080;
  const W = 960, H = 540; // canvas backing size; CSS scales it to the slide
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);
  const easeInOut = (p) => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

  // HydroPin mark in its 256-unit design space (viewBox "0 34 256 180").
  const LOGO_BODY = 'M36 41A11 11 0 0 0 36 63H220A11 11 0 0 0 220 41ZM114.67 52L76.03 108.39A63 63 0 1 0 179.97 108.39L141.33 52ZM128 71.46L161.82 120.83A41 41 0 1 1 94.18 120.83Z';
  const LOGO_PIN = 'M109 144A19 19 0 1 0 147 144A19 19 0 1 0 109 144Z';
  const PIN_CX = 128, PIN_CY = 144 - 34;

  function setupCanvas(canvas) {
    canvas.width = W; canvas.height = H;
    return canvas.getContext('2d');
  }

  /* ── Noosphere field ───────────────────────────────────
     A grid of dots breathing in two interfering sine waves, violet at the
     top to cyan at the bottom. Every few seconds a pin drops and a ripple
     ring brightens the dots it passes. With data-logo, the HydroPin mark is
     lit out of the same grid and its pin pulses, sending the ripples. With
     data-assemble, the mark's dots fly in from the field each time the slide
     opens. */
  class Field {
    constructor(canvas) {
      const l = canvas.dataset.logo;
      if (l) { const [x, y, s] = l.split(',').map(Number); this.logo = { x, y, s }; }
      this.assemble = canvas.hasAttribute('data-assemble');
      this.gap = this.logo ? 12 : 18;
      this.pins = [];
      this.next = 0;
      this.g = setupCanvas(canvas);
      this.grad = this.g.createLinearGradient(0, 0, 0, H);
      this.grad.addColorStop(0, '#B7A8FF');
      this.grad.addColorStop(.55, '#8FB4FF');
      this.grad.addColorStop(1, '#7FE3E8');
      if (this.logo) this.buildMask();
    }

    // Per-dot class: 0 background, 1 logo body, 2 logo pin; plus a random
    // start offset and delay for the assembly.
    buildMask() {
      const { x: lx, y: ly, s } = this.logo, gap = this.gap;
      const off = document.createElement('canvas').getContext('2d');
      const body = new Path2D(LOGO_BODY), pin = new Path2D(LOGO_PIN);
      const m = [], rnd = [];
      for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) {
        const u = (x - lx) / s, v = (y - ly) / s + 34;
        m.push(off.isPointInPath(pin, u, v) ? 2 : off.isPointInPath(body, u, v) ? 1 : 0);
        const a = Math.random() * TAU, d = 140 + Math.random() * 320;
        rnd.push(Math.cos(a) * d, Math.sin(a) * d, Math.random() * 0.9);
      }
      this.mask = m; this.rnd = rnd;
    }

    enter(t, instant) {
      if (this.assemble) { this.t0 = instant ? -1e9 : t; this.next = t + 2.6; this.pins.length = 0; }
    }

    // Where a logo dot sits during assembly: flying in from its random offset.
    at(i, x, y, t) {
      if (!this.assemble) return [x, y, 1];
      const p = easeInOut(clamp01((t - this.t0 - this.rnd[i * 3 + 2]) / 1.6));
      return [x + this.rnd[i * 3] * (1 - p), y + this.rnd[i * 3 + 1] * (1 - p), p];
    }

    draw(t) {
      const g = this.g, L = this.logo, gap = this.gap;
      g.clearRect(0, 0, W, H);

      if (t > this.next) {
        if (L) this.pins.push({ x: L.x + PIN_CX * L.s, y: L.y + PIN_CY * L.s, t0: t });
        else this.pins.push({ x: W * (0.1 + Math.random() * 0.8), y: H * (0.12 + Math.random() * 0.76), t0: t });
        this.next = t + (L ? 2.6 : 3.4);
      }
      while (this.pins.length && t - this.pins[0].t0 > 7) this.pins.shift();

      // Background dots are batched into alpha buckets to keep fills cheap.
      const B = 6, buckets = Array.from({ length: B }, () => new Path2D());
      const logoDots = [], pinDots = [];
      let i = 0;
      for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap, i++) {
        let v = Math.sin(x * 0.022 + t * 0.55) * Math.sin(y * 0.032 - t * 0.35) + 0.6 * Math.sin((x + y * 1.4) * 0.012 + t * 0.8);
        v = (v + 1.6) / 3.2;
        let boost = 0;
        for (const p of this.pins) {
          const a = t - p.t0, rr = a * 75, dx = x - p.x, dy = y - p.y;
          if (Math.abs(dx) > rr + 20 || Math.abs(dy) > rr + 20) continue;
          const k = Math.abs(Math.sqrt(dx * dx + dy * dy) - rr);
          if (k < 18) boost += (1 - k / 18) * Math.max(0, 1 - a / 7);
        }
        const m = this.mask ? this.mask[i] : 0;
        if (m === 1) { logoDots.push(i, x, y, v, boost); continue; }
        if (m === 2) { pinDots.push(i, x, y); continue; }
        const al = Math.min(1, 0.12 + v * 0.28 + boost * 0.7);
        const bi = Math.min(B - 1, Math.floor(al * B));
        const r = (0.35 + v * 0.75 + boost * 1.3) * gap / 12;
        buckets[bi].moveTo(x + r, y); buckets[bi].arc(x, y, r, 0, TAU);
      }
      g.fillStyle = this.grad;
      for (let b = 0; b < B; b++) { g.globalAlpha = (b + 0.5) / B; g.fill(buckets[b]); }

      let settled = 1;
      if (logoDots.length) {
        const lp = new Path2D();
        for (let k = 0; k < logoDots.length; k += 5) {
          const [x, y, p] = this.at(logoDots[k], logoDots[k + 1], logoDots[k + 2], t);
          settled = Math.min(settled, p);
          const r = (2.2 + logoDots[k + 3] * 1.4 + logoDots[k + 4] * 0.8) * (0.4 + 0.6 * p);
          lp.moveTo(x + r, y); lp.arc(x, y, r, 0, TAU);
        }
        g.fillStyle = '#EEF0FF'; g.globalAlpha = 0.92; g.fill(lp);
      }

      if (pinDots.length) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.4), r = 3.2 + pulse * 0.8, pp = new Path2D();
        for (let k = 0; k < pinDots.length; k += 3) {
          const [x, y] = this.at(pinDots[k], pinDots[k + 1], pinDots[k + 2], t);
          pp.moveTo(x + r, y); pp.arc(x, y, r, 0, TAU);
        }
        g.fillStyle = '#7FE3E8'; g.globalAlpha = 1; g.fill(pp);
        g.globalAlpha = (0.18 + pulse * 0.12) * settled;
        g.beginPath(); g.arc(L.x + PIN_CX * L.s, L.y + PIN_CY * L.s, 22 * L.s + 6, 0, TAU); g.fill();
      }

      if (!L) {
        g.fillStyle = '#7FE3E8';
        for (const p of this.pins) {
          const a = t - p.t0, life = Math.max(0, 1 - a / 7), dr = Math.min(1, a / 0.35);
          g.globalAlpha = life; g.beginPath(); g.arc(p.x, p.y, 2.6 * dr, 0, TAU); g.fill();
          g.globalAlpha = life * 0.3; g.beginPath(); g.arc(p.x, p.y, 8 * dr, 0, TAU); g.fill();
        }
      }
      g.globalAlpha = 1;
    }
  }

  /* ── Planet edge ───────────────────────────────────────
     The top of a dotted Earth rising from the bottom of the slide, seen over
     the Mediterranean, with a violet-to-cyan glowing rim and stars above.
     Farms light up with pins; Tunisia keeps a steady pulse. Coastlines are
     coarse hand-drawn polygons (lon, lat): enough to read at dot scale. */
  const LAND = [
    // North Africa
    [[-17, 21], [-17, 28], [-10, 30], [-9.6, 33], [-6, 35.8], [-2, 35.1], [3, 36.8], [8, 36.9], [10.3, 37.3], [11.1, 36.8], [10.4, 35.6], [11.1, 34.6], [10.1, 33.8], [11.5, 33.1], [15.2, 32.3], [19, 30.3], [20.1, 31.2], [20.1, 32.4], [22.5, 32.8], [25.1, 31.6], [29, 30.9], [32.3, 31.3], [34.2, 31.3], [34.9, 29.5], [33, 27.5], [35.7, 23], [38, 18], [43, 12], [51, 11.5], [42, -2], [20, -10], [-12, 8], [-17, 14]],
    // Europe
    [[-9, 37], [-8.9, 43.1], [-1.8, 43.4], [-1.2, 46], [-4.6, 48.4], [1.6, 50.9], [8.6, 53.9], [8.3, 57], [10.6, 57.7], [12.5, 55.5], [14.2, 54], [20, 54.7], [23.5, 57.5], [23.5, 59.5], [30, 60], [42, 66], [60, 68], [60, 45], [40, 45], [36.6, 46.8], [33.5, 44.6], [30, 45.5], [28.6, 44], [28, 41.6], [26.2, 40.6], [24, 40.9], [22.8, 40.2], [24, 38], [22.4, 36.5], [21.3, 38.5], [19.4, 41.8], [16, 43.5], [13.6, 45.7], [12.3, 45.3], [12.4, 44.2], [13.8, 43.4], [14.2, 42.4], [16.1, 41.9], [18.5, 40.3], [17, 39], [16.6, 38], [15.7, 38], [16.1, 39.4], [15.6, 40.1], [12.6, 41.4], [10.5, 42.9], [8.8, 44.4], [6.6, 43.1], [3.1, 43.2], [3.2, 41.9], [0.8, 41], [-0.3, 39.4], [0.2, 38.7], [-0.7, 37.6], [-2.1, 36.7], [-5.4, 36.1], [-6.4, 36.8], [-7.5, 37.2]],
    // Scandinavia
    [[5, 58], [5.5, 62], [11, 64.5], [15, 68.5], [20, 70], [30, 71], [31, 69], [28, 66], [23.5, 65.8], [21, 64], [17.5, 62.5], [18.8, 60], [16.5, 57.5], [14, 55.5], [12.7, 56.2], [11, 58.8], [8, 58]],
    // Britain & Ireland
    [[-5.7, 50], [1.4, 51.2], [1.7, 52.7], [0, 53.5], [-1.6, 55.6], [-2, 57.6], [-5, 58.6], [-6, 56.5], [-4.8, 54.8], [-3, 53.4], [-4.6, 52.8], [-5.2, 51.7]],
    [[-6, 52], [-6.1, 54.4], [-8, 55.2], [-10, 53.5], [-9.6, 51.6]],
    // Anatolia & Middle East
    [[26.2, 40], [29, 41.2], [36, 42], [41.5, 41.5], [44, 40], [48, 38], [50, 37], [54, 37], [57, 27], [59.5, 22.5], [55, 17], [43, 12.6], [39.2, 17], [35, 28], [34.2, 31.3], [35.2, 33], [35.9, 35.7], [36.2, 36.6], [33, 36.2], [30, 36.4], [27.4, 37], [26.2, 39]],
    // Islands
    [[12.4, 38.1], [15.6, 38.3], [15.1, 36.7], [12.4, 37.6]],
    [[8.2, 39], [8.2, 40.9], [9.8, 41.2], [9.6, 39]],
    [[8.6, 41.4], [8.6, 42.6], [9.5, 43], [9.4, 41.4]],
    [[23.5, 35.3], [26.3, 35.3], [26.2, 34.9], [23.6, 35.1]],
    [[32.3, 34.6], [34.6, 35.7], [34, 34.6]],
  ];
  function inPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  const onLand = (lon, lat) => LAND.some((p) => inPoly(lon, lat, p));

  class Planet {
    constructor(canvas) {
      this.g = setupCanvas(canvas);
      this.R = 760; this.cx = W / 2; this.cy = H + 470 + Number(canvas.dataset.lower || 0);
      this.lat0 = -14 * DEG; this.lon0 = 12 * DEG;
      // Land dots, evenly spaced on the sphere.
      this.dots = [];
      for (let lat = 10; lat <= 78; lat += 0.85) {
        const step = 0.85 / Math.cos(lat * DEG);
        for (let lon = -30; lon <= 70; lon += step) {
          if (!onLand(lon, lat)) continue;
          const p = this.project(lon, lat);
          if (p && p.x > -5 && p.x < W + 5 && p.y < H + 5) this.dots.push(p.x, p.y, p.z, Math.random() * TAU);
        }
      }
      // Stars only above the planet's edge.
      this.stars = [];
      while (this.stars.length < 130 * 3) {
        const x = Math.random() * W, y = Math.random() * H;
        if (Math.hypot(x - this.cx, y - this.cy) > this.R + 30) this.stars.push(x, y, Math.random() * TAU);
      }
      // Farms that light up in turn; Tunisia first and always pulsing.
      this.sites = [[9.4, 36.2], [-4.6, 37.6], [31, 30.6], [10.1, 35.4], [14.2, 37.5], [-5.2, 33.9], [-1.1, 38], [2.8, 36.4], [22, 39.6], [35.6, 33.4], [8.9, 36.6], [12.4, 43.5]]
        .map(([lon, lat]) => this.project(lon, lat));
      this.tunisia = this.sites[0];
      this.pins = []; this.next = 0; this.k = 0;
    }

    // Orthographic projection onto the canvas; null on the far side.
    project(lon, lat) {
      const la = lat * DEG, dl = lon * DEG - this.lon0;
      const z = Math.sin(this.lat0) * Math.sin(la) + Math.cos(this.lat0) * Math.cos(la) * Math.cos(dl);
      if (z <= 0) return null;
      const x = this.R * Math.cos(la) * Math.sin(dl);
      const y = this.R * (Math.cos(this.lat0) * Math.sin(la) - Math.sin(this.lat0) * Math.cos(la) * Math.cos(dl));
      return { x: this.cx + x, y: this.cy - y, z };
    }

    enter(t, instant) { this.pins.length = 0; this.k = 0; this.next = t + (instant ? 0 : 0.6); }

    draw(t) {
      const g = this.g, { cx, cy, R } = this;
      g.clearRect(0, 0, W, H);

      // Stars
      g.fillStyle = '#EEF0FF';
      for (let i = 0; i < this.stars.length; i += 3) {
        g.globalAlpha = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.9 + this.stars[i + 2]));
        g.fillRect(this.stars[i], this.stars[i + 1], 1.1, 1.1);
      }

      // Atmosphere halo outside the rim
      const halo = g.createRadialGradient(cx, cy, R, cx, cy, R + 90);
      halo.addColorStop(0, 'rgba(138,92,255,.42)'); halo.addColorStop(.35, 'rgba(91,124,255,.14)'); halo.addColorStop(1, 'rgba(91,124,255,0)');
      g.globalAlpha = 1; g.fillStyle = halo;
      g.beginPath(); g.arc(cx, cy, R + 90, 0, TAU); g.arc(cx, cy, R, 0, TAU, true); g.fill();

      // Sphere body: dark core, violet glow toward the edge
      const body = g.createRadialGradient(cx, cy - 60, R * 0.55, cx, cy, R);
      body.addColorStop(0, '#070A1F'); body.addColorStop(.8, '#120F3A'); body.addColorStop(.96, '#3A2A8C'); body.addColorStop(1, '#8A6CFF');
      g.fillStyle = body; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();

      // Land dots, fading toward the limb, breathing gently
      const land = g.createLinearGradient(0, cy - R, 0, H);
      land.addColorStop(0, '#B7A8FF'); land.addColorStop(.5, '#9EB8FF'); land.addColorStop(1, '#7FE3E8');
      g.fillStyle = land;
      const B = 5, buckets = Array.from({ length: B }, () => new Path2D());
      for (let i = 0; i < this.dots.length; i += 4) {
        const x = this.dots[i], y = this.dots[i + 1], z = this.dots[i + 2];
        const tw = 0.5 + 0.5 * Math.sin(t * 0.7 + this.dots[i + 3] + x * 0.01);
        const al = clamp01(0.2 + z * 0.9) * (0.65 + 0.35 * tw);
        const r = 1.0 + z * 0.9;
        const bi = Math.min(B - 1, Math.floor(al * B));
        buckets[bi].moveTo(x + r, y); buckets[bi].arc(x, y, r, 0, TAU);
      }
      for (let b = 0; b < B; b++) { g.globalAlpha = (b + 0.5) / B; g.fill(buckets[b]); }

      // Rim: violet on the left fading into cyan on the right
      const rim = g.createLinearGradient(0, 0, W, 0);
      rim.addColorStop(0, '#8A5CFF'); rim.addColorStop(.5, '#B7A8FF'); rim.addColorStop(1, '#7FE3E8');
      g.globalAlpha = 1; g.strokeStyle = rim; g.lineWidth = 2.2;
      g.shadowColor = '#8A6CFF'; g.shadowBlur = 24;
      g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
      g.shadowBlur = 0;

      // Pins dropping on farms, rippling flat on the surface
      if (t > this.next) {
        const s = this.sites[this.k++ % this.sites.length];
        if (s) this.pins.push({ ...s, t0: t });
        this.next = t + 0.9;
      }
      while (this.pins.length && t - this.pins[0].t0 > 4.5) this.pins.shift();
      g.strokeStyle = '#7FE3E8'; g.fillStyle = '#7FE3E8'; g.lineWidth = 1;
      for (const p of this.pins) {
        const a = t - p.t0, life = Math.max(0, 1 - a / 4.5), dr = Math.min(1, a / 0.3);
        for (let k = 0; k < 2; k++) {
          const rr = (a - k * 0.4) * 22; if (rr <= 0) continue;
          g.globalAlpha = life * 0.6; g.beginPath(); g.ellipse(p.x, p.y, rr, rr * 0.45 * p.z + rr * 0.15, 0, 0, TAU); g.stroke();
        }
        g.globalAlpha = Math.max(life, 0.35); g.beginPath(); g.arc(p.x, p.y, 2.4 * dr, 0, TAU); g.fill();
      }
      const T = this.tunisia, pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
      g.globalAlpha = 0.25 + 0.2 * pulse; g.beginPath(); g.arc(T.x, T.y, 9 + pulse * 3, 0, TAU); g.fill();
      g.globalAlpha = 1; g.beginPath(); g.arc(T.x, T.y, 3.2, 0, TAU); g.fill();
      g.globalAlpha = 1;
    }
  }

  /* ── Water ribbons ─────────────────────────────────────
     Three silky bands of fine lines flowing across the slide; each band
     twists as its width passes through zero, like light on moving water. */
  class Ribbons {
    constructor(canvas) {
      this.g = setupCanvas(canvas);
      const sh = Number(canvas.dataset.shift || 0);
      this.bands = [
        { cy: 445 + sh, amp: 40, k: 0.006, w: 0.35, ph: 0, width: 90, a: '#8A5CFF', b: '#7FE3E8' },
        { cy: 175 + sh, amp: 35, k: 0.007, w: -0.28, ph: 2.1, width: 60, a: '#5B7CFF', b: '#B7A8FF' },
        { cy: 320 + sh, amp: 150, k: 0.0045, w: 0.22, ph: 4.2, width: 120, a: '#7FE3E8', b: '#8A5CFF' },
      ];
      for (const r of this.bands) {
        r.grad = this.g.createLinearGradient(0, 0, W, 0);
        r.grad.addColorStop(0, r.a + '00'); r.grad.addColorStop(.25, r.a); r.grad.addColorStop(.75, r.b); r.grad.addColorStop(1, r.b + '00');
      }
    }
    enter(t, instant) { this.t0 = instant ? -1e9 : t; }
    draw(t) {
      const g = this.g, N = 26, fadeIn = easeOut(clamp01((t - this.t0) / 1.6));
      g.clearRect(0, 0, W, H);
      g.lineWidth = 1;
      for (const r of this.bands) {
        g.strokeStyle = r.grad;
        for (let i = 0; i < N; i++) {
          const o = i / (N - 1) - 0.5;
          g.globalAlpha = (0.1 + 0.4 * (1 - Math.abs(o) * 2)) * fadeIn;
          g.beginPath();
          for (let x = -10; x <= W + 10; x += 10) {
            const ph = x * r.k + t * r.w + r.ph;
            const yc = r.cy + r.amp * Math.sin(ph) + r.amp * 0.4 * Math.sin(x * r.k * 2.1 - t * r.w * 0.7 + r.ph);
            const wd = r.width * Math.sin(x * 0.0038 + t * 0.25 + r.ph);
            const y = yc + o * wd;
            if (x === -10) g.moveTo(x, y); else g.lineTo(x, y);
          }
          g.stroke();
        }
      }
      g.globalAlpha = 1;
    }
  }

  /* ── Field scenes (pitch) ──────────────────────────────
     Plants, soil, pipe and water drawn out of one fine dot grid, the same
     way the logo emerges from the noosphere field. data-mode:
       trouble  one plant drowning over a cracked joint, one dying of thirst
       healthy  both plants watered, water pulses reach every root
       buried   a buried line under mulch, the leak spreading out of sight  */
  const SC = { air: '#9EA8F0', white: '#EEF0FF', cyan: '#7FE3E8', dawn: '#F2B8A2', violet: '#B7A8FF' };
  const SC_KEYS = Object.keys(SC);

  function bez(p0, p1, p2, p3, u) {
    const v = 1 - u;
    return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
            v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]];
  }
  // A young plant: curved stem, alternating ovate leaves, a few roots.
  function makePlant(x, gy, h, dry) {
    const stem = dry
      ? [[x, gy], [x - 2, gy - h * 0.72], [x + h * 0.1, gy - h * 0.96], [x + h * 0.3, gy - h * 0.72]]
      : [[x, gy], [x - 6, gy - h * 0.4], [x + 8, gy - h * 0.7], [x + 2, gy - h]];
    const sp = new Path2D();
    sp.moveTo(...stem[0]); sp.bezierCurveTo(...stem[1], ...stem[2], ...stem[3]);
    const leaves = new Path2D();
    const leaf = (len, w) => {
      const p = new Path2D();
      p.moveTo(0, 0);
      p.bezierCurveTo(len * 0.22, -w, len * 0.72, -w * 0.95, len, -w * 0.08);
      p.bezierCurveTo(len * 0.7, w * 0.62, len * 0.25, w * 0.72, 0, 0);
      return p;
    };
    const spots = dry ? [0.36, 0.52, 0.66, 0.8, 0.93] : [0.34, 0.5, 0.64, 0.78, 0.9];
    spots.forEach((f, i) => {
      const [lx, ly] = bez(...stem, f), side = i % 2 ? -1 : 1;
      const len = h * (0.44 - f * 0.22) * (dry ? 0.78 : 1), w = len * (dry ? 0.26 : 0.3);
      const ang = dry ? (side > 0 ? 72 : 108) : (side > 0 ? -30 - f * 15 : 210 + f * 15);
      leaves.addPath(leaf(len, w), new DOMMatrix().translate(lx, ly).rotate(ang));
    });
    // two small leaves at the tip
    const [tx, ty] = stem[3];
    const tipA = dry ? 80 : -65, tipB = dry ? 100 : -115;
    leaves.addPath(leaf(h * 0.14, h * 0.05), new DOMMatrix().translate(tx, ty).rotate(tipA));
    leaves.addPath(leaf(h * 0.12, h * 0.045), new DOMMatrix().translate(tx, ty).rotate(tipB));
    const roots = new Path2D();
    [[-0.22, 0.2], [-0.08, 0.3], [0.06, 0.32], [0.2, 0.18], [0.12, 0.1]].forEach(([dx, dy]) => {
      roots.moveTo(x, gy); roots.quadraticCurveTo(x + dx * h * 0.3, gy + dy * h * 0.55, x + dx * h, gy + dy * h);
    });
    return { x, top: gy - h, h, sp, leaves, roots, dry };
  }

  class Scene {
    constructor(canvas) {
      this.g = setupCanvas(canvas);
      const mode = this.mode = canvas.dataset.mode || 'trouble';
      const gap = this.gap = 6;
      if (mode === 'buried') {
        this.gy = 318; this.py = 410; this.pipeEnd = W;
        this.plants = [70, 190, 310, 430, 550, 670, 790, 910].map((x) => makePlant(x, this.gy, 62, false));
        this.crack = [620, this.py]; this.blobMax = 78;
      } else {
        const healthy = mode === 'healthy';
        this.gy = healthy ? 372 : 352; this.py = this.gy + 62; this.pipeEnd = 800;
        const h = healthy ? 205 : 250;
        this.plants = [makePlant(300, this.gy, h, false), makePlant(660, this.gy, h, !healthy)];
        this.crack = [318, this.py]; this.blobMax = healthy ? 0 : 118;
      }
      if (canvas.hasAttribute('data-noplants')) this.plants = [];
      // Classify every dot once.
      const off = document.createElement('canvas').getContext('2d');
      const d = this.dots = [];
      for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) {
        let k = 'air', pi = -1;
        if (Math.abs(y - this.gy) <= gap / 2) k = 'ground';
        else if (y < this.gy) {
          for (let i = 0; i < this.plants.length; i++) {
            const p = this.plants[i];
            off.lineWidth = mode === 'buried' ? 4 : 8;
            if (off.isPointInPath(p.leaves, x, y) || off.isPointInStroke(p.sp, x, y)) { k = 'plant'; pi = i; break; }
          }
        } else {
          off.lineWidth = 5;
          if (Math.abs(y - this.py) <= gap * 0.8 && x < this.pipeEnd) k = 'pipe';
          else if (mode === 'buried' && y < this.gy + 16) k = 'mulch';
          else {
            k = 'soil';
            for (let i = 0; i < this.plants.length; i++) if (off.isPointInStroke(this.plants[i].roots, x, y)) { k = 'root'; pi = i; break; }
          }
        }
        d.push({ x, y, k, pi, r: Math.random() });
      }
      this.labelled = canvas.parentElement;
    }

    enter(t, instant) { this.t0 = instant ? -1e9 : t; }

    draw(t) {
      const g = this.g, a = t - this.t0, mode = this.mode;
      g.clearRect(0, 0, W, H);
      const B = 6, buckets = {};
      SC_KEYS.forEach((c) => { buckets[c] = Array.from({ length: B }, () => new Path2D()); });
      const put = (c, al, x, y, r) => {
        if (al <= 0.01 || r <= 0) return;
        const p = buckets[c][Math.min(B - 1, Math.floor(clamp01(al) * B))];
        p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU);
      };
      // Water spreading from the crack (grows once after the slide opens).
      const R = this.blobMax * easeOut(clamp01((a - 0.4) / 3.2)) * (1 + 0.04 * Math.sin(t * 1.3));
      const [cx, cy] = this.crack;
      // Pool on the surface once the water reaches it (trouble only).
      const poolW = mode === 'trouble' ? clamp01((R - (cy - this.gy) + 10) / 50) : 0;
      // Pulses of water along the pipe.
      const pulses = [];
      for (let k = 0; k < 6; k++) pulses.push(((t * 150) + k * 160) % (this.pipeEnd + 160) - 40);
      const stopAt = mode === 'trouble' ? cx : this.pipeEnd;
      const grow = (p) => clamp01((a * 1.1 - (this.gy - p.y) / (this.plants[p.pi] ? this.plants[p.pi].h : 1) * 0.6 - 0.1) / 0.5);

      for (const p of this.d || this.dots) {
        const br = 0.5 + 0.5 * Math.sin(t * 0.9 + p.x * 0.03 + p.y * 0.02 + p.r * 6);
        switch (p.k) {
          case 'air': {
            const dx = (p.x - cx) / 140, dy = (p.y - this.gy) / 9;
            if (poolW > 0 && p.y > this.gy - 12 && dx * dx + dy * dy < poolW) { put('cyan', 0.55 + 0.3 * br, p.x, p.y, 1.5); break; }
            put('air', 0.05 + 0.06 * br, p.x, p.y, 0.8);
            break;
          }
          case 'ground': put('white', 0.32 + 0.1 * br, p.x, p.y, 1.2); break;
          case 'mulch': put('dawn', 0.22 + 0.12 * p.r, p.x, p.y, 1.3 + p.r * 0.6); break;
          case 'pipe': {
            let boost = 0;
            for (const q of pulses) if (q < stopAt && Math.abs(p.x - q) < 14) boost = Math.max(boost, 1 - Math.abs(p.x - q) / 14);
            if (boost > 0) put('cyan', 0.5 + 0.5 * boost, p.x, p.y, 1.5 + boost);
            else put('white', p.x > stopAt && mode === 'trouble' ? 0.22 : 0.42, p.x, p.y, 1.5);
            break;
          }
          case 'soil': case 'root': {
            const dd = Math.hypot(p.x - cx, p.y - cy), wet = R > 0 ? clamp01(1 - dd / R) : 0;
            let w = wet;
            if (mode === 'healthy') {
              for (const pl of this.plants) { const d2 = Math.hypot(p.x - pl.x, p.y - (this.gy + 34)); w = Math.max(w, clamp01(1 - d2 / 46) * (0.7 + 0.3 * br)); }
            }
            if (p.k === 'root') {
              const rot = mode === 'trouble' && p.pi === 0, dry = mode === 'trouble' && p.pi === 1;
              put(rot ? 'violet' : dry ? 'dawn' : 'cyan', rot ? 0.45 : dry ? 0.35 : 0.75 + 0.2 * br, p.x, p.y, 1.6);
            } else if (w > 0.02) put('cyan', 0.18 + 0.6 * w * (0.75 + 0.25 * br), p.x, p.y, 1 + 1.1 * w);
            else put('violet', 0.1 + 0.06 * br, p.x, p.y, 0.95);
            break;
          }
          case 'plant': {
            const pl = this.plants[p.pi], gr = mode === 'buried' ? 1 : grow(p);
            if (pl.dry) {
              if (p.r < 0.12) break; // a few leaves' dots already lost
              put('dawn', (0.5 + 0.35 * br) * gr, p.x, p.y, 1.55);
            } else put(mode === 'buried' ? 'cyan' : 'white', (0.72 + 0.25 * br) * gr, p.x, p.y, mode === 'buried' ? 1.4 : 1.8);
            break;
          }
        }
      }
      // Pin on the found leak (healthy mode).
      if (mode === 'healthy') {
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
        g.fillStyle = '#7FE3E8'; g.globalAlpha = 0.25 + 0.2 * pulse;
        g.beginPath(); g.arc(cx, cy, 9 + 3 * pulse, 0, TAU); g.fill();
      }
      for (const c of SC_KEYS) {
        g.fillStyle = SC[c];
        for (let b = 0; b < B; b++) { g.globalAlpha = (b + 0.5) / B; g.fill(buckets[c][b]); }
      }
      g.globalAlpha = 1;
    }
  }

  /* ── Travelling light ──────────────────────────────────
     A light leaves the sensor and runs back along the pipe, the way time
     reversal sends the recorded wave back, and stops on the leak. */
  class Travel {
    constructor(svg) {
      this.svg = svg;
      this.path = svg.querySelector('.travel__pipe');
      this.trail = svg.querySelector('.travel__trail');
      this.lit = svg.querySelector('.travel__lit');
      this.head = svg.querySelector('.travel__head');
      this.pin = svg.querySelector('.travel__pin');
      this.label = svg.parentElement.querySelector('.travel__label--leak');
      this.len = this.path.getTotalLength();
      this.stop = this.len * Number(svg.dataset.stop || 0.6);
      const p = this.path.getPointAtLength(this.stop);
      this.pin.setAttribute('transform', `translate(${p.x} ${p.y})`);
      this.label.style.left = (p.x + 34) + 'px'; this.label.style.top = (p.y - 70) + 'px';
      this.lit.style.strokeDasharray = `${this.stop} ${this.len}`;
      this.trail.style.strokeDasharray = `0 ${this.len * 2}`;
    }
    enter(t, instant) {
      this.t0 = instant ? -1e9 : t;
      this.pin.classList.remove('hit');
      this.done = false;
    }
    draw(t) {
      if (this.done) return;
      const DELAY = 0.7, DUR = 2.2, TRAIL = 220;
      const p = easeInOut(clamp01((t - this.t0 - DELAY) / DUR)), s = p * this.stop;
      const seg = Math.min(TRAIL, s) * (1 - clamp01((t - this.t0 - DELAY - DUR) / 0.6));
      this.trail.style.strokeDasharray = `${seg} ${this.len * 2}`;
      this.trail.style.strokeDashoffset = String(-(s - seg));
      this.lit.style.strokeDashoffset = String(this.stop - s);
      const h = this.path.getPointAtLength(s);
      this.head.setAttribute('cx', h.x); this.head.setAttribute('cy', h.y);
      this.head.style.opacity = p > 0 && p < 1 ? 1 : 0;
      this.pin.style.opacity = p >= 1 ? 1 : 0;
      this.label.style.opacity = p >= 1 ? 1 : 0;
      if (p >= 1 && !this.pin.classList.contains('hit')) this.pin.classList.add('hit');
      if (seg === 0 && p >= 1) this.done = true;
    }
  }

  /* ── Count-up numbers ──────────────────────────────── */
  class Counter {
    constructor(el) {
      this.el = el;
      this.to = Number(el.dataset.count);
      this.from = Number(el.dataset.from || 0);
      this.dec = Number(el.dataset.dec || 0);
      this.suffix = el.dataset.suffix || '';
      this.fmt = new Intl.NumberFormat('en-US', { minimumFractionDigits: this.dec, maximumFractionDigits: this.dec });
      // Reserve the final width so the layout doesn't shift while counting.
      el.style.display = 'inline-block'; el.style.textAlign = 'left';
    }
    enter(t, instant) {
      this.el.style.minWidth = '';
      this.el.style.minWidth = this.el.getBoundingClientRect().width / currentScale() + 'px';
      this.t0 = instant ? -1e9 : t + (Number(this.el.closest('[style*="--d"]')?.style.getPropertyValue('--d').replace('s', '')) || 0);
      this.draw(t);
    }
    draw(t) {
      const p = easeOut(clamp01((t - this.t0) / 1.4));
      this.el.textContent = this.fmt.format(this.from + (this.to - this.from) * p) + this.suffix;
    }
  }

  /* ── Stage ─────────────────────────────────────────────── */
  const stage = document.querySelector('.stage');
  const canvas = stage.querySelector('.canvas');
  const slides = Array.from(canvas.querySelectorAll(':scope > .slide'));
  const drawables = new Map(slides.map((s) => [s, [
    ...Array.from(s.querySelectorAll('canvas.field'), (c) => new Field(c)),
    ...Array.from(s.querySelectorAll('canvas.planet'), (c) => new Planet(c)),
    ...Array.from(s.querySelectorAll('canvas.ribbons'), (c) => new Ribbons(c)),
    ...Array.from(s.querySelectorAll('canvas.scene'), (c) => new Scene(c)),
    ...Array.from(s.querySelectorAll('svg.travel'), (c) => new Travel(c)),
    ...Array.from(s.querySelectorAll('[data-count]'), (c) => new Counter(c)),
  ]]));
  const overlay = document.querySelector('.overlay');
  const curEl = overlay.querySelector('.cur');
  overlay.querySelector('.total').textContent = slides.length;

  let index = 0, scale = 1;
  const currentScale = () => scale;
  const now = () => performance.now() / 1000;
  const drawSlide = (s, t = now()) => drawables.get(s).forEach((d) => d.draw(t));

  // Pin the alert cards on the community slide to their farms on the planet.
  slides.forEach((s) => {
    const planet = drawables.get(s).find((d) => d instanceof Planet);
    if (!planet) return;
    s.querySelectorAll('.alert').forEach((a) => {
      const [lon, lat] = a.dataset.site.split(',').map(Number), p = planet.project(lon, lat);
      a.style.left = p.x * 2 + 'px'; a.style.top = p.y * 2 + 'px';
      a.style.setProperty('--up', a.dataset.up + 'px');
    });
  });

  function enterSlide(s, t, instant) {
    s.classList.remove('is-in');
    void s.offsetWidth; // restart the CSS entrance animations
    s.classList.add('is-in');
    drawables.get(s).forEach((d) => d.enter && d.enter(t, instant));
    drawSlide(s, t);
    s.querySelectorAll('video').forEach((v) => { v.currentTime = 0; v.play().catch(() => {}); });
  }

  /* Speaker notes (press N): the current slide's script, what comes next,
     and a timer that starts on the first slide change. */
  const notes = document.createElement('aside');
  notes.className = 'notes';
  notes.innerHTML = '<div class="notes__head"><span class="notes__time">0:00</span><span class="notes__next"></span></div><div class="notes__body"></div>';
  document.body.appendChild(notes);
  let talkStart = null;
  function renderNotes() {
    const s = slides[index], nx = slides[index + 1];
    notes.querySelector('.notes__body').textContent = s.dataset.notes || '';
    notes.querySelector('.notes__next').textContent = nx ? 'Next: ' + (nx.dataset.label || '') : 'End';
  }
  setInterval(() => {
    if (talkStart === null) return;
    const sec = Math.floor((Date.now() - talkStart) / 1000);
    notes.querySelector('.notes__time').textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }, 500);

  function fit() {
    scale = Math.min(window.innerWidth / DESIGN_W, window.innerHeight / DESIGN_H);
    canvas.style.transform = `scale(${scale})`;
  }

  function go(n, { flash = true } = {}) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    const changed = n !== index || !slides[n].hasAttribute('data-active');
    index = n;
    slides.forEach((s, i) => s.toggleAttribute('data-active', i === n));
    curEl.textContent = n + 1;
    history.replaceState(null, '', '#' + (n + 1));
    if (changed) {
      slides.forEach((s, i) => { if (i !== n) s.querySelectorAll('video').forEach((v) => v.pause()); });
      if (talkStart === null && flash) talkStart = Date.now();
      enterSlide(slides[n], now(), reduceMotion);
    }
    renderNotes();
    if (flash) flashOverlay();
  }

  let hideTimer = null, overlayHover = false;
  function flashOverlay() {
    overlay.setAttribute('data-visible', '');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { if (!overlayHover) overlay.removeAttribute('data-visible'); }, 1800);
  }
  overlay.addEventListener('mouseenter', () => { overlayHover = true; overlay.setAttribute('data-visible', ''); });
  overlay.addEventListener('mouseleave', () => { overlayHover = false; flashOverlay(); });
  overlay.querySelector('.prev').addEventListener('click', () => go(index - 1));
  overlay.querySelector('.next').addEventListener('click', () => go(index + 1));
  overlay.querySelector('.reset').addEventListener('click', () => go(0));
  window.addEventListener('mousemove', flashOverlay);

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ') go(index + 1);
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp') go(index - 1);
    else if (k === 'Home') go(0);
    else if (k === 'End') go(slides.length - 1);
    else if (k === 'r' || k === 'R') { talkStart = null; notes.querySelector('.notes__time').textContent = '0:00'; go(0); }
    else if (k === 'n' || k === 'N') notes.toggleAttribute('data-open');
    else if (/^[1-9]$/.test(k)) go(Number(k) - 1);
    else return;
    e.preventDefault();
  });

  // Touch: tap the left/right half of the screen to go back/forward.
  stage.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'touch' || e.target.closest('a,button')) return;
    go(index + (e.clientX < window.innerWidth / 2 ? -1 : 1));
  });

  window.addEventListener('resize', fit);
  window.addEventListener('hashchange', () => {
    const n = parseInt(location.hash.slice(1), 10) - 1;
    if (n >= 0 && n !== index) go(n);
  });
  // Printing shows every slide in its finished state.
  window.addEventListener('beforeprint', () => { const t = now(); slides.forEach((s) => enterSlide(s, t, true)); });
  window.addEventListener('afterprint', () => { const t = now(); slides.forEach((s, i) => { if (i !== index) s.classList.remove('is-in'); }); enterSlide(slides[index], t, false); });

  /* ── Animation: only the visible slide, ~30 fps, paused when hidden ── */
  function loop() {
    let prev = 0, last = 0;
    const frame = (ms) => {
      last = ms;
      if (ms - prev > 33 && !document.hidden) { prev = ms; drawSlide(slides[index]); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    // Keeps drawing when rAF is throttled (e.g. an unfocused window that is still on screen).
    setInterval(() => { if (performance.now() - last > 800) drawSlide(slides[index]); }, 1000);
  }

  /* ── Boot: hold the first paint for webfonts (capped at 2 s) ── */
  fit();
  const t0 = now();
  slides.forEach((s) => { drawables.get(s).forEach((d) => d.enter && d.enter(t0, true)); drawSlide(s, t0); }); // first frames everywhere
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 2000))])
    .then(() => {
      stage.removeAttribute('data-fonts-pending');
      const start = parseInt((location.hash || '').slice(1), 10) - 1;
      slides.forEach((s) => s.removeAttribute('data-active'));
      go(start >= 0 && start < slides.length ? start : 0, { flash: false });
    });
  if (!reduceMotion) loop();
})();
