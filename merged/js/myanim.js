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


  const items = [];
  document.querySelectorAll('canvas.myfield').forEach((c) => items.push({ el: c, d: new Field(c) }));
  document.querySelectorAll('svg.travel').forEach((s) => items.push({ el: s, d: new Travel(s) }));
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
