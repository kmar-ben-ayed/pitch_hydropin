/* Our globe for the SDG slide: the Mediterranean in dots, Tunisia pulsing,
   farms lighting up, a violet-to-cyan rim. It fades in over the dot planet
   once her dots have formed it, and only draws while its slide is active. */
(() => {
  'use strict';
  const W = 960, H = 540, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const setupCanvas = (c) => { c.width = W; c.height = H; return c.getContext('2d'); };
  const LAND = [
    // North Africa
    [[-17, 21], [-17, 28], [-10, 30], [-9.6, 33], [-6, 35.8], [-2, 35.1], [3, 36.8], [8, 36.9], [10.3, 37.3], [11.1, 36.8], [10.4, 35.6], [11.1, 34.6], [10.1, 33.8], [11.5, 33.1], [15.2, 32.3], [19, 30.3], [20.1, 31.2], [20.1, 32.4], [22.5, 32.8], [25.1, 31.6], [29, 30.9], [32.3, 31.3], [34.2, 31.3], [34.9, 29.5], [33, 27.5], [35.7, 23], [38, 18], [43, 12], [51, 11.5], [47, 5], [43.5, 2], [41, -1.5], [39.5, -5], [40.5, -10.5], [40.5, -15], [35.5, -21], [35.4, -24], [32.8, -26], [30, -31], [25.6, -34], [20, -34.8], [18.5, -34.3], [18, -31], [15.5, -27], [14.5, -22.5], [12, -17], [13.5, -11], [12, -5], [9, -1], [9.5, 3], [8.5, 4.5], [2, 6], [-4, 5], [-8, 4.5], [-12, 8], [-17, 14]],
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
    // Further away, only seen on the full globe
    [[44, -25], [47, -25], [50, -15], [49, -12], [44, -16]],
    [[60, 68], [75, 72], [100, 77], [130, 72], [140, 60], [135, 45], [122, 40], [121, 31], [117, 24], [108, 21], [105, 9], [100, 13], [98, 16], [94, 18], [92, 22], [88, 22], [80, 15], [77, 8], [73, 17], [72, 21], [67, 25], [61, 25], [57, 27], [54, 37], [50, 37], [48, 38], [44, 40], [48, 45], [60, 45]],
    [[-80, 10], [-72, 12], [-62, 11], [-52, 5], [-50, 0], [-44, -2], [-35, -5], [-37, -12], [-40, -20], [-48, -26], [-53, -34], [-58, -38], [-65, -41], [-68, -52], [-72, -50], [-73, -40], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 1], [-77, 8]],
    [[-165, 60], [-140, 70], [-95, 72], [-80, 63], [-65, 60], [-55, 52], [-66, 44], [-76, 35], [-81, 25], [-81, 31], [-90, 29], [-97, 26], [-105, 20], [-95, 16], [-85, 12], [-78, 8], [-83, 8], [-92, 14], [-105, 22], [-117, 32], [-124, 40], [-125, 49], [-135, 58]],
    [[-50, 60], [-42, 60], [-20, 70], [-18, 80], [-60, 82], [-73, 77], [-55, 68]],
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
      this.full = canvas.dataset.full != null;
      if (this.full) {
        // The whole globe, centred on the Mediterranean, with room for its glow.
        this.R = 205; this.cx = W / 2; this.cy = H / 2;
        this.lat0 = 24 * DEG; this.lon0 = 16 * DEG;
      } else {
        this.R = 760; this.cx = W / 2; this.cy = H + 470 + Number(canvas.dataset.lower || 0);
        this.lat0 = -14 * DEG; this.lon0 = 12 * DEG;
      }
      // Land dots, evenly spaced on the sphere.
      this.dots = [];
      const S = this.full ? 1.7 : 1.25, L0 = this.full ? -60 : 10, L1 = this.full ? 82 : 78;
      for (let lat = L0; lat <= L1; lat += S) {
        const step = S / Math.cos(lat * DEG);
        for (let lon = this.full ? -180 : -30; lon <= (this.full ? 180 : 70); lon += step) {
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

    enter(t, instant) { this.pins.length = 0; this.k = 0; this.t0 = instant ? -1e9 : t; this.next = t + (instant ? 0 : 2.6); }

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
      const HR = this.full ? R * 0.3 : 90;
      const halo = g.createRadialGradient(cx, cy, R, cx, cy, R + HR);
      halo.addColorStop(0, 'rgba(138,92,255,.42)'); halo.addColorStop(.35, 'rgba(91,124,255,.14)'); halo.addColorStop(1, 'rgba(91,124,255,0)');
      // The globe assembles: dots gather first, then the body, glow and rim fade in.
      const a0 = t - (this.t0 || 0), shell = clamp01((a0 - 0.9) / 1.3);
      g.globalAlpha = shell; g.fillStyle = halo;
      g.beginPath(); g.arc(cx, cy, R + HR, 0, TAU); g.arc(cx, cy, R, 0, TAU, true); g.fill();

      // Sphere body: dark core, violet glow toward the edge
      const body = g.createRadialGradient(cx, cy - R * 0.08, R * 0.55, cx, cy, R);
      body.addColorStop(0, '#070A1F'); body.addColorStop(.8, '#120F3A'); body.addColorStop(.96, '#3A2A8C'); body.addColorStop(1, '#8A6CFF');
      g.globalAlpha = shell; g.fillStyle = body; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); g.globalAlpha = 1;

      // Land dots, fading toward the limb, breathing gently
      const land = g.createLinearGradient(0, cy - R, 0, this.full ? cy + R : H);
      land.addColorStop(0, '#B7A8FF'); land.addColorStop(.5, '#9EB8FF'); land.addColorStop(1, '#7FE3E8');
      g.fillStyle = land;
      const B = 5, buckets = Array.from({ length: B }, () => new Path2D());
      for (let i = 0; i < this.dots.length; i += 4) {
        const ph = this.dots[i + 3], z = this.dots[i + 2];
        const q = clamp01((a0 - (ph / TAU) * 0.9) / 1.4), e = 1 - Math.pow(1 - q, 3);
        const fs = this.full ? 0.6 : 1, fx = fs * Math.cos(ph * 7.3) * (260 + 200 * Math.sin(ph * 3.1) ** 2), fy = fs * (-Math.abs(Math.sin(ph * 5.7)) * 420 - 60);
        const x = this.dots[i] + fx * (1 - e), y = this.dots[i + 1] + fy * (1 - e);
        const tw = 0.5 + 0.5 * Math.sin(t * 0.7 + ph + x * 0.01);
        const al = clamp01(0.2 + z * 0.9) * (0.65 + 0.35 * tw) * (0.25 + 0.75 * e);
        const r = 1.3 + z * 1.1;
        const bi = Math.min(B - 1, Math.floor(al * B));
        buckets[bi].moveTo(x + r, y); buckets[bi].arc(x, y, r, 0, TAU);
      }
      for (let b = 0; b < B; b++) { g.globalAlpha = (b + 0.5) / B; g.fill(buckets[b]); }

      // Rim: violet on the left fading into cyan on the right
      const rim = g.createLinearGradient(0, 0, W, 0);
      rim.addColorStop(0, '#8A5CFF'); rim.addColorStop(.5, '#B7A8FF'); rim.addColorStop(1, '#7FE3E8');
      g.globalAlpha = shell; g.strokeStyle = rim; g.lineWidth = 2.2;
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
          const rr = (a - k * 0.4) * (this.full ? 14 : 22); if (rr <= 0) continue;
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


  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('canvas.myplanet').forEach((c) => {
    const pl = new Planet(c), slide = c.closest('.slide');
    // Alert cards pinned to farms on the globe (canvas units -> slide pixels)
    slide.querySelectorAll('.palert').forEach((a) => {
      const [lon, lat] = a.dataset.site.split(',').map(Number), pt = pl.project(lon, lat);
      const k = c.offsetWidth / 960;
      a.style.left = (c.offsetLeft + pt.x * k) + 'px'; a.style.top = (c.offsetTop + pt.y * k) + 'px';
      a.style.setProperty('--up', a.dataset.up + 'px');
    });
    let on = false;
    const frame = () => {
      const active = slide.classList.contains('active') && (!c.classList.contains('r') || c.classList.contains('on'));
      if (active && !on) pl.enter(performance.now() / 1000, reduced);
      on = active;
      if (active) pl.draw(performance.now() / 1000);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
})();
