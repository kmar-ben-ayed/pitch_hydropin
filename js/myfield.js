/* The HydroPin noosphere background, behind the whole deck: a field of dots
   breathing in two interfering waves, violet at the top to cyan at the bottom.
   Every few seconds a cyan pin drops and a ripple brightens the dots it
   passes. Same drawing as the HydroPin pitch's background, at ~30 fps. */
(() => {
  'use strict';
  const c = document.getElementById('bgfield');
  if (!c) return;
  const W = 960, H = 540, TAU = Math.PI * 2, GAP = 40; // wide spacing: no dense dot clusters
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#B7A8FF'); grad.addColorStop(.55, '#8FB4FF'); grad.addColorStop(1, '#7FE3E8');
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pins = [];
  let next = 0;
  // HP.bgLevel (0..1, set per slide by the deck) shrinks and fades the field
  // where the slide carries its own dots; the level eases so slides cross-fade.
  const HP = (window.HP = window.HP || {});
  let lvl = HP.bgLevel != null ? HP.bgLevel : 1, lastT = 0;

  function draw(t) {
    const to = HP.bgLevel != null ? HP.bgLevel : 1;
    lvl += (to - lvl) * Math.min(1, Math.max(0, t - lastT) * 2.5);
    lastT = t;
    const sizeK = 0.4 + 0.6 * lvl, alphaK = 0.3 + 0.7 * lvl, boostK = lvl * lvl;
    g.clearRect(0, 0, W, H);
    if (t > next) {
      pins.push({ x: W * (0.1 + Math.random() * 0.8), y: H * (0.12 + Math.random() * 0.76), t0: t });
      next = t + 3.4;
    }
    while (pins.length && t - pins[0].t0 > 7) pins.shift();
    const B = 6, buckets = Array.from({ length: B }, () => new Path2D());
    for (let y = GAP / 2; y < H; y += GAP) for (let x = GAP / 2; x < W; x += GAP) {
      let v = Math.sin(x * 0.022 + t * 0.55) * Math.sin(y * 0.032 - t * 0.35) + 0.6 * Math.sin((x + y * 1.4) * 0.012 + t * 0.8);
      v = (v + 1.6) / 3.2;
      let boost = 0;
      for (const p of pins) {
        const a = t - p.t0, rr = a * 75, dx = x - p.x, dy = y - p.y;
        if (Math.abs(dx) > rr + 20 || Math.abs(dy) > rr + 20) continue;
        const k = Math.abs(Math.sqrt(dx * dx + dy * dy) - rr);
        if (k < 18) boost += (1 - k / 18) * Math.max(0, 1 - a / 7);
      }
      boost *= boostK;
      const al = Math.min(1, 0.12 + v * 0.28 + boost * 0.7) * alphaK;
      const bi = Math.min(B - 1, Math.floor(al * B));
      const r = (0.35 + v * 0.75 + boost * 1.3) * GAP / 12 * sizeK;
      buckets[bi].moveTo(x + r, y); buckets[bi].arc(x, y, r, 0, TAU);
    }
    g.fillStyle = grad;
    for (let b = 0; b < B; b++) { g.globalAlpha = (b + 0.5) / B; g.fill(buckets[b]); }
    g.fillStyle = '#7FE3E8';
    for (const p of pins) {
      const a = Math.max(0, t - p.t0), life = Math.max(0, 1 - a / 7), dr = Math.min(1, a / 0.35);
      g.globalAlpha = life * boostK; g.beginPath(); g.arc(p.x, p.y, 2.6 * dr, 0, TAU); g.fill();
      g.globalAlpha = life * 0.3 * boostK; g.beginPath(); g.arc(p.x, p.y, 8 * dr, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }

  let prev = 0;
  const frame = (ms) => {
    if (ms - prev > 33 && !document.hidden) { prev = ms; draw(performance.now() / 1000); }
    if (!reduced) requestAnimationFrame(frame);
  };
  draw(performance.now() / 1000);
  if (!reduced) requestAnimationFrame(frame);
})();
