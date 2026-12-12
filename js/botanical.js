/* HydroPin botanical plates: large-leaved plants drawn as SVG, in the deck's
   palette. Leaves are two-tone blades with a midrib and lateral veins; on a
   healthy plant the veins carry light like water. Markup:

     <svg class="botanical" viewBox="0 0 1920 1080">
       <g data-plant="x,groundY,height,kind,seed" [data-reflect] [data-pool] [data-dry] [data-roots="depth"]></g>
     </svg>

   kind: lush (healthy), flood (sickly, standing in water), wilted (dry). */
(() => {
  'use strict';
  const D = Math.PI / 180;
  const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const f = (n) => Math.round(n * 10) / 10;

  const PAL = {
    lush:   { a: '#081F2A', b: '#0F4450', c: '#1D7C82', d: '#0C3340', vein: '#7FE3E8', rim: '#7FE3E8', stem: '#2B8A8F', flow: true },
    flood:  { a: '#0C2228', b: '#24493F', c: '#7C8C56', d: '#163830', vein: '#B7A8FF', rim: '#B9C98A', stem: '#4E7A62', flow: false },
    wilted: { a: '#1E1412', b: '#4A2F27', c: '#A0705A', d: '#33221E', vein: '#F2B8A2', rim: '#F2B8A2', stem: '#8A5E4C', flow: false },
  };

  // One blade in local coordinates: attached at (0,0), tip at (0,L).
  let lid = 0;
  function leaf(L, W, pal, id, brown, shade) {
    const cid = id + '-c' + (lid++);
    const R = `M0 ${f(-.04 * L)}C${f(.18 * W)} ${f(-.26 * L)} ${f(.52 * W)} ${f(-.24 * L)} ${f(.52 * W)} ${f(.12 * L)}C${f(.52 * W)} ${f(.45 * L)} ${f(.2 * W)} ${f(.75 * L)} 0 ${f(L)}Q${f(.02 * W)} ${f(.5 * L)} 0 ${f(-.04 * L)}Z`;
    const Lh = `M0 ${f(-.04 * L)}C${f(-.18 * W)} ${f(-.26 * L)} ${f(-.52 * W)} ${f(-.24 * L)} ${f(-.52 * W)} ${f(.12 * L)}C${f(-.52 * W)} ${f(.45 * L)} ${f(-.2 * W)} ${f(.75 * L)} 0 ${f(L)}Q${f(.02 * W)} ${f(.5 * L)} 0 ${f(-.04 * L)}Z`;
    const outline = `M0 ${f(-.04 * L)}C${f(.18 * W)} ${f(-.26 * L)} ${f(.52 * W)} ${f(-.24 * L)} ${f(.52 * W)} ${f(.12 * L)}C${f(.52 * W)} ${f(.45 * L)} ${f(.2 * W)} ${f(.75 * L)} 0 ${f(L)}C${f(-.2 * W)} ${f(.75 * L)} ${f(-.52 * W)} ${f(.45 * L)} ${f(-.52 * W)} ${f(.12 * L)}C${f(-.52 * W)} ${f(-.24 * L)} ${f(-.18 * W)} ${f(-.26 * L)} 0 ${f(-.04 * L)}Z`;
    let veins = `M0 ${f(-.02 * L)}Q${f(.02 * W)} ${f(.5 * L)} 0 ${f(.97 * L)}`;
    for (let i = 0; i < 6; i++) {
      const u = 0.06 + i * 0.13, y0 = u * L;
      const hw = W * 0.52 * Math.sin(Math.PI * Math.min(1, (u + 0.25) / 1.25));
      for (const s of [-1, 1]) veins += `M0 ${f(y0)}Q${f(s * hw * .35)} ${f(y0 + .03 * L)} ${f(s * hw * .86)} ${f(y0 + .17 * L * (1 - u * .4))}`;
    }
    for (const s of [-1, 1]) veins += `M0 ${f(.01 * L)}Q${f(s * .2 * W)} ${f(-.02 * L)} ${f(s * .42 * W)} ${f(-.15 * L)}M0 ${f(.03 * L)}Q${f(s * .25 * W)} ${f(.05 * L)} ${f(s * .46 * W)} ${f(-.02 * L)}`;
    const vw = Math.max(1, .006 * L);
    return `<clipPath id="${cid}"><path d="${outline}"/></clipPath><path d="${Lh}" fill="url(#${id}-L)"/><path d="${R}" fill="url(#${id}-R)"/>`
      + (shade > 0 ? `<path d="${outline}" fill="#020A10" opacity="${f(shade)}"/>` : '')
      + `<g clip-path="url(#${cid})">`
      + (brown ? `<ellipse cx="0" cy="${f(.84 * L)}" rx="${f(.16 * W)}" ry="${f(.13 * L)}" fill="#120A08" opacity=".55"/>` : '')
      + `<path d="${veins}" fill="none" stroke="${pal.vein}" stroke-width="${f(vw * 3.2)}" stroke-linecap="round" opacity=".12"/>`
      + `<path class="${pal.flow ? 'vein-flow' : ''}" d="${veins}" fill="none" stroke="${pal.vein}" stroke-width="${f(vw)}" stroke-linecap="round" opacity="${pal.flow ? .85 : .45}"/></g>`
      + `<path d="${outline}" fill="none" stroke="${pal.rim}" stroke-width="${f(vw * .9)}" opacity=".35"/>`;
  }

  function roots(x, gy, depth, r, color, flow) {
    let d = '';
    for (let i = 0; i < 9; i++) {
      const a = (-70 + 140 * i / 8 + (r() - .5) * 12) * D, len = depth * (.55 + r() * .45);
      const ex = x + Math.sin(a) * len, ey = gy + Math.cos(a) * len;
      d += `M${x} ${gy}Q${f(x + Math.sin(a) * len * .3)} ${f(gy + len * .55)} ${f(ex)} ${f(ey)}`;
      for (let k = 0; k < 3; k++) {
        const t = .35 + k * .2 + r() * .08, bx = x + (ex - x) * t, by = gy + (ey - gy) * t;
        const b = a + (r() > .5 ? 1 : -1) * (30 + r() * 25) * D, bl = len * (.18 + r() * .16);
        d += `M${f(bx)} ${f(by)}Q${f(bx + Math.sin(b) * bl * .5)} ${f(by + bl * .6)} ${f(bx + Math.sin(b) * bl)} ${f(by + Math.cos(b) * bl)}`;
      }
    }
    return `<path class="rootpath" pathLength="1" d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" opacity=".12"/>`
      + `<path class="rootpath ${flow ? 'vein-flow' : ''}" pathLength="1" d="${d}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" opacity="${flow ? .8 : .5}"/>`;
  }

  let uid = 0;
  function build(g, svg) {
    const [x, gy, H, kind, seed] = g.dataset.plant.split(',');
    const X = +x, GY = +gy, Hh = +H, pal = PAL[kind] || PAL.lush, r = rng(+seed || 1), id = 'bp' + (uid++);
    const wilted = kind === 'wilted', small = Hh < 260;
    // gradients: left half darker, right half lit
    const defs = svg.querySelector('defs') || svg.insertBefore(document.createElementNS(svg.namespaceURI, 'defs'), svg.firstChild);
    defs.insertAdjacentHTML('beforeend',
      `<linearGradient id="${id}-L" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.a}"/><stop offset=".55" stop-color="${pal.d}"/><stop offset="1" stop-color="${pal.b}"/></linearGradient>`
      + `<linearGradient id="${id}-R" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${pal.d}"/><stop offset=".5" stop-color="${pal.b}"/><stop offset="1" stop-color="${pal.c}"/></linearGradient>`
      + `<radialGradient id="${id}-sh"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`);

    const n = small ? 3 : 7, items = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), a = (wilted ? -78 + 156 * t : -58 + 116 * t) + (r() - .5) * 10;
      const centre = 1 - Math.abs(t - .5) * 2;
      const hf = (wilted ? .3 + .25 * centre : .55 + .45 * centre) + r() * .06;
      const ax = X + Math.sin(a * D) * Hh * (wilted ? .48 : .36), ay = GY - hf * Hh * (wilted ? .78 : .66);
      const L = Hh * (wilted ? .3 : small ? .3 : .37) * (.82 + .3 * r()), W = L * (wilted ? .5 : small ? .7 : .8);
      let dir;
      if (wilted) dir = (Math.sign(a) || 1) * (150 - Math.abs(a) * .25) + (r() - .5) * 14;
      else dir = a * 1.45 + (r() - .5) * 16;
      const rot = dir + 180; // local +y (tip) to direction: 0 = up
      const c2y = wilted ? ay - Hh * .12 : ay + (GY - ay) * .12;
      const pet = `M${X} ${GY}C${f(X + (ax - X) * .05)} ${f(GY - (GY - ay) * .6)} ${f(ax - (ax - X) * .25)} ${f(c2y)} ${f(ax)} ${f(ay)}`;
      items.push({ ax, ay, L, W, rot, pet, depth: Math.abs(t - .5), brown: wilted && r() > .35 });
    }
    items.sort((p, q) => q.depth - p.depth); // outer leaves behind
    let out = `<ellipse cx="${X}" cy="${GY + 6}" rx="${f(Hh * .55)}" ry="${f(Hh * .06)}" fill="url(#${id}-sh)"/>`;
    if (g.hasAttribute('data-roots')) out += roots(X, GY, +g.dataset.roots, r, kind === 'flood' ? '#B7A8FF' : '#7FE3E8', kind === 'lush');
    let plant = '';
    for (const it of items) plant += `<path d="${it.pet}" fill="none" stroke="#04161C" stroke-width="${small ? 6 : 11}" stroke-linecap="round" opacity=".6"/><path d="${it.pet}" fill="none" stroke="${pal.stem}" stroke-width="${small ? 2.5 : 4.5}" stroke-linecap="round"/>`;
    items.forEach((it, i) => {
      const dur = 5 + r() * 3, del = -r() * 5;
      plant += `<g class="leaf-sway" style="transform-origin:${f(it.ax)}px ${f(it.ay)}px;animation-duration:${f(dur)}s;animation-delay:${f(del)}s"><g transform="translate(${f(it.ax)} ${f(it.ay)}) rotate(${f(it.rot)})">${leaf(it.L, it.W, pal, id, it.brown, it.depth * .55)}</g></g>`;
    });
    const pid = id + '-plant';
    out += `<g id="${pid}" class="plant-grow" style="transform-origin:${X}px ${GY}px">${plant}</g>`;
    if (g.hasAttribute('data-reflect')) {
      defs.insertAdjacentHTML('beforeend', `<linearGradient id="${id}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${id}-m" maskUnits="userSpaceOnUse" x="0" y="${GY}" width="1920" height="${Hh}"><rect x="0" y="${GY}" width="1920" height="${Hh}" fill="url(#${id}-fade)"/></mask>`);
      out = `<g mask="url(#${id}-m)"><use href="#${pid}" transform="translate(0 ${2 * GY}) scale(1 -1)" opacity=".5"/></g>` + out;
    }
    if (g.hasAttribute('data-pool')) {
      defs.insertAdjacentHTML('beforeend', `<radialGradient id="${id}-pool"><stop offset="0" stop-color="#7FE3E8" stop-opacity=".22"/><stop offset=".7" stop-color="#7FE3E8" stop-opacity=".06"/><stop offset="1" stop-color="#7FE3E8" stop-opacity="0"/></radialGradient>`);
      const pr = Hh * .78;
      out = `<ellipse cx="${X}" cy="${GY + 18}" rx="${f(pr)}" ry="${f(pr * .12)}" fill="url(#${id}-pool)"/>`
        + [0, 1, 2].map((k) => `<ellipse class="ripple" style="transform-origin:${X}px ${GY + 4}px;animation-delay:${k * 1.4}s" cx="${X}" cy="${GY + 4}" rx="${f(pr * .55)}" ry="${f(pr * .055)}" fill="none" stroke="#7FE3E8" stroke-width="1.5"/>`).join('')
        + out;
    }
    if (g.hasAttribute('data-dry')) {
      let c = '';
      for (let k = 0; k < 9; k++) {
        let cx = X - Hh * .6 + k * Hh * .15 + r() * 20, cy = GY + 4, d = `M${f(cx)} ${cy}`;
        for (let s = 0; s < 3; s++) { cx += (r() - .5) * 30; cy += 8 + r() * 12; d += `L${f(cx)} ${f(cy)}`; }
        c += d;
      }
      out = `<path d="${c}" fill="none" stroke="#F2B8A2" stroke-width="1.4" stroke-linecap="round" opacity=".25"/>` + out;
    }
    g.innerHTML = out;
  }

  document.querySelectorAll('svg.botanical [data-plant]').forEach((g) => build(g, g.ownerSVGElement));
})();
