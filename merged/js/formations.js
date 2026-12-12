/* HydroPin deck · formations
   Every formation writes, for slot k, where that dot is, its colour, size (world units),
   alpha and softness. Coordinates: y up, ground at y = 0. */
(function () {
  'use strict';
  const HP = window.HP;
  const R = HP.RND, C = HP.COL;
  const TAU = Math.PI * 2;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const sm = (a, b, x) => { let t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  const frac = (x) => x - Math.floor(x);
  const eo = HP.easeOut, eio = HP.easeIO;
  function put(o, x, y, z, c, s, a, k) {
    o.x = x; o.y = y; o.z = z; o.r = c[0]; o.g = c[1]; o.b = c[2]; o.s = s; o.a = a; o.k = k || 0;
  }
  function mix(o, c1, c2, m) {
    o.r = c1[0] + (c2[0] - c1[0]) * m; o.g = c1[1] + (c2[1] - c1[1]) * m; o.b = c1[2] + (c2[2] - c1[2]) * m;
  }
  function mixTo(o, c2, m) {
    o.r += (c2[0] - o.r) * m; o.g += (c2[1] - o.g) * m; o.b += (c2[2] - o.b) * m;
  }
  function gauss(k, j) {
    const u = R[k * 8 + j] + 1e-4, v = R[k * 8 + j + 1];
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  }

  /* The pin: a Flow dot with a white core and ripples (brand §6.2). 520 slots. */
  const PIN_N = 520;
  function pin(j, cx, cy, cz, t, amt, o, plane, sc) {
    sc = sc || 1;
    if (j < 22) {
      put(o, cx + (R[j * 8] - 0.5) * 0.02 * sc, cy + (R[j * 8 + 1] - 0.5) * 0.02 * sc, cz, C.white, 0.085 * sc, 0.30 * amt, 0.2);
      mix(o, C.white, C.flow, 0.25);
      return;
    }
    if (j < 52) {
      const g = gauss(j, 2) * 0.16 * sc, h = gauss(j, 4) * 0.16 * sc;
      put(o, cx + g, plane === 'xy' ? cy + h : cy, plane === 'xy' ? cz : cz + h, C.flow, 0.55 * sc, 0.06 * amt, 1);
      return;
    }
    const m = j - 52, per = 156, ring = Math.min(2, (m / per) | 0), n = m - ring * per;
    const ph = frac(t * 0.45 + ring / 3);
    const rad = (0.16 + ph * 1.7) * sc;
    const th = (n / per) * TAU + ring;
    const a = amt * 0.75 * Math.pow(1 - ph, 1.5) * sm(0, 0.06, ph);
    if (plane === 'xy') put(o, cx + Math.cos(th) * rad, cy + Math.sin(th) * rad, cz, C.flow, 0.034 * sc, a, 0);
    else put(o, cx + Math.cos(th) * rad, cy, cz + Math.sin(th) * rad, C.flow, 0.034 * sc, a, 0);
  }

  /* ======================================================================
     FIELD · Ahmad's field. Rows recede down -z, the main pipe runs along x = 0.
     Params: thirst, rot, pipe, walk, pin, fix, roots, grow, growAuto
     ====================================================================== */
  (function () {
    const ROWS = [];
    for (let j = 10; j >= 0; j--) ROWS.push(-(0.9 + 0.9 * j));
    for (let j = 0; j <= 10; j++) ROWS.push(0.9 + 0.9 * j);
    const NR = 22, NP = 110, NL = 222, NM = 690;
    const A = NR * NP * 3, B0 = A, C0 = B0 + NR * NL, D0 = C0 + NM * 3, E0 = D0 + 200,
      F0 = E0 + 900, G0 = F0 + PIN_N, H0 = G0 + 220, END = H0 + NR * NP * 2;
    const CZ = -14; // the cracked joint
    function plantXZ(q, out) {
      const row = (q / NP) | 0, j = q - row * NP;
      out[0] = ROWS[row] + (R[q * 8] - 0.5) * 0.1;
      out[1] = 4 - j * 0.42 + (R[q * 8 + 1] - 0.5) * 0.12;
      out[2] = row;
    }
    const xz = [0, 0, 0];
    const ORDER = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 7, 6, 5, 4, 3, 2, 1, 0];
    function walkPoint(s, out) {
      const seg = 46.9, m = Math.max(0, Math.floor(s / seg)), w = s - m * seg;
      const row = ORDER[m % ORDER.length], next = ORDER[(m + 1) % ORDER.length];
      const fwd = m % 2 === 0;
      const zEnd = fwd ? -41.6 : 4.4;
      if (w < 46) { out[0] = ROWS[row] - 0.42; out[1] = fwd ? 4.4 - w : -41.6 + w; }
      else { const u = (w - 46) / 0.9; out[0] = ROWS[row] - 0.42 + (ROWS[next] - ROWS[row]) * u; out[1] = zEnd; }
    }
    const wp = [0, 0];
    HP.formation('field', {
      count: END,
      dust: [-34, 34, 3, 24, -70, 6],
      eval(k, t, p, o) {
        const fix = p.fix || 0;
        const thirstAmt = (p.thirst || 0) * (1 - fix);
        const rotAmt = (p.rot || 0) * (1 - fix);
        let grow = p.grow == null ? 1 : p.grow;
        if (p.growAuto) grow = (0.08 + 0.92 * sm(1.4, 7.5, p.tBeat)) * 1.7;
        if (k < A) {
          const q = (k / 3) | 0, part = k - q * 3;
          plantXZ(q, xz);
          let x = xz[0], z = xz[1];
          const fog = 1 - 0.55 * sm(-8, -42, z);
          const th = thirstAmt * sm(-22, -32, z);
          const dR = Math.hypot(x / 1.1, (z - CZ) / 1.7);
          const rt = rotAmt * (1 - sm(1.4, 4.6, dR));
          const life = 0.8 + 0.2 * Math.sin(t * 0.7 - z * 0.16 + x * 0.07);
          if (part === 0) {
            const sp = 1 + rt * 0.3;
            put(o, x * sp, -rt * 0.02, CZ + (z - CZ) * sp, C.neb, 0.05 + rt * 0.03, 0, 0);
            mix(o, C.neb, C.star, 0.45);
            mixTo(o, C.flow, rt * 0.6);
            o.a = (0.15 + rt * (0.26 + 0.14 * Math.sin(t * 2.2 + q))) * fog;
          } else if (part === 1) {
            put(o, x + th * 0.03, 0.15 * grow * (1 - 0.75 * rt) * (1 - 0.25 * th), z, C.star, 0.042, 0.28 * life * (1 - 0.5 * rt) * fog, 0);
            mixTo(o, C.dawn, th * 0.7);
            mixTo(o, C.neb, rt * 0.7);
          } else {
            const sway = Math.sin(t * 1.1 + q * 0.7) * 0.012;
            put(o, x + sway + th * 0.08, 0.30 * grow * (1 - 0.85 * rt) * (1 - 0.5 * th), z, C.star, 0.06 * (1 + 0.25 * fix + 0.45 * th), 0, 0);
            mix(o, C.star, C.flow, 0.12 + 0.6 * fix);
            mixTo(o, C.dawn, th * 0.95);
            mixTo(o, C.neb, rt * 0.8);
            o.a = 0.6 * life * (1 + 0.25 * th) * (1 - 0.6 * rt) * fog * (1 + 0.35 * fix) * (0.35 + 0.65 * grow);
          }
          return;
        }
        if (k < C0) { // drip laterals along each row
          const kk = k - B0, row = (kk / NL) | 0, n = kk - row * NL;
          const z = 4.6 - n * 0.21;
          const fog = 1 - 0.55 * sm(-8, -42, z);
          put(o, ROWS[row] + 0.15, 0.004, z, C.star, 0.034, 0.09 * fog * (1 - 0.5 * thirstAmt * sm(-22, -32, z)), 0);
          mix(o, C.neb, C.star, 0.5);
          mixTo(o, C.flow, fix * 0.5);
          return;
        }
        if (k < D0) { // the main pipe
          const kk = k - C0, s = (kk / NM) | 0, n = kk - s * NM;
          const z = 5 - n * 0.069, x = (s - 1) * 0.05;
          const pipe = p.pipe || 0;
          const down = z < CZ ? 1 - 0.8 * rotAmt : 1;
          const pulse = Math.max(0, Math.sin(z * 0.9 + t * 5));
          const fog = 1 - 0.45 * sm(-8, -42, z);
          const crack = (p.crack || 0) * Math.exp(-((z - CZ) * (z - CZ)) * 3) * (0.5 + 0.5 * Math.sin(t * 3));
          put(o, x, 0.04 + (s === 1 ? 0.03 : 0), z, C.star, 0.04, 0, 0);
          mix(o, C.star, C.flow, 0.2 + 0.8 * pipe);
          o.a = (0.08 + pipe * (0.22 + 0.5 * pulse * pulse * down) + crack * 0.8) * fog;
          return;
        }
        if (k < E0) { // header along the front
          const n = k - D0, x = -10 + n * 0.1;
          const pipe = p.pipe || 0;
          const pulse = Math.max(0, Math.sin(Math.abs(x) * 0.9 - t * 5));
          put(o, x, 0.04, 5, C.star, 0.04, 0.08 + pipe * (0.2 + 0.4 * pulse * pulse), 0);
          mix(o, C.star, C.flow, 0.2 + 0.8 * pipe);
          return;
        }
        if (k < F0) { // mud pooling at the cracked joint
          const kk = k - E0;
          const rad = Math.abs(gauss(k, 2)) * 0.8 * (0.25 + rotAmt);
          const ang = R[k * 8 + 4] * TAU + t * 0.04 * (R[k * 8 + 5] - 0.5);
          put(o, Math.cos(ang) * rad, -0.01 + 0.012 * Math.sin(t * 1.7 + kk), CZ + Math.sin(ang) * rad * 1.6, C.deep, 0.055, 0, 0);
          mix(o, C.deep, C.flow, 0.35);
          o.a = 0.3 * rotAmt * (0.6 + 0.4 * Math.sin(t * 2 + kk * 1.3));
          return;
        }
        if (k < G0) { pin(k - F0, 0, 0.03, CZ, t, p.pin || 0, o, 'xz', 1.1); return; }
        if (k < H0) { // Ahmad walking his rows
          const kk = k - G0;
          const s = Math.max(0, (p.tBeat || 0) * 2.4) - kk * 0.11;
          walkPoint(Math.max(0, s), wp);
          const head = kk === 0;
          put(o, wp[0], head ? 0.12 : 0.05, wp[1], C.dawn, head ? 0.1 : 0.04, (p.walk || 0) * (s < 0 ? 0 : head ? 0.9 : 0.5 * (1 - kk / 220)), head ? 0.3 : 0);
          return;
        }
        // roots
        const kk = k - H0, q = (kk / 2) | 0, part = kk & 1;
        plantXZ(q, xz);
        const rt = p.roots || 0;
        const depth = (0.12 + R[k * 8 + 5] * 0.5) * (part ? 1 : 0.6);
        const pulse = 0.5 + 0.5 * Math.sin(t * 3 - depth * 14 + q * 0.3);
        put(o, xz[0] + (R[k * 8 + 6] - 0.5) * 0.3 * (1 + part) * rt, -depth * rt, xz[1] + (R[k * 8 + 7] - 0.5) * 0.18 * rt,
          C.flow, 0.05, rt * 0.5 * (0.5 + 0.5 * pulse) * (1 - 0.5 * sm(-8, -42, xz[1])), 0);
      },
      anchors() {
        return { thirst: [0, 1.15, -33], rot: [0, 0.95, CZ], pin: [0, 0.6, CZ] };
      }
    });
  })();

  /* ======================================================================
     WATER · a still surface; a drop falls and rings spread. Statement slides.
     ====================================================================== */
  (function () {
    const NX = 140, NZ = 110, DROP = NX * NZ;
    HP.formation('water', {
      count: DROP + 1,
      dust: [-40, 40, 2, 24, -70, 0],
      eval(k, t, p, o) {
        const period = 9, ts = (p.tSlide || 0) - 1.6;
        const drops = p.drops == null ? 1 : p.drops;
        if (k === DROP) {
          const ph = ((ts % period) + period) % period;
          const f = (ph - (period - 1)) / 1;
          const on = drops && ts > -1.01 && f > 0;
          put(o, 0, on ? 5 * (1 - f * f) : 5, -10, C.flow, 0.08, on ? 0.9 : 0, 0.2);
          return;
        }
        const c = k % NX, r = (k / NX) | 0;
        const x = -28 + c * 0.4 + (r % 2) * 0.2, z = 4 - r * 0.4;
        let y = Math.sin(x * 0.35 + t * 0.4) * Math.sin(z * 0.28 - t * 0.3) * 0.05, crest = 0;
        if (drops && ts > 0) {
          const tau = ts % period, rr = Math.hypot(x, z + 10), dd = rr - tau * 2.3;
          const w = Math.sin(dd * 4) * Math.exp(-dd * dd / 1.6) * Math.exp(-tau * 0.3);
          y += w * 0.22; crest = Math.max(0, w);
        }
        const far = sm(-40, -12, z);
        put(o, x, y, z, C.star, 0.05, (0.15 + 0.6 * crest) * (0.25 + 0.75 * far), 0);
        mixTo(o, C.flow, cl(crest * 1.6));
      }
    });
  })();

  /* ======================================================================
     SECTION · the drip line in cross-section: exposed, then buried.
     Params: bury, wet, dmg, walk
     ====================================================================== */
  (function () {
    const S = 840, SO = S + 6000, TU = SO + 1400, FL = TU + 600, LK = FL + 520, PL = LK + 216, WK = PL + 120;
    const LX = 2;
    HP.formation('section', {
      count: WK,
      dust: [-30, 30, 2, 18, -40, -6],
      eval(k, t, p, o) {
        const bury = p.bury || 0, wet = p.wet || 0, dmg = p.dmg || 0;
        const py = 0.14 + (-0.72 - 0.14) * bury; // merged deck: the buried line sits just under the plants
        if (k < S) {
          const row = (k / 280) | 0, n = k - row * 280;
          const x = -11.2 + n * 0.08;
          const wp = wet * (1 - sm(0.5, 1.7, Math.abs(x - LX))) * sm(0.55, 0.95, wet);
          put(o, x, (R[k * 8] - 0.5) * 0.03, (row - 1) * 0.45, C.star, 0.042, 0.3 + wp * 0.2, 0);
          mixTo(o, C.deep, wp * 0.8);
          mixTo(o, C.flow, wp * 0.35);
          return;
        }
        if (k < SO) {
          const x = -11.2 + R[k * 8] * 22.4, y = -0.06 - R[k * 8 + 1] * 3.3, z = (R[k * 8 + 2] - 0.5) * 2.4;
          const dl = Math.hypot(x - LX, (y - py) * 1.1);
          const inWet = wet * (1 - sm(0.2 + wet * 1.4, 0.5 + wet * 1.7, dl));
          put(o, x, y, z, C.star, 0.042, (0.13 + 0.04 * Math.sin(t * 0.5 + k)) * (1 - 0.35 * sm(-2.2, -3.4, y)) * (1 + inWet * 1.2), 0);
          mix(o, C.neb, C.star, 0.4);
          mixTo(o, C.deep, inWet);
          return;
        }
        if (k < TU) {
          const kk = k - SO, s = (kk / 14) | 0, n = kk - s * 14, th = (n / 14) * TAU;
          put(o, -11.2 + s * 0.2263, py + Math.cos(th) * 0.12, Math.sin(th) * 0.12, C.star, 0.036, 0.3 * (1 - 0.35 * bury), 0);
          return;
        }
        if (k < FL) {
          const u = frac(R[k * 8] + t * 0.06), x = -11.2 + u * 22.4;
          const rad = Math.sqrt(R[k * 8 + 1]) * 0.08, th = R[k * 8 + 2] * TAU;
          put(o, x, py + Math.cos(th) * rad, Math.sin(th) * rad, C.flow, 0.042, 0.42 * (1 - 0.3 * bury) * (x > LX ? 0.7 : 1) * sm(0, 0.03, u) * (1 - sm(0.97, 1, u)), 0);
          return;
        }
        if (k < LK) { // wet bulb around the leak
          const Rb = 0.25 + wet * 1.55;
          let dx = gauss(k, 0), dy = gauss(k, 2), dz = gauss(k, 4);
          const l = Math.hypot(dx, dy, dz) + 1e-4;
          const rr = Rb * Math.cbrt(R[k * 8 + 6]);
          let y = py + (dy / l) * rr * 0.9 + Math.sin(t * 0.8 + k) * 0.02;
          if (y > -0.02) y = -0.02 - R[k * 8 + 7] * 0.05;
          put(o, LX + (dx / l) * rr, y, (dz / l) * rr * 0.6, C.deep, 0.055, 0.32 * (0.45 + 0.55 * wet), 0);
          mix(o, C.deep, C.flow, 0.45);
          return;
        }
        if (k < PL) {
          const kk = k - LK, j = (kk / 24) | 0, n = kk - j * 24;
          const px = -8 + j * 2, hurt = j === 5 ? dmg : 0;
          let x, y;
          if (n < 14) { y = 0.05 + n * 0.075 * (1 - 0.3 * hurt); x = px + hurt * n * 0.012; }
          else {
            const m = n - 14, side = m < 5 ? -1 : 1, i = m % 5;
            x = px + side * (0.08 + i * 0.075) + hurt * 0.15; y = 0.78 + i * 0.05 - i * i * 0.013 - hurt * i * 0.08;
          }
          put(o, x, y, 0, C.star, 0.05, 0.55, 0);
          mixTo(o, C.flow, 0.15);
          mixTo(o, C.dawn, hurt);
          return;
        }
        const kk = k - PL;
        const x = -11.2 + (((p.tBeat || 0) * 1.25) % 22.4) - kk * 0.07;
        const head = kk === 0;
        put(o, x, 0.12, 0, C.dawn, head ? 0.11 : 0.04, (p.walk || 0) * (x < -11.2 ? 0 : head ? 0.9 : 0.45 * (1 - kk / 120)), head ? 0.3 : 0);
      }
    });
  })();

  /* ======================================================================
     LEAKPIPE · a pipe running into the distance; 3 dots in 10 leave it on the way.
     ====================================================================== */
  (function () {
    const NF = 9000, NS = 1800, L = 40, Z0 = 7;
    HP.formation('leakpipe', {
      count: NF + NS,
      dust: [-30, 40, -8, 16, -70, 0],
      eval(k, t, p, o) {
        if (k < NF) {
          const u0 = R[k * 8], rad = Math.sqrt(R[k * 8 + 1]) * 0.3, th = R[k * 8 + 2] * TAU;
          const lost = k % 10 < 3, ul = 0.06 + R[k * 8 + 3] * 0.7;
          const u = frac(u0 + t * 0.035);
          const ends = sm(0, 0.02, u) * (1 - sm(0.9, 1, u));
          const fog = 1 - 0.5 * u;
          if (lost && u > ul) {
            const tau = (u - ul) / 0.035, zl = Z0 - ul * L;
            const out = 0.35 + tau * 0.25;
            put(o, Math.cos(th) * out, Math.sin(th) * 0.3 - 0.5 * tau * tau - 0.1 * tau, zl - tau * 0.6, C.flow, 0.05, 0.55 * Math.max(0, 1 - tau / 2.2) * fog, 0);
            mixTo(o, C.dawn, cl(tau * 0.9));
            return;
          }
          put(o, Math.cos(th) * rad, Math.sin(th) * rad, Z0 - u * L, C.flow, 0.046, 0.42 * ends * fog, 0);
          return;
        }
        const kk = k - NF, s = (kk / 10) | 0, n = kk - s * 10, th = (n / 10) * TAU + s * 0.3;
        const z = Z0 - s * (L / 180);
        put(o, Math.cos(th) * 0.36, Math.sin(th) * 0.36, z, C.star, 0.035, 0.09 * (1 - 0.6 * s / 180), 0);
      }
    });
  })();

  /* ======================================================================
     FOG · nothing in focus. "They don't know where."
     ====================================================================== */
  HP.formation('fog', {
    count: 10000,
    dust: [-40, 40, -10, 20, -60, 0],
    eval(k, t, p, o) {
      const r = k * 8;
      put(o,
        (R[r] - 0.5) * 46 + Math.sin(t * 0.06 + R[r + 3] * 6.28) * 1.4,
        (R[r + 1] - 0.5) * 22 + 1 + Math.sin(t * 0.045 + R[r + 4] * 6.28) * 1.0,
        -34 + R[r + 2] * 38, C.star, 0.05, 0.2, 0);
      mixTo(o, C.aur, R[r + 5] * 0.7);
    }
  });

  /* ======================================================================
     QUIET · a low breathing plane of dots for text-led slides.
     ====================================================================== */
  HP.formation('quiet', {
    count: 150 * 70,
    dust: [-40, 40, -2, 22, -70, 0],
    eval(k, t, p, o) {
      const c = k % 150, r = (k / 150) | 0;
      const x = -30 + c * 0.4 + (r % 2) * 0.2, z = 2 - r * 0.45;
      const w = Math.sin(0.33 * x + t * 0.45) * Math.sin(0.27 * z - t * 0.32);
      const q = p.q == null ? 1 : p.q;
      put(o, x, -2.4 + 0.16 * w + 0.05 * Math.sin(x * 0.9 + z * 0.7 + t), z, C.star, 0.045,
        (0.06 + 0.11 * Math.max(0, w)) * sm(-30, -8, z) * (1 - sm(20, 30, Math.abs(x))) * q, 0);
      mixTo(o, C.aur, 0.5 + 0.5 * Math.sin(x * 0.08));
    }
  });

  /* ======================================================================
     PIN · a vague, agitated cloud collapses into one pin on the ground.
     Param: land (0 cloud → 1 pin)
     ====================================================================== */
  (function () {
    const NG = 10000;
    HP.formation('pin', {
      count: NG + PIN_N + 280,
      dust: [-40, 40, -4, 24, -60, 6],
      eval(k, t, p, o) {
        const L = p.land || 0;
        const r = k * 8;
        // cloud position
        const cx = gauss(k, 0) * 2.6 + Math.sin(t * 9 + R[r + 5] * 50) * 0.05;
        const cy = 3.3 + gauss(k, 2) * 1.5 + Math.sin(t * 7 + R[r + 6] * 40) * 0.05;
        const cz = gauss(k, 4) * 2.2;
        if (L <= 0.001) {
          put(o, cx, cy, cz, C.star, 0.05, 0.2, 0);
          mixTo(o, C.aur, R[r + 7] * 0.8);
          return;
        }
        const a = eio(cl(L * 2.1 - R[r + 6] * 0.35));
        if (k < NG) {
          const c = k % 100, rw = (k / 100) | 0;
          const gx = -15 + c * 0.3, gz = -15 + rw * 0.3, gd = Math.hypot(gx, gz);
          const b = eo(cl((L - 0.5) * 2.2 - (gd / 15) * 0.8));
          const ring = 0.5 + 0.5 * Math.sin(gd * 2.2 - t * 3);
          const ga = (0.2 + 0.08 * ring * Math.exp(-gd * 0.2)) * (1 - sm(4, 15, gd));
          if (b > 0) {
            put(o, gx * b, 0, gz * b, C.star, 0.045, 0.02 + (ga - 0.02) * b, 0);
            mixTo(o, C.aur, 0.3 * (1 - b));
          } else {
            put(o, cx * (1 - a), cy * (1 - a), cz * (1 - a), C.star, 0.05, 0.2 - 0.185 * a, 0);
            mixTo(o, C.aur, R[r + 7] * 0.8 * (1 - a));
          }
          return;
        }
        const show = sm(0.5, 0.72, L);
        if (k < NG + PIN_N) {
          pin(k - NG, 0, 0.03, 0, t, show * (p.pinAmt == null ? 1 : p.pinAmt), o, 'xz', 1.25);
          if (show < 1) { o.x = cx + (o.x - cx) * show; o.y = cy + (o.y - cy) * show; o.z = cz + (o.z - cz) * show; }
          return;
        }
        // light rising off the pin
        const kk = k - NG - PIN_N, ph = frac(R[r] + t * 0.12);
        put(o, gauss(k, 1) * 0.08, ph * 2.4, gauss(k, 3) * 0.08, C.flow, 0.04, show * 0.35 * (1 - ph) * sm(0, 0.1, ph), 0);
      }
    });
  })();

  /* ======================================================================
     NETWORK · the farm's pipes, its digital twin, the leak, the pin.
     Params: twin, detect, leak, locate, pulse, pin, drone, lat
     ====================================================================== */
  (function () {
    const SEG = [
      [-6, 5.2, -6, -9.2], [-6, 3.5, 7.5, 3.5], [-6, 0.5, 7.5, 0.5], [-6, -2.5, 7.5, -2.5], [-6, -5.5, 7.5, -5.5], [-6, -8.5, 7.5, -8.5]
    ];
    const LEN = SEG.map((s) => Math.hypot(s[2] - s[0], s[3] - s[1]));
    const TOT = LEN.reduce((a, b) => a + b, 0);
    const NFLOW = 4920;
    const CNT = LEN.map((l) => Math.round((l / TOT) * NFLOW));
    CNT[0] += NFLOW - CNT.reduce((a, b) => a + b, 0);
    const SEGIDX = new Uint8Array(NFLOW), SEGN = new Uint16Array(NFLOW);
    { let k = 0; for (let s = 0; s < SEG.length; s++) for (let n = 0; n < CNT[s]; n++) { SEGIDX[k] = s; SEGN[k] = n; k++; } }
    const SENS = [[-6, -1], [-1, 3.5], [4.5, 0.5], [0.2, -2.5], [4.5, -5.5], [0.5, -8.5]];
    const LX = 2.6, LZ = -2.5;
    const NODES = SENS.concat([[-6, 3.5], [-6, 0.5], [-6, -2.5], [-6, -5.5], [-6, -8.5], [5.5, -2.5], [LX, LZ], [3, 3.5]]);
    const NLAT = 960, NDEV = 16 + 20 + SENS.length * 25;
    const L0 = NFLOW, D0 = L0 + NLAT, T0 = D0 + NDEV, TW = NFLOW + NLAT + NDEV, K0 = T0 + TW, SP0 = K0 + 180,
      H0 = SP0 + 500, PU0 = H0 + NODES.length * 50, PI0 = PU0 + 120, DR0 = PI0 + PIN_N, GR0 = DR0 + 160, END = GR0 + 37 * 37;
    const TH = 4.4; // twin height

    function realOrTwin(k, t, p, o, twin) {
      // k in [0, TW)
      const locate = p.locate || 0, pinA = p.pin || 0, leak = p.leak || 0;
      if (k < NFLOW) {
        const s = SEGIDX[k], n = SEGN[k], sg = SEG[s], len = LEN[s];
        const u = frac(n / CNT[s] + t * 0.9 / len);
        const x = sg[0] + (sg[2] - sg[0]) * u, z = sg[1] + (sg[3] - sg[1]) * u;
        const j = (R[k * 8] - 0.5) * 0.07, jy = (R[k * 8 + 1] - 0.5) * 0.06;
        const isMain = s === 0;
        put(o, x + (isMain ? j : 0), 0.04 + jy, z + (isMain ? 0 : j), C.star, 0.042, 0.3 * sm(0, 0.025, u) * (1 - sm(0.975, 1, u)), 0);
        mix(o, C.star, C.flow, 0.55);
        if (!twin && s === 3) {
          if (x > LX) o.a *= 1 - 0.45 * leak;
          const w = 7 - 6.4 * pinA;
          const band = locate * (1 - sm(w * 0.7, w, Math.abs(x - LX)));
          o.a += band * 0.35;
          mixTo(o, C.flow, band);
        }
        return;
      }
      k -= NFLOW;
      if (k < NLAT) {
        const b = (k / 192) | 0, r = k - b * 192, m = (r / 16) | 0, rr = r - m * 16, side = rr < 8 ? -1 : 1, d = rr % 8;
        const bz = SEG[b + 1][1];
        put(o, -4.5 + m, 0.01, bz + side * (0.22 + d * 0.12), C.star, 0.03, 0.11, 0);
        mix(o, C.neb, C.star, 0.55);
        if (!twin && b === 2) { o.a += 0.25 * locate * (1 - pinA * 0.6); mixTo(o, C.flow, locate * 0.85); }
        return;
      }
      k -= NLAT;
      if (k < 16) { // pump, a square
        const e = k >> 2, f = (k & 3) / 4, h = 0.25;
        const pts = [[-h + 2 * h * f, -h], [h, -h + 2 * h * f], [h - 2 * h * f, h], [-h, h - 2 * h * f]][e];
        put(o, -6 + pts[0], 0.05, 5.75 + pts[1], C.star, 0.05, 0.6, 0);
        return;
      }
      k -= 16;
      if (k < 20) { const th = (k / 20) * TAU; put(o, -6 + Math.cos(th) * 0.2, 0.05, 4.6 + Math.sin(th) * 0.2, C.star, 0.04, 0.55, 0); return; }
      k -= 20;
      const si = (k / 25) | 0, n = k - si * 25, sp = SENS[si];
      const hot = !twin && si === 3 ? (p.detect || 0) * leak : 0;
      const pulse = 0.5 + 0.5 * Math.sin(t * (hot ? 7 : 2) + si);
      if (n === 0) { put(o, sp[0], 0.06, sp[1], C.white, 0.09, 0.55 + 0.3 * (p.detect || 0) * pulse, 0.3); mixTo(o, C.flow, 0.4 + 0.6 * hot); return; }
      const th = (n / 24) * TAU, rad = 0.24 + hot * 0.12 * pulse;
      put(o, sp[0] + Math.cos(th) * rad, 0.05, sp[1] + Math.sin(th) * rad, C.star, 0.035, 0.45 + 0.4 * hot, 0);
      mixTo(o, C.flow, 0.3 + 0.7 * hot);
    }

    HP.formation('network', {
      count: END,
      dust: [-40, 40, -6, 24, -60, 10],
      eval(k, t, p, o) {
        const twin = p.twin || 0, leak = p.leak || 0, locate = p.locate || 0, pinA = p.pin || 0;
        if (k < TW) { realOrTwin(k, t, p, o, false); return; }
        if (k < K0) {
          realOrTwin(k - T0, t, p, o, true);
          o.y += TH * eo(twin);
          o.a *= 0.75 * twin;
          mixTo(o, C.aur, 0.85);
          return;
        }
        if (k < SP0) { // data links, sensors ↔ twin
          const kk = k - K0, si = (kk / 30) | 0, n = kk - si * 30, sp = SENS[si];
          const pk = frac(n / 30 - t * 0.7);
          const hot = si === 3 ? (p.detect || 0) * leak : 0;
          put(o, sp[0], (n / 29) * TH * eo(twin), sp[1], C.aur, 0.03, twin * (0.16 + 0.5 * (pk < 0.12 ? 1 : 0)) * (1 + hot), 0);
          mixTo(o, C.flow, hot);
          return;
        }
        if (k < H0) { // the leak itself
          const kk = k - SP0;
          if (kk < 380) {
            const rad = Math.abs(gauss(k, 0)) * 0.45 * (0.3 + 0.7 * leak), th = R[k * 8 + 2] * TAU;
            put(o, LX + Math.cos(th) * rad, -0.01, LZ + Math.sin(th) * rad * 0.8, C.deep, 0.05, 0.3 * leak, 0);
            mix(o, C.deep, C.flow, 0.45);
          } else {
            const ph = frac(R[k * 8] + t * 0.9), vx = (R[k * 8 + 1] - 0.5) * 0.6, vz = (R[k * 8 + 2] - 0.5) * 0.6;
            put(o, LX + vx * ph, 0.05 + 0.9 * ph - 1.4 * ph * ph, LZ + vz * ph, C.flow, 0.035, 0.45 * leak * (1 - ph), 0);
          }
          return;
        }
        if (k < PU0) { // probability halos (locate)
          const kk = k - H0, ni = (kk / 50) | 0, nd = NODES[ni];
          const d = Math.hypot(nd[0] - LX, nd[1] - LZ), pr = Math.exp(-(d * d) / (2 * 2.4 * 2.4));
          const rr = 0.3 + 0.5 * pr;
          put(o, nd[0] + gauss(k, 0) * rr, 0.1 + Math.abs(gauss(k, 2)) * 0.15, nd[1] + gauss(k, 4) * rr, C.aur, 0.24, locate * (0.03 + 0.15 * pr) * (1 - 0.7 * pinA), 1);
          mixTo(o, C.flow, pr);
          return;
        }
        if (k < PI0) { // the pressure pulse and its echo
          const kk = k - PU0, ph = frac((p.tBeat || 0) / 2.4);
          const out = ph < 0.5;
          const x = out ? -6 + (ph / 0.5) * (LX + 6) : LX - ((ph - 0.5) / 0.5) * (LX + 6);
          const off = (R[k * 8] - 0.5) * 0.5, th = (kk / 120) * TAU * 3;
          put(o, x + off, 0.05 + Math.cos(th) * 0.16, LZ + Math.sin(th) * 0.16, out ? C.white : C.aur, 0.04,
            (p.pulse || 0) * (out ? 0.7 : 0.45) * (1 - Math.abs(off) * 2), 0.2);
          if (out) mixTo(o, C.flow, 0.4);
          return;
        }
        if (k < DR0) { pin(k - PI0, LX, 0.06, LZ, t, pinA, o, 'xz', 0.85); return; }
        if (k < GR0) { // drone confirming from above
          const kk = k - DR0, dr = p.drone || 0;
          const y = 0.7 + 5.2 * (1 - eo(cl(((p.tBeat || 0) - 1.6) / 2.6)));
          const inner = kk >= 120, th = ((inner ? kk - 120 : kk) / (inner ? 40 : 120)) * TAU + t * 0.6;
          const rr = inner ? 0.22 : 0.75;
          put(o, LX + Math.cos(th) * rr, y, LZ + Math.sin(th) * rr, C.star, 0.035, dr * (inner ? 0.5 : 0.32), 0);
          return;
        }
        const kk = k - GR0, c = kk % 37, r = (kk / 37) | 0;
        put(o, -9 + c * 0.5, -0.03, -11 + r * 0.5, C.star, 0.035, 0.07 * (p.grid == null ? 1 : p.grid), 0);
        mix(o, C.neb, C.star, 0.5);
      },
      anchors(p) {
        return { twin: [3.2, 0.5 + TH * eo(p.twin || 0), 3.5, p.twin || 0], leak: [LX, 0.9, LZ, p.pin || 0], pump: [-6, 0.4, 6.1, 1 - (p.twin || 0)] };
      }
    });
  })();

  /* ======================================================================
     RINGS · each answer tightens the circle. Seasons as rings.
     ====================================================================== */
  (function () {
    const NG = 3600, RAD = [3.6, 2.2, 1.0];
    HP.formation('rings', {
      count: NG + PIN_N + 1200,
      dust: [-40, 40, -4, 24, -60, 6],
      eval(k, t, p, o) {
        if (k < NG) {
          const c = k % 60, r = (k / 60) | 0, x = -9.9 + c * 0.335, z = -9.9 + r * 0.335, d = Math.hypot(x, z);
          put(o, x, 0, z, C.star, 0.04, 0.09 * (1 - sm(3, 9.9, d)), 0);
          mix(o, C.neb, C.star, 0.5);
          return;
        }
        if (k < NG + PIN_N) { pin(k - NG, 0, 0.03, 0, t, 1, o, 'xz', 0.8); return; }
        const kk = k - NG - PIN_N, i = (kk / 400) | 0, n = kk - i * 400;
        const tb = (p.tBeat || 0) % 10.5;
        const active = Math.min(2, Math.floor(tb / 2.6));
        const start = i * 2.6;
        const grow = eo(cl((tb - start) / 1.3));
        const from = i === 0 ? 6 : RAD[i - 1];
        const rr = from + (RAD[i] - from) * grow;
        const th = (n / 400) * TAU + t * 0.05 * (i + 1);
        const on = i <= active ? 1 : 0;
        put(o, Math.cos(th) * rr, 0.02, Math.sin(th) * rr, i === active ? C.flow : C.aur, 0.042, on * (i === active ? 0.6 : 0.2) * sm(start, start + 0.5, tb), 0);
      },
      anchors(p) {
        const tb = (p.tBeat || 0) % 10.5, a = Math.min(2, Math.floor(tb / 2.6));
        const ang = -0.75;
        return {
          s1: [Math.cos(ang) * RAD[0] + 0.25, 0, Math.sin(ang) * RAD[0], sm(0, 0.5, tb)],
          s2: [Math.cos(ang) * RAD[1] + 0.25, 0, Math.sin(ang) * RAD[1], a >= 1 ? 1 : 0],
          s3: [Math.cos(ang) * RAD[2] + 0.25, 0, Math.sin(ang) * RAD[2], a >= 2 ? 1 : 0]
        };
      }
    });
  })();

  /* ======================================================================
     FARMS · one farm, then a hundred on the same pipe (a GDA).
     Params: focus, twice, gda, dry
     ====================================================================== */
  (function () {
    const COLS = [-3.0, -1.1, 1.1, 3.0], NROW = 25, NPLOT = 100;
    const PL = NPLOT * 36, TW = PL + 36, MP = TW + 1200, CN = MP + 600, PU = CN + 24;
    const AQ = 2; // Ahmad's plot: row 0, column 2
    HP.formation('farms', {
      count: PU,
      dust: [-40, 40, 2, 24, -70, 8],
      eval(k, t, p, o) {
        const gda = p.gda || 0, dry = p.dry || 0, focus = p.focus || 0;
        if (k < TW) {
          const isTwice = k >= PL;
          const q = isTwice ? AQ : (k / 36) | 0, n = isTwice ? k - PL : k - q * 36;
          const row = (q / 4) | 0, c = q - row * 4, cx = COLS[c], cz = 2.5 - row * 1.9;
          const a = n % 6, b = (n / 6) | 0;
          const x = cx + (a - 2.5) * 0.24, z = cz + (b - 2.5) * 0.24;
          const life = 0.85 + 0.15 * Math.sin(t * 0.8 - z * 0.2 + x * 0.3);
          if (isTwice) {
            const tw = p.twice || 0;
            put(o, x, 0.05 + 0.34 * eo(tw), z, C.flow, 0.05, 0.5 * tw * life, 0);
            return;
          }
          const isA = q === AQ;
          const endRow = sm(18, 23, row) * dry;
          put(o, x, 0.02, z, C.star, isA ? 0.06 : 0.05, (isA ? 0.62 : 0.03 + 0.3 * gda) * life * (1 - 0.45 * endRow), 0);
          if (isA) mixTo(o, C.flow, focus * 0.9);
          mixTo(o, C.dawn, endRow);
          return;
        }
        if (k < MP) {
          const u = frac(R[k * 8] + t * 0.035), z = 4.6 - u * 50.5;
          const endF = 1 - dry * 0.75 * sm(-26, -44, z);
          put(o, (R[k * 8 + 1] - 0.5) * 0.08, 0.04, z, C.flow, 0.045, 0.48 * gda * endF * sm(0, 0.02, u) * (1 - sm(0.97, 1, u)), 0);
          return;
        }
        if (k < CN) {
          const kk = k - MP, q = (kk / 6) | 0, n = kk - q * 6;
          const row = (q / 4) | 0, c = q - row * 4, cx = COLS[c], cz = 2.5 - row * 1.9;
          const x0 = cx - Math.sign(cx) * 0.72;
          put(o, x0 + (0 - x0) * (n / 5), 0.02, cz, C.star, 0.03, 0.14 * gda, 0);
          return;
        }
        const kk = k - CN, e = (kk / 6) | 0, f = (kk % 6) / 6, h = 0.3;
        const pts = [[-h + 2 * h * f, -h], [h, -h + 2 * h * f], [h - 2 * h * f, h], [-h, h - 2 * h * f]][e];
        put(o, pts[0], 0.05, 5.2 + pts[1], C.star, 0.05, 0.55 * gda, 0);
      },
      anchors(p) {
        return { ahmad: [1.1, 0.75, 2.5, p.focus || 0], end: [0, 0.9, -42, p.dry || 0] };
      }
    });
  })();

  /* ======================================================================
     BARS · one dot, one dinar. 2,650 (a 50-ha farm) → 4,850 (a 300-ha GDA).
     Params: toBars, fillA, fillB
     ====================================================================== */
  (function () {
    const NA = 2650, NB = 4850, NG = 600, SP = 0.13, XA = -1.9, XB = 1.9;
    HP.formation('bars', {
      count: NA + NB + NG,
      dust: [-40, 40, -2, 24, -60, 6],
      eval(k, t, p, o) {
        if (k < NA + NB) {
          const isA = k < NA, n = isA ? k : k - NA;
          const L = (n / 144) | 0, w = n - L * 144, ix = w % 12, iz = (w / 12) | 0;
          let x = (isA ? XA : XB) + (ix - 5.5) * SP + (R[k * 8 + 1] - 0.5) * 0.05, y = L * SP + 0.07 + (R[k * 8 + 2] - 0.5) * 0.05, z = (iz - 5.5) * SP + (R[k * 8 + 3] - 0.5) * 0.05;
          const fill = isA ? p.fillA || 0 : p.fillB || 0, cnt = isA ? NA : NB;
          let ap = cl((fill * cnt - n) / 260);
          const toB = p.toBars || 0;
          if (isA && n < 48) {
            const a = n % 4, b = (n / 4 | 0) % 4, c = (n / 16) | 0;
            const ox = (a - 1.5) * 0.16, oy = c * 0.16 + 0.08, oz = (b - 1.5) * 0.16;
            const e = eio(toB);
            x = ox + (x - ox) * e; y = oy + (y - oy) * e; z = oz + (z - oz) * e;
            ap = Math.max(ap, (p.one || 0));
            put(o, x, y, z, C.flow, 0.05 + 0.02 * (1 - e), (0.55 - 0.25 * e) * ap, 0);
            mixTo(o, C.star, e * 0.6);
            return;
          }
          y -= (1 - ap) * 0.35;
          put(o, x, y, z, isA ? C.star : C.flow, 0.046, (isA ? 0.24 : 0.36) * ap, 0);
          if (isA) mixTo(o, C.aur, 0.35);
          return;
        }
        const kk = k - NA - NB, c = kk % 40, r = (kk / 40) | 0;
        put(o, -5 + c * 0.25, 0, -3 + r * 0.25, C.star, 0.035, 0.06 * (1 - sm(2, 5, Math.abs(-5 + c * 0.25))), 0);
        mix(o, C.neb, C.star, 0.5);
      },
      anchors(p) {
        return { a: [XA, (NA / 144) * SP + 0.5, 0, p.fillA || 0], b: [XB, (NB / 144) * SP + 0.5, 0, p.fillB || 0], one: [0, 0.75, 0, (p.one || 0) * (1 - (p.toBars || 0))] };
      }
    });
  })();

  /* ======================================================================
     ORBIT · seasons come round; leaks come back; so do we.
     ====================================================================== */
  (function () {
    const NR = 1400, NT = 90, NP = 6, PER = 70;
    const PINS = [0.4, 1.4, 2.3, 3.4, 4.5, 5.5];
    HP.formation('orbit', {
      count: NR + NT + NP * PER + 1200,
      dust: [-40, 40, -4, 24, -60, 6],
      eval(k, t, p, o) {
        const rad = 3.2, period = 6.5, tt = (t * TAU) / period;
        if (k < NR) {
          const th = (k / NR) * TAU;
          put(o, Math.cos(th) * rad, 0, Math.sin(th) * rad, C.star, 0.04, 0.22, 0);
          mixTo(o, C.aur, 0.4);
          return;
        }
        if (k < NR + NT) {
          const n = k - NR, th = tt - n * 0.012;
          put(o, Math.cos(th) * rad, 0, Math.sin(th) * rad, C.flow, n === 0 ? 0.1 : 0.05, n === 0 ? 0.9 : 0.6 * (1 - n / NT), n === 0 ? 0.3 : 0);
          return;
        }
        if (k < NR + NT + NP * PER) {
          const kk = k - NR - NT, pi = (kk / PER) | 0, n = kk - pi * PER;
          const ang = PINS[pi], since = ((tt - ang) % TAU + TAU) % TAU;
          const amt = Math.exp(-since * 0.9);
          const pr = 1.7 + (pi % 2) * 0.8, px = Math.cos(ang) * pr, pz = Math.sin(ang) * pr;
          if (n < 12) { put(o, px, 0.02, pz, C.flow, 0.07, 0.6 * amt + 0.06, 0.3); return; }
          const ph = cl(since / 2.2), th = (n / (PER - 12)) * TAU;
          put(o, px + Math.cos(th) * (0.12 + ph * 0.9), 0.02, pz + Math.sin(th) * (0.12 + ph * 0.9), C.flow, 0.032, 0.6 * (1 - ph) * (since < 2.2 ? 1 : 0), 0);
          return;
        }
        const kk = k - NR - NT - NP * PER, c = kk % 40, r = (kk / 40) | 0;
        const x = -4 + c * 0.2, z = -3 + r * 0.2, d = Math.hypot(x, z);
        put(o, x, -0.02, z, C.star, 0.03, 0.08 * (1 - sm(1.8, 3.1, d)), 0);
        mix(o, C.neb, C.star, 0.5);
      }
    });
  })();

  /* ======================================================================
     SPLIT · the budget, cut in half.
     ====================================================================== */
  HP.formation('split', {
    count: 24 * 20 * 25,
    dust: [-40, 40, -4, 24, -60, 6],
    eval(k, t, p, o) {
      const ix = k % 24, iy = ((k / 24) | 0) % 20, iz = (k / 480) | 0;
      let x = (ix - 11.5) * 0.11 + (R[k * 8 + 4] - 0.5) * 0.045, y = iy * 0.11 + 0.06 + (R[k * 8 + 5] - 0.5) * 0.045, z = (iz - 12) * 0.11 + (R[k * 8 + 6] - 0.5) * 0.045;
      const s = p.split || 0;
      const edge = ix === 0 || ix === 23 || iy === 19 || iz === 0 || iz === 24 || (ix === 11 && s > 0.5) ? 1 : 0;
      put(o, x, y, z, C.star, 0.04, 0.12 + edge * 0.16, 0);
      mixTo(o, C.aur, 0.25);
      if (ix >= 12) {
        const l = eio(cl(s * 1.8 - ((ix - 12) / 12) * 0.55 - R[k * 8] * 0.25));
        o.x += l * (0.9 + R[k * 8 + 1] * 0.9);
        o.y += l * (0.4 + R[k * 8 + 2] * 2.6);
        o.z += (R[k * 8 + 3] - 0.5) * l * 1.4;
        o.a *= 1 - l;
        mixTo(o, C.dawn, l);
      } else {
        o.x -= s * 0.28;
      }
    }
  });

  /* ======================================================================
     METER · the flow meter a GDA already owns, and the diagnostic it gives.
     ====================================================================== */
  (function () {
    const NF = 1400, NH = 48, NI = 90, NW = 300, ND = 120, MX = -0.3;
    HP.formation('meter', {
      count: NF + NH + NI + NW + ND,
      dust: [-40, 40, -4, 24, -60, 6],
      eval(k, t, p, o) {
        if (k < NF) {
          const u = frac(R[k * 8] + t * 0.08), x = -1.6 + u * 5.2, rr = Math.sqrt(R[k * 8 + 1]) * 0.18, th = R[k * 8 + 2] * TAU;
          put(o, x, Math.cos(th) * rr, Math.sin(th) * rr, C.flow, 0.04, 0.36 * sm(0, 0.05, u) * (1 - sm(0.95, 1, u)) * (x > 2.3 ? 0.8 : 1), 0);
          return;
        }
        let kk = k - NF;
        if (kk < NH) { const th = (kk / NH) * TAU; put(o, MX, Math.cos(th) * 0.48, Math.sin(th) * 0.48, C.star, 0.045, 0.55, 0); return; }
        kk -= NH;
        if (kk < NI) {
          const blade = (kk / 30) | 0, n = kk - blade * 30, th = blade * TAU / 3 + t * 4;
          const rr = (n / 29) * 0.38;
          put(o, MX, Math.cos(th) * rr, Math.sin(th) * rr, C.star, 0.035, 0.5, 0);
          mixTo(o, C.flow, 0.4);
          return;
        }
        kk -= NI;
        if (kk < NW) {
          const ring = (kk / 100) | 0, n = kk - ring * 100, ph = frac(t * 0.4 + ring / 3), th = (n / 100) * TAU;
          const rr = 0.6 + ph * 1.6;
          put(o, MX, Math.cos(th) * rr, Math.sin(th) * rr, C.aur, 0.035, 0.45 * (1 - ph) * sm(0, 0.05, ph), 0);
          return;
        }
        kk -= NW;
        const ph = frac(R[k * 8] + t * 0.5);
        put(o, 2.3 + (R[k * 8 + 1] - 0.5) * 0.1, -0.2 - ph * ph * 2.0, (R[k * 8 + 2] - 0.5) * 0.1, C.dawn, 0.045, 0.5 * (1 - ph), 0);
      }
    });
  })();

  /* ======================================================================
     CHAIN · sites equipped in the order they pay; each funds the next.
     ====================================================================== */
  (function () {
    const NS = 6, PER = 130, NPK = 40, NPATH = 30;
    const SITE = [];
    for (let i = 0; i < NS; i++) SITE.push([-3.0 + i * 1.2, 0, -Math.sin((i / (NS - 1)) * Math.PI) * 1.3]);
    HP.formation('chain', {
      count: NS * PER + (NS - 1) * (NPK + NPATH),
      dust: [-40, 40, -4, 24, -60, 6],
      eval(k, t, p, o) {
        const tb = p.tBeat || 0, step = 1.05;
        if (k < NS * PER) {
          const si = (k / PER) | 0, n = k - si * PER, s = SITE[si];
          const lit = sm(0.3 + si * step, 0.75 + si * step, tb);
          if (n < 100) {
            const r = Math.sqrt(n / 100) * 0.36, th = n * 2.39996;
            put(o, s[0] + Math.cos(th) * r, 0.02, s[2] + Math.sin(th) * r, C.star, 0.045, 0.14 + 0.36 * lit, 0);
            mixTo(o, C.flow, lit);
          } else {
            const ph = frac(t * 0.5 + si * 0.17), th = ((n - 100) / 30) * TAU;
            put(o, s[0] + Math.cos(th) * (0.5 + ph * 0.7), 0.02, s[2] + Math.sin(th) * (0.5 + ph * 0.7), C.flow, 0.03, lit * 0.5 * (1 - ph), 0);
          }
          return;
        }
        const kk = k - NS * PER, seg = (kk / (NPK + NPATH)) | 0, n = kk - seg * (NPK + NPATH);
        const a = SITE[seg], b = SITE[seg + 1];
        if (n < NPATH) {
          const u = n / (NPATH - 1);
          put(o, a[0] + (b[0] - a[0]) * u, 0.02, a[2] + (b[2] - a[2]) * u, C.star, 0.03, 0.1, 0);
          return;
        }
        const m = n - NPATH, t0 = 0.55 + seg * step, u = cl((tb - t0) / (step * 0.75));
        const uu = cl(u - (m / NPK) * 0.25);
        const on = u > 0 && u < 1 ? 1 : 0;
        put(o, a[0] + (b[0] - a[0]) * uu, 0.06 + Math.sin(uu * Math.PI) * 0.35, a[2] + (b[2] - a[2]) * uu, C.flow, 0.05, on * 0.7 * (1 - m / NPK), 0.2);
      }
    });
  })();

  /* ======================================================================
     GRID97 · 97 member farms per GDA, then 34.
     ====================================================================== */
  HP.formation('grid97', {
    count: 97 * 14,
    dust: [-40, 40, -4, 24, -60, 6],
    eval(k, t, p, o) {
      const f = (k / 14) | 0, n = k - f * 14, col = f % 10, row = (f / 10) | 0;
      const x = (col - 4.5) * 0.46, z = (4.5 - row) * 0.46;
      const tb = p.tBeat || 0;
      const appear = sm(f * 0.008, f * 0.008 + 0.4, tb);
      const keep = f < 34;
      const cut = sm(1.6 + (96 - f) * 0.006, 2.1 + (96 - f) * 0.006, tb);
      const lit = keep ? sm(1.8 + f * 0.02, 2.2 + f * 0.02, tb) : 0;
      if (n === 13) {
        put(o, x, 0.03, z, C.flow, 0.11, appear * (keep ? 0.15 + 0.6 * lit : 0.15 * (1 - cut)), 0.3);
        if (!keep) mix(o, C.star, C.star, 0);
        return;
      }
      const th = (n / 13) * TAU;
      put(o, x + Math.cos(th) * 0.14, 0.02, z + Math.sin(th) * 0.14, keep ? C.flow : C.star, 0.034, appear * (keep ? 0.3 + 0.45 * lit : 0.42 - 0.2 * cut), 0);
      if (keep) mix(o, C.star, C.flow, lit);
    }
  });

  /* ======================================================================
     CONSTELLATION · who we listened to.
     ====================================================================== */
  (function () {
    const NN = 6, PER = 104, LK = 44;
    const BASE = [];
    for (let i = 0; i < NN; i++) {
      const a = (i / NN) * TAU + 0.35;
      BASE.push([Math.cos(a) * 3.5, Math.sin(a) * 1.75, Math.sin(a * 2 + 0.6) * 1.0]);
    }
    const tmp = [];
    function nodePos(i, t, out) {
      const b = BASE[i], ang = Math.sin(t * 0.05) * 0.18;
      const c = Math.cos(ang), s = Math.sin(ang);
      out[0] = b[0] * c - b[2] * s; out[1] = b[1]; out[2] = b[0] * s + b[2] * c;
      return out;
    }
    HP.formation('constellation', {
      count: NN * PER + NN * LK + PIN_N,
      dust: [-40, 40, -6, 24, -60, 6],
      eval(k, t, p, o) {
        const tb = p.tBeat || 0, L = p.listen || 0;
        if (k < NN * PER) {
          const i = (k / PER) | 0, n = k - i * PER, np = nodePos(i, t, tmp);
          const show = L * sm(0.2 + i * 0.6, 0.8 + i * 0.6, tb);
          if (n < 80) {
            put(o, np[0] + gauss(k, 0) * 0.13, np[1] + gauss(k, 2) * 0.13, np[2] + gauss(k, 4) * 0.13, C.star, 0.045, 0.35 * show, 0);
            return;
          }
          const th = ((n - 80) / 24) * TAU;
          put(o, np[0] + Math.cos(th) * 0.32, np[1] + Math.sin(th) * 0.32, np[2], C.star, 0.03, 0.4 * show, 0);
          return;
        }
        if (k < NN * PER + NN * LK) {
          const kk = k - NN * PER, i = (kk / LK) | 0, n = kk - i * LK, np = nodePos(i, t, tmp);
          const u = n / (LK - 1);
          const show = L * sm(0.5 + i * 0.6, 1.1 + i * 0.6, tb);
          const pk = frac(u - t * 0.5) < 0.1 ? 1 : 0;
          put(o, np[0] * (1 - u), np[1] * (1 - u), np[2] * (1 - u), C.aur, 0.03, show * (0.14 + 0.4 * pk), 0);
          return;
        }
        pin(k - NN * PER - NN * LK, 0, 0, 0, t, 0.35 + 0.65 * L * sm(3.6, 4.4, tb), o, 'xy', 0.7);
      },
      anchors(p) {
        const tb = p.tBeat || 0, L = p.listen || 0, out = {};
        for (let i = 0; i < NN; i++) {
          const np = nodePos(i, p.t || 0, [0, 0, 0]);
          out['n' + i] = [np[0], np[1] + 0.5, np[2], L * sm(0.2 + i * 0.6, 0.8 + i * 0.6, tb)];
        }
        return out;
      }
    });
  })();

  /* ======================================================================
     SIMGRID · 2,070 simulated leaks, one dot each.
     ====================================================================== */
  HP.formation('simgrid', {
    count: 2070 + 240,
    dust: [-40, 40, -4, 24, -60, 6],
    eval(k, t, p, o) {
      const tb = p.tBeat || 0;
      const zs = -3.5 + Math.max(0, tb - 0.5) * 2.3;
      if (k < 2070) {
        const c = k % 46, r = (k / 46) | 0;
        const x = (c - 22.5) * 0.14, z = (r - 22) * 0.14;
        const local = zs - z;
        const passed = local > 0 ? 1 : 0;
        const pop = local > 0 ? Math.exp(-local * local * 6) : 0;
        const tw = 0.85 + 0.15 * Math.sin(t * 1.3 + k * 0.7);
        put(o, x, pop * 0.22, z, C.star, 0.05, (0.15 + passed * 0.33 * tw + pop * 0.3), 0);
        mixTo(o, C.flow, passed);
        return;
      }
      const n = k - 2070, x = (n / 239 - 0.5) * 6.8;
      put(o, x, 0.06, zs, C.white, 0.04, zs < 3.4 ? 0.5 : 0, 0);
      mixTo(o, C.flow, 0.5);
    },
    anchors() { return { cap: [0, 0, 3.9, 1] }; }
  });

  /* ======================================================================
     BENCH · the prototype board: pump, flow meter, two branches, a tap.
     Timeline per 12 s cycle: healthy → tap opens → watch → leak, branch A → closed → healthy.
     ====================================================================== */
  (function () {
    const PATHS = {
      S: [[-2.3, -0.55], [-2.3, -1.3], [-0.6, -1.3]],
      A: [[-0.6, -1.3], [-0.6, -0.45], [2.3, -0.45], [2.3, 1.35]],
      B: [[-0.6, -1.3], [-0.6, 0.55], [2.3, 0.55], [2.3, 1.35]],
      R: [[2.3, 1.35], [-2.3, 1.35], [-2.3, 0.55]]
    };
    function prep(path) {
      const segs = []; let tot = 0;
      for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, l, tot]); tot += l; }
      return { segs, tot };
    }
    const PP = {}; for (const k in PATHS) PP[k] = prep(PATHS[k]);
    function at(pp, u, out) {
      const d = u * pp.tot;
      for (const s of pp.segs) if (d <= s[3] + s[2] || s === pp.segs[pp.segs.length - 1]) { const f = (d - s[3]) / s[2]; out[0] = s[0][0] + (s[1][0] - s[0][0]) * f; out[1] = s[0][1] + (s[1][1] - s[0][1]) * f; return out; }
      return out;
    }
    const FLOWS = [['S', 380], ['A', 420], ['B', 420], ['R', 380]];
    const NF = 1600, L1 = [0.35, -0.45];
    HP.benchState = function (tb) {
      const c = tb % 12.5;
      const leak = sm(2.4, 3.0, c) * (1 - sm(8.6, 9.2, c));
      const status = c < 3.7 ? 'healthy' : c < 5.0 ? 'watch' : c < 9.6 ? 'leak' : 'healthy';
      return { c, leak, status };
    };
    const tmp = [0, 0];
    const NB = 333, NBK = 64 + 150, NPU = 28, NF0 = 16, NSEN = 2 * 44, NTAP = 3 * 8, NV = 2 * 6, NSP = 260;
    const B0 = NF, BK0 = B0 + NB, PU0 = BK0 + NBK, F00 = PU0 + NPU, SE0 = F00 + NF0, TA0 = SE0 + NSEN, V0 = TA0 + NTAP, SP0 = V0 + NV, END = SP0 + NSP;
    HP.formation('bench', {
      count: END,
      dust: [-30, 30, -4, 20, -40, 8],
      eval(k, t, p, o) {
        const st = HP.benchState(p.tBeat || 0), leak = st.leak;
        if (k < NF) {
          let acc = 0, name = 'S', n = 0, cnt = 380;
          for (const f of FLOWS) { if (k < acc + f[1]) { name = f[0]; n = k - acc; cnt = f[1]; break; } acc += f[1]; }
          const pp = PP[name];
          const speed = name === 'A' ? 0.25 * (1 + leak * 0.6) : name === 'B' ? 0.25 * (1 - leak * 0.25) : 0.22 * (1 + leak * 0.3);
          const u = frac(n / cnt + t * speed);
          at(pp, u, tmp);
          let a = 0.42;
          if (name === 'A' && tmp[0] > L1[0] && tmp[1] < -0.4) a *= 1 - 0.5 * leak;
          put(o, tmp[0] + (R[k * 8] - 0.5) * 0.04, 0.04, tmp[1] + (R[k * 8 + 1] - 0.5) * 0.04, C.flow, 0.04, a, 0);
          return;
        }
        if (k < BK0) { // board outline
          const kk = k - B0, per = 2 * (6.2 + 4.2), d = (kk / NB) * per;
          let x, z;
          if (d < 6.2) { x = -3.1 + d; z = -2.1; } else if (d < 10.4) { x = 3.1; z = -2.1 + (d - 6.2); }
          else if (d < 16.6) { x = 3.1 - (d - 10.4); z = 2.1; } else { x = -3.1; z = 2.1 - (d - 16.6); }
          put(o, x, 0, z, C.star, 0.035, 0.18, 0);
          return;
        }
        if (k < PU0) { // bucket
          const kk = k - BK0;
          if (kk < 64) { const th = (kk / 64) * TAU; put(o, -2.3 + Math.cos(th) * 0.5, 0.02, 0 + Math.sin(th) * 0.5, C.star, 0.04, 0.5, 0); return; }
          const r = Math.sqrt(R[k * 8]) * 0.44, th = R[k * 8 + 1] * TAU;
          put(o, -2.3 + Math.cos(th) * r, 0.01 + Math.sin(t * 2 + kk) * 0.01, Math.sin(th) * r, C.flow, 0.04, 0.16, 0);
          return;
        }
        if (k < F00) { // pump square
          const kk = k - PU0, e = (kk / 7) | 0, f = (kk % 7) / 7, h = 0.2;
          const pts = [[-h + 2 * h * f, -h], [h, -h + 2 * h * f], [h - 2 * h * f, h], [-h, h - 2 * h * f]][e];
          put(o, -1.65 + pts[0], 0.05, -1.3 + pts[1], C.star, 0.045, 0.65, 0);
          return;
        }
        if (k < SE0) { const th = ((k - F00) / NF0) * TAU + t * 3; put(o, -1.0 + Math.cos(th) * 0.13, 0.05, -1.3 + Math.sin(th) * 0.13, C.star, 0.035, 0.6, 0); return; }
        if (k < TA0) { // P1, P2
          const kk = k - SE0, which = (kk / 44) | 0, n = kk - which * 44;
          const z = which === 0 ? -0.45 : 0.55, x = 1.3;
          const hot = which === 0 ? sm(3.4, 4.6, st.c) * (1 - sm(9.2, 9.8, st.c)) : 0;
          const pulse = 0.5 + 0.5 * Math.sin(t * (hot ? 8 : 2));
          if (n < 20) {
            const e = (n / 5) | 0, f = (n % 5) / 5, h = 0.13;
            const pts = [[-h + 2 * h * f, -h], [h, -h + 2 * h * f], [h - 2 * h * f, h], [-h, h - 2 * h * f]][e];
            put(o, x + pts[0], 0.06, z + pts[1], C.star, 0.04, 0.7, 0);
            mixTo(o, C.flow, hot);
            return;
          }
          const th = ((n - 20) / 24) * TAU, rr = 0.26 + hot * 0.14 * pulse;
          put(o, x + Math.cos(th) * rr, 0.05, z + Math.sin(th) * rr, C.star, 0.03, 0.25 + 0.5 * hot, 0);
          mixTo(o, C.flow, hot);
          return;
        }
        if (k < V0) { // taps L1, L2, L3
          const kk = k - TA0, which = (kk / 8) | 0, n = kk - which * 8;
          const pos = [[0.35, -0.45], [0.35, 0.55], [1.85, 0.55]][which];
          const open = which === 0 ? leak : 0;
          const a = n < 4 ? (n - 1.5) * 0.06 : 0, b = n >= 4 ? (n - 5.5) * 0.06 : 0;
          put(o, pos[0] + a, 0.06, pos[1] + b - 0.12, C.star, 0.035, 0.45 + 0.4 * open, 0);
          mixTo(o, C.dawn, open * 0.0);
          return;
        }
        if (k < SP0) { // end valves V1, V2
          const kk = k - V0, which = (kk / 6) | 0, n = kk - which * 6;
          put(o, 2.0, 0.06, (which === 0 ? -0.45 : 0.55) + (n - 2.5) * 0.05, C.star, 0.035, 0.5, 0);
          return;
        }
        // the leak: water leaving tap L1
        const ph = frac(R[k * 8] + t * 0.8);
        put(o, L1[0] + (R[k * 8 + 1] - 0.5) * 0.08, 0.05 - ph * 0.05, L1[1] - 0.12 - ph * 0.9, C.flow, 0.04, leak * 0.6 * (1 - ph), 0);
      },
      anchors(p) {
        return {
          pump: [-1.65, 0, -1.75, 1], f0: [-1.0, 0, -1.75, 1], p1: [1.3, 0, -0.95, 1], p2: [1.3, 0, 1.05, 1],
          l1: [0.35, 0, -1.35, 1], bucket: [-2.3, 0, 0.75, 1]
        };
      }
    });
  })();

  /* ======================================================================
     PLANET · the dotted horizon of a planet with an Aurora rim.
     ====================================================================== */
  (function () {
    const RADIUS = 34, O = [0, -35.4, -14];
    const PTS = [], NRM = [];
    const NT = 38000, ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < NT && PTS.length < 14200; i++) {
      const y = 1 - (i / (NT - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
      if (y < 0.25) continue;
      NRM.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }
    const NS = NRM.length, NRIM = 900, NGLOW = 500;
    const limb = { c: [0, 0, 0], u: [0, 0, 0], v: [0, 0, 0], r: 0 };
    HP.formation('planet', {
      count: NS + NRIM + NGLOW,
      dust: [-50, 50, 1, 30, -80, 6],
      frame(t, p) {
        const cp = HP.camPos; if (!cp) return;
        const dx = cp.x - O[0], dy = cp.y - O[1], dz = cp.z - O[2];
        const d = Math.hypot(dx, dy, dz), nx = dx / d, ny = dy / d, nz = dz / d;
        const off = (RADIUS * RADIUS) / d;
        limb.c = [O[0] + nx * off, O[1] + ny * off, O[2] + nz * off];
        limb.r = RADIUS * Math.sqrt(Math.max(0, 1 - (RADIUS * RADIUS) / (d * d)));
        // u: horizontal, perpendicular to n
        let ux = nz, uy = 0, uz = -nx; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
        const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
        limb.u = [ux, uy, uz]; limb.v = [vx, vy, vz];
      },
      eval(k, t, p, o) {
        const cp = HP.camPos;
        if (k < NS) {
          const n = NRM[k], ang = t * 0.012;
          const c = Math.cos(ang), s = Math.sin(ang);
          const nx = n[0] * c - n[2] * s, ny = n[1], nz = n[0] * s + n[2] * c;
          const x = O[0] + nx * RADIUS, y = O[1] + ny * RADIUS, z = O[2] + nz * RADIUS;
          let fres = 0.5;
          if (cp) { const vx = cp.x - x, vy = cp.y - y, vz = cp.z - z, vl = Math.hypot(vx, vy, vz); fres = 1 - Math.abs((nx * vx + ny * vy + nz * vz) / vl); }
          const f4 = fres * fres * fres * fres;
          put(o, x, y, z, C.neb, 0.07, 0.07 + 0.55 * f4, 0);
          mix(o, C.neb, C.aur, 0.35 + 0.65 * fres);
          return;
        }
        const kk = k - NS, glow = kk >= NRIM, n = glow ? kk - NRIM : kk, cnt = glow ? NGLOW : NRIM;
        const th = (n / cnt) * Math.PI * 1.15 - Math.PI * 0.075 + (glow ? 0 : t * 0.0);
        const cu = Math.cos(th), sv = Math.sin(th);
        const x = limb.c[0] + (limb.u[0] * cu + limb.v[0] * sv) * limb.r;
        const y = limb.c[1] + (limb.u[1] * cu + limb.v[1] * sv) * limb.r;
        const z = limb.c[2] + (limb.u[2] * cu + limb.v[2] * sv) * limb.r;
        if (glow) put(o, x, y + 0.2, z, C.aur, 1.4, 0.035, 1);
        else put(o, x, y, z, C.aur, 0.06, 0.55, 0.2);
      }
    });
  })();

  /* ======================================================================
     LOGO · drop one lands as the pin, the mark emerges as dots;
     drop two, and the solid mark spreads with the ripple (DOM) while dots dissolve.
     World mapping matches the DOM mark: 400 px wide at stage (960, 400).
     ====================================================================== */
  (function () {
    const MARK = [];
    const g = 0.4;
    function dSeg(px, py, ax, ay, bx, by) {
      const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
      const tt = Math.max(0, Math.min(1, (wx * vx + wy * vy) / (vx * vx + vy * vy)));
      return Math.hypot(px - (ax + vx * tt), py - (ay + vy * tt));
    }
    for (let y = 4.7 + g / 2; y < 29.4; y += g) {
      for (let x = 3.5; x < 28.6; x += g) {
        const inBar = Math.abs(y - 6) <= 1.3 && x >= 3.7 && x <= 28.3;
        const dc = Math.hypot(x - 16, y - 20.8);
        const inDisc = dc <= 2.95;
        let inDrop = dSeg(x, y, 16, 6, 22.25, 16.925) <= 1.3 || dSeg(x, y, 16, 6, 9.75, 16.925) <= 1.3;
        if (!inDrop && Math.abs(dc - 7.2) <= 1.3 && (y - 20.8) / dc >= -0.6) inDrop = true;
        if (inBar || inDrop || inDisc) MARK.push([x, y, inDisc ? 1 : 0]);
      }
    }
    const NM = MARK.length;
    // stage px per svg unit = 400 / 25.8; world px per unit at z=0 for camera at z=20, fov 35:
    const PXW = 1080 / (2 * 20 * Math.tan((35 * Math.PI) / 360));
    const S = 400 / 25.8 / PXW, CY = (540 - 400) / PXW;
    const W = (x, y) => [(x - 16) * S, -(y - 16.85) * S + CY];
    const PINW = W(16, 20.8);
    const L1 = 1.75, L2 = 3.95; // drop landings (s); the CSS solid-mark reveal starts at L2
    HP.logoPin = PINW;
    HP.formation('logo', {
      count: NM + 2 + 3 * 160 + 40,
      dust: [-30, 30, -16, 16, -50, 4],
      spread: 0.4,
      trDur: 1.4,
      eval(k, t, p, o) {
        const tb = p.tBeat || 0;
        if (k < NM) {
          const m = MARK[k], w = W(m[0], m[1]);
          const dist = Math.hypot(m[0] - 16, m[1] - 20.8);
          // first part of the dot field, then rising into the mark from the pin outwards
          const em = eo(cl((tb - (L1 + dist * 0.07 + R[k * 8] * 0.2)) / 1.0));
          const fx = PINW[0] + gauss(k, 1) * 3.4, fy = PINW[1] + gauss(k, 3) * 1.9, fz = gauss(k, 5) * 2.2;
          const gone = sm(L2 - 0.05 + dist * 0.045, L2 + 0.45 + dist * 0.045, tb);
          const sh = 1 + gone * 0.08;
          const mx = PINW[0] + (w[0] - PINW[0]) * sh, my = PINW[1] + (w[1] - PINW[1]) * sh;
          put(o, fx + (mx - fx) * em, fy + (my - fy) * em, fz * (1 - em), m[2] ? C.flow : C.star, 0.048,
            (0.18 + ((m[2] ? 0.8 : 0.62) - 0.18) * em) * (1 - gone), 0.6 * (1 - em));
          return;
        }
        let kk = k - NM;
        if (kk < 2) { // two drops
          const t0 = kk === 0 ? L1 - 0.75 : L2 - 0.75, f = cl((tb - t0) / 0.75);
          const on = tb > t0 && f < 1;
          put(o, PINW[0], PINW[1] + 7 * (1 - f * f), 0.01, C.flow, 0.11, on ? 0.95 : 0, 0.2);
          return;
        }
        kk -= 2;
        if (kk < 480) { // ripple rings, from each landing
          const ring = (kk / 160) | 0, n = kk - ring * 160;
          const land = tb < L2 - 0.3 ? L1 : L2;
          const ph = cl((tb - land - ring * 0.3) / 1.4);
          const th = (n / 160) * TAU;
          const rr = 0.15 + ph * (land === L2 ? 4.2 : 2.6);
          put(o, PINW[0] + Math.cos(th) * rr, PINW[1] + Math.sin(th) * rr, 0, C.flow, 0.035, (ph > 0 && ph < 1 ? 1 : 0) * 0.75 * (1 - ph), 0);
          return;
        }
        kk -= 480;
        const on = tb > L1 && tb < L2 + 0.5 ? 1 : 0;
        put(o, PINW[0] + gauss(k, 0) * 0.3, PINW[1] + gauss(k, 2) * 0.3, 0, C.flow, 0.5, on * 0.05, 1);
      }
    });
  })();
})();
