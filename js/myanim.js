/* Two of the HydroPin pitch's animations, inside the merged deck:
   - canvas.myfield[data-logo][data-assemble]: the mark's dots fly in and assemble
   - svg.travel: a light runs back along the pipe and stops on the leak
   Each runs while its element is revealed (.on) on the active slide. */
(() => {
  'use strict';
  const W = 960, H = 540, TAU = Math.PI * 2;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);
  const easeInOut = (p) => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const setupCanvas = (c) => { c.width = W; c.height = H; return c.getContext('2d'); };
  const LOGO_BODY = 'M36 41A11 11 0 0 0 36 63H220A11 11 0 0 0 220 41ZM114.67 52L76.03 108.39A63 63 0 1 0 179.97 108.39L141.33 52ZM128 71.46L161.82 120.83A41 41 0 1 1 94.18 120.83Z';
  const LOGO_PIN = 'M109 144A19 19 0 1 0 147 144A19 19 0 1 0 109 144Z';
  const PIN_CX = 128, PIN_CY = 144 - 34;
  class Field {
    constructor(canvas) {
      const l = canvas.dataset.logo;
      if (l) { const [x, y, s] = l.split(',').map(Number); this.logo = { x, y, s }; }
      this.assemble = canvas.hasAttribute('data-assemble');
      this.noBg = canvas.hasAttribute('data-nobg');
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
        if (this.noBg) continue;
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
      const gap = this.gap = Number(canvas.dataset.gap || 6);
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

  const items = [];
  document.querySelectorAll('canvas.myfield').forEach((c) => items.push({ el: c, d: new Field(c) }));
  document.querySelectorAll('svg.travel').forEach((s) => items.push({ el: s, d: new Travel(s) }));
  document.querySelectorAll('canvas.scene').forEach((c) => items.push({ el: c, d: new Scene(c) }));
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = () => {
    const t = performance.now() / 1000;
    for (const it of items) {
      const slide = it.el.closest('.slide');
      const live = slide.classList.contains('active') && (!it.el.classList.contains('r') || it.el.classList.contains('on'));
      if (live && !it.live) it.d.enter(t, reduced);
      it.live = live;
      if (live) it.d.draw(t);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
