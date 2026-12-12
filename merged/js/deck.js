/* HydroPin deck · controller
   Slides advance by beats (clicks). Each beat may change the dot formation, the camera,
   formation params, and reveal DOM elements tagged data-b. */
(function () {
  'use strict';
  const HP = window.HP;
  const E = HP.engine;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  const CAPTURE = params.has('capture');

  /* ---------------- slides ---------------- */
  const FIELD0 = { thirst: 0, rot: 0, pipe: 0, walk: 0, pin: 0, fix: 0, roots: 0, grow: 1, growAuto: 0, crack: 0, dot: 1, dust: 1 };
  const NET0 = { twin: 0, detect: 0, leak: 0, locate: 0, pulse: 0, pin: 0, drone: 0, dot: 1, grid: 1, dust: 1 };
  const QUIET = { f: 'quiet', cam: { p: [0, 0.6, 10], l: [0, -0.2, -6], fov: 36 } };
  const WATERCAM = { p: [0, 2.4, 10], l: [0, -0.3, -14], fov: 38 };

  const SLIDES = [
    { id: 'cover', bg: 'bg-03', p0: { drops: 0, dust: 1 }, beats: [{ f: 'water', cam: WATERCAM }] },
    {
      id: 'field', safe: [[400, 860, 1520, 1010, 0.6]], bg: 'bg-01', p0: FIELD0, beats: [
        { f: 'field', fdur: 3.0, cam: { p: [0, 2.3, 9.5], l: [0, 0.1, -18], fov: 40 }, camDur: 3.2 },
        { p: { thirst: 1 }, cam: { p: [1.8, 2.5, -15.5], l: [0, 0, -33], fov: 40 }, camDur: 3 },
        { p: { rot: 1 }, cam: { p: [-2.8, 2.7, -5], l: [0, 0, -14], fov: 40 } },
        { p: { pipe: 1 }, cam: { p: [6.5, 8.5, 1], l: [0, 0, -21], fov: 46 }, camDur: 3 },
        { p: { walk: 1, crack: 1, pipe: 0.35 }, cam: { p: [3.4, 3.1, 8], l: [-1.2, 0, -10], fov: 40 } }
      ]
    },
    { id: 'question', safe: [[200, 420, 1720, 660, 0.5]], bg: 'bg-04', p0: { drops: 1, dust: 1 }, beats: [{ f: 'water', cam: WATERCAM }] },
    {
      id: 'damage', safe: [[100, 120, 1500, 420, 0.7]], bg: 'bg-05', p0: { bury: 0, wet: 0.15, dmg: 0, walk: 0, dust: 1 }, beats: [
        { f: 'section', cam: { p: [-1.5, 0.75, 12.5], l: [0.8, -0.45, 0], fov: 34 } },
        { p: { walk: 1 } },
        { p: { bury: { to: 1, dur: 2.2 }, wet: 0.45 } },
        { p: { wet: { to: 1, dur: 3 }, dmg: { to: 1, dur: 2, delay: 1.6 } }, cam: { p: [0.6, 0.95, 10.8], l: [1.6, -0.5, 0], fov: 34 } }
      ]
    },
    { id: 'thirty', bg: 'bg-05', beats: [QUIET] },
    { id: 'quote', safe: [[150, 360, 1770, 720, 0.55]], bg: 'bg-04', beats: [{ f: 'fog', cam: { p: [0, 1, 12], l: [0, 1, 0], fov: 38, ap: 0.9, focus: 2.5 } }] },
    {
      id: 'dig', safe: [[300, 160, 1620, 300, 0.6], [400, 720, 1520, 920, 0.5]], bg: 'bg-01', p0: { land: 0, dust: 1 }, beats: [
        { f: 'pin', cam: { p: [0, 4.6, 11.5], l: [0, 1.6, 0], fov: 38 } },
        { p: { land: { to: 1, dur: 2.6, lin: true } }, cam: { p: [0, 5.4, 10.5], l: [0, 0.3, 0], fov: 38 }, camDur: 3 }
      ]
    },
    {
      id: 'detect', safe: [[100, 120, 860, 960, 0.85]], bg: 'bg-02', p0: NET0, beats: [
        { f: 'network', cam: { p: [13.5, 14, 19], l: [0.75, 0.8, -1.65], fov: 36, sx: 0.42, orbit: 1 } },
        { p: { twin: 1, detect: 1, leak: 1 }, cam: { p: [17, 8.5, 17.5], l: [0.75, 2.4, -1.65], fov: 36, sx: 0.42, orbit: 1 } }
      ]
    },
    {
      id: 'locate', safe: [[100, 120, 860, 960, 0.85]], bg: 'bg-02', p0: Object.assign({}, NET0, { detect: 1, leak: 1 }), beats: [
        { f: 'network', p: { twin: 0, locate: 1 }, cam: { p: [12, 15, 16], l: [1.2, 0.4, -2.2], fov: 36, sx: 0.42 } }
      ]
    },
    {
      id: 'pinpoint', safe: [[100, 120, 860, 960, 0.85]], bg: 'bg-02', p0: Object.assign({}, NET0, { detect: 1, leak: 1, locate: 1 }), beats: [
        { f: 'network', p: { pulse: 1, pin: { to: 1, dur: 1.2, delay: 2.2 }, drone: { to: 1, dur: 0.8, delay: 1.2 } }, cam: { p: [11.5, 11, 12.5], l: [2.4, 0.2, -2.4], fov: 36, sx: 0.42 } }
      ]
    },
    {
      id: 'alert', bg: 'bg-02', p0: NET0, beats: [
        { f: 'network', p: { leak: 1, pin: 1, dot: 3.2, grid: 0, locate: 0, pulse: 0, drone: 0, twin: 0, detect: 0 }, cam: { top: { cx: 0.75, cz: -1.65, px: [1440, 482], ppu: 18.5 }, fov: 35, ap: 0, sway: 0 }, camDur: 2.8 }
      ]
    },
    { id: 'learn', safe: [[100, 120, 900, 980, 0.85]], bg: 'bg-02', beats: [{ f: 'rings', cam: { p: [5.5, 7.5, 9.5], l: [0.4, 0, 0], fov: 36, sx: 0.32 } }] },
    {
      id: 'pays', safe: [[100, 120, 900, 1000, 0.85]], bg: 'bg-01', p0: { focus: 0, twice: 0, gda: 0, dry: 0, dust: 1 }, beats: [
        { f: 'farms', cam: { p: [6.6, 5.6, 10], l: [1.1, 0, 1.2], fov: 30, sx: 0.36, ap: 0.01 } },
        { p: { focus: 1, twice: 1 } },
        { p: { gda: 1, dry: { to: 1, dur: 2, delay: 2.6 } }, cam: { p: [11, 14, 13], l: [0, -1, -17], fov: 38, sx: 0.5 }, camDur: 3.2 }
      ]
    },
    { id: 'model', safe: [[100, 150, 1300, 380, 0.6], [100, 760, 1820, 1000, 0.8]], bg: 'bg-02', p0: Object.assign({}, FIELD0, { pipe: 0.25, fix: 0.5, growAuto: 1 }), beats: [{ f: 'field', cam: { p: [7.5, 4.4, 6.5], l: [-1, 0, -12], fov: 40, sx: 0.1, sy: 0.05, ap: 0 } }] },
    {
      id: 'afford', safe: [[100, 140, 1000, 380, 0.5], [100, 380, 780, 900, 0.8]], bg: 'bg-02', p0: { one: 0, toBars: 0, fillA: 0, fillB: 0, dust: 1 }, beats: [
        { f: 'bars', p: { one: { to: 1, dur: 1.2, delay: 0.6 } }, cam: { p: [1.6, 1.2, 4.2], l: [0, 0.3, 0], fov: 36, sx: 0.32 } },
        { p: { toBars: { to: 1, dur: 1.6 }, fillA: { to: 1, dur: 2.1, delay: 0.2, lin: true }, fillB: { to: 1, dur: 2.4, delay: 2.0, lin: true } }, cam: { p: [7, 3.2, 20], l: [0, 3.6, 0], fov: 36, sx: 0.5, sy: -0.1 }, camDur: 2.6 }
      ]
    },
    { id: 'payback', safe: [[100, 120, 1820, 1000, 0.7]], bg: 'bg-01', beats: [QUIET, {}] },
    { id: 'cut', safe: [[100, 140, 1150, 380, 0.5], [100, 380, 760, 1000, 0.8]], bg: 'bg-05', p0: { split: 0, dust: 1 }, beats: [{ f: 'split', cam: { p: [5.5, 4, 8.5], l: [0, 1.1, 0], fov: 36, sx: 0.3, orbit: 1 } }, { p: { split: { to: 1, dur: 2.4 } } }] },
    {
      id: 'plan', safe: [[100, 140, 1000, 300, 0.5], [100, 380, 800, 940, 0.8]], bg: 'bg-02', beats: [
        { f: 'meter', cam: { p: [2.2, 2.2, 8.6], l: [0.9, -0.3, 0], fov: 36, sx: 0.42 }, act: 0 },
        { f: 'chain', cam: { p: [0, 4.2, 8.5], l: [0, -0.2, -0.6], fov: 36, sx: 0.38 }, act: 1 },
        { f: 'grid97', cam: { p: [0, 6.4, 8.6], l: [0, -0.4, 0.2], fov: 36, sx: 0.42, sy: -0.06 }, act: 2 }
      ]
    },
    { id: 'target', safe: [[200, 220, 1720, 400, 0.6]], bg: 'bg-02', p0: { land: 1, dust: 1 }, beats: [{ f: 'pin', cam: { p: [0, 5.4, 10.5], l: [0, 0.3, 0], fov: 38 } }] },
    { id: 'listened', safe: [[100, 140, 1100, 400, 0.6], [100, 820, 1100, 960, 0.7]], bg: 'bg-01', p0: { listen: 0, dust: 1 }, beats: [{ f: 'constellation', cam: { p: [0, 2.2, 11.5], l: [0, 0, 0], fov: 36, sx: 0.32, sy: -0.12 } }, { p: { listen: 1 } }] },
    { id: 'sim', safe: [[100, 140, 1100, 400, 0.5], [100, 380, 660, 940, 0.8]], bg: 'bg-02', beats: [{ f: 'simgrid', cam: { p: [4, 7.4, 11.5], l: [0.2, -0.5, 0], fov: 36, sx: 0.42, sy: -0.06 } }] },
    { id: 'proto', bg: 'bg-02', beats: [{ f: 'bench', cam: { p: [-0.4, 7.1, 5.8], l: [0, 0, 0.1], fov: 34, sx: -0.26, sy: -0.1 } }, {}] },
    {
      id: 'impact', safe: [[100, 150, 1100, 440, 0.5], [100, 820, 1820, 1000, 0.75]], bg: 'bg-02', p0: Object.assign({}, FIELD0, { thirst: 1, pipe: 1 }), beats: [
        { f: 'field', cam: { p: [1.4, 1.9, -9], l: [0, 0, -36], fov: 38 } },
        { p: { fix: { to: 1, dur: 3.5 } }, cam: { p: [2.4, 2.8, -17], l: [0, 0, -37], fov: 40 }, camDur: 4 }
      ]
    },
    { id: 'sdgs', safe: [[100, 120, 1820, 760, 0.8]], bg: 'bg-06', beats: [{ f: 'planet', cam: { p: [0, 3.2, 16], l: [0, 2.6, -12], fov: 38 } }, {}, {}] },
    {
      id: 'phone', safe: [[100, 120, 1180, 1000, 0.8]], bg: 'bg-01', p0: Object.assign({}, FIELD0, { rot: 0.3, pipe: 0.3 }), beats: [
        { f: 'field', p: { pin: { to: 1, dur: 1, delay: 1.2 } }, cam: { p: [0, 2.3, 9.5], l: [0, 0.1, -18], fov: 40 } }
      ]
    },
    {
      id: 'close', safe: [[300, 760, 1620, 1010, 0.6]], bg: 'bg-01', p0: Object.assign({}, FIELD0, { rot: 0.3, pipe: 0.3, pin: 1 }), beats: [
        { f: 'field', p: { fix: { to: 1, dur: 3 }, pin: 0.35 }, cam: { p: [2.5, 3.6, 3], l: [0, 0, -24], fov: 40 } },
        { },
        { p: { roots: { to: 1, dur: 2.5 }, pin: 0 }, cam: { p: [0.6, -1.3, -4], l: [0, -0.1, -22], fov: 48 }, camDur: 3.4 }
      ]
    },
    { id: 'logo', bg: 'bg-03', p0: { dust: 0.7 }, beats: [{ f: 'logo', cam: { p: [0, 0, 20], l: [0, 0, 0], fov: 35, ap: 0, sway: 0 }, camDur: 1.4 }] },
    { id: 'thanks', bg: 'bg-03', p0: { drops: 0, dust: 1 }, beats: [{ f: 'water', cam: WATERCAM }] },
    { id: 'b-how', bg: 'bg-04', p0: { q: 0.6 }, beats: [QUIET] },
    { id: 'b-price', bg: 'bg-04', p0: { q: 0.6 }, beats: [QUIET] },
    { id: 'b-market', bg: 'bg-04', p0: { q: 0.6 }, beats: [QUIET] },
    { id: 'b-fund', bg: 'bg-04', p0: { q: 0.6 }, beats: [QUIET] },
    { id: 'b-test', bg: 'bg-04', p0: { q: 0.6 }, beats: [QUIET] }
  ];
  HP.SLIDES = SLIDES;
  const FIRST_BACKUP = SLIDES.findIndex((s) => s.id === 'b-how');

  /* ---------------- stage scaling ---------------- */
  const stage = $('#stage');
  function fit() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    HP.stageScale = s;
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
    E.resize(s);
  }

  /* ---------------- media slots ---------------- */
  let hasVideo = false;
  const clip = $('#clip');
  clip.addEventListener('loadeddata', () => { hasVideo = true; document.body.classList.add('has-video'); });
  clip.addEventListener('error', () => { hasVideo = false; document.body.classList.remove('has-video'); });
  // When the real clip exists it replaces the bench schematic. The app follows this timeline (seconds into the beat).
  HP.APP_TIMELINE = { watch: 3.7, leak: 5.0, healthy: 9.6, loop: 12.5 };

  /* ---------------- state ---------------- */
  let si = 0, beat = 0;

  function cumulative(slide, b) {
    const out = { p: Object.assign({}, slide.p0 || {}), f: null, cam: null, camDur: null, act: null };
    for (let i = 0; i <= b; i++) {
      const bt = slide.beats[i] || {};
      if (bt.f) out.f = bt.f;
      if (bt.cam) { out.cam = bt.cam; out.camDur = bt.camDur; }
      if (bt.act != null) out.act = bt.act;
      if (bt.p) for (const k in bt.p) out.p[k] = bt.p[k];
    }
    return out;
  }
  const finalValue = (v) => (v && typeof v === 'object' ? v.to : v);

  function formationFor(slide, f) {
    if (slide.id === 'proto' && hasVideo) return 'quiet';
    return f;
  }

  function apply(newSi, newBeat, mode) {
    // mode: 'enter' (new slide), 'fwd' (next beat), 'back' (previous beat or slide), 'jump'
    const slide = SLIDES[newSi];
    const st = cumulative(slide, newBeat);
    const enteringSlide = newSi !== si || mode === 'enter' || mode === 'jump';
    const prevF = E.current;
    const fname = formationFor(slide, st.f);
    if (enteringSlide) {
      E.markSlide();
      const target = {};
      for (const k in st.p) target[k] = finalValue(st.p[k]);
      // keep a running formation's params tweening when the formation continues (how → alert)
      if (prevF && prevF.name === fname) {
        const thisBeat = slide.beats[newBeat] || {};
        const startState = Object.assign({}, slide.p0 || {});
        for (let i = 0; i < newBeat; i++) Object.assign(startState, (slide.beats[i] || {}).p || {});
        E.setParams(Object.assign({}, startState, thisBeat.p || {}), { dur: 2.2 });
      } else {
        const base = {};
        for (const k in slide.p0 || {}) base[k] = finalValue(slide.p0[k]);
        for (let i = 0; i < newBeat; i++) {
          const bp = (slide.beats[i] || {}).p || {};
          for (const k in bp) base[k] = finalValue(bp[k]);
        }
        E.resetParams(base);
        const bp = (slide.beats[newBeat] || {}).p;
        if (bp) E.setParams(bp);
      }
      const fdur = reduced ? 0.9 : (slide.beats[0] && slide.beats[0].fdur) || undefined;
      E.setFormation(fname, { dur: fdur, spread: newSi === 1 && mode === 'enter' ? 1.6 : undefined });
      E.setSafe(slide.safe || null);
      if (st.cam) E.setCamera(st.cam, reduced ? 0.8 : st.camDur != null ? st.camDur : 2.6);
    } else {
      E.markBeat();
      const bt = slide.beats[newBeat] || {};
      if (mode === 'back') {
        const target = {};
        for (const k in st.p) target[k] = finalValue(st.p[k]);
        E.setParams(target, { dur: 1.2 });
      } else if (bt.p) E.setParams(bt.p);
      if (fname !== (E.current && E.current.name)) E.setFormation(fname);
      const camSpec = mode === 'back' ? st.cam : bt.cam;
      if (camSpec) E.setCamera(camSpec, reduced ? 0.8 : (mode === 'back' ? 1.6 : bt.camDur != null ? bt.camDur : 2.4));
    }
    if (enteringSlide) E.markSlide(); else E.markBeat();

    // DOM
    const prevSlideEl = $('.slide.active');
    const el = document.getElementById(slide.id);
    if (prevSlideEl && prevSlideEl !== el) {
      prevSlideEl.classList.add('gone');
      prevSlideEl.classList.remove('active');
      const pe = prevSlideEl;
      setTimeout(() => { if (!pe.classList.contains('active')) { pe.classList.remove('gone'); $$('.r', pe).forEach((r) => r.classList.remove('on')); } }, 700);
    }
    el.classList.add('active');
    el.classList.remove('gone');
    const animate = mode !== 'back';
    const baseDelay = enteringSlide && prevSlideEl && prevSlideEl !== el ? 250 : 0;
    $$('.r', el).forEach((r) => {
      const b = +r.dataset.b || 0;
      const out = r.dataset.out != null ? +r.dataset.out : Infinity;
      const on = newBeat >= b && newBeat < out;
      const was = r.classList.contains('on');
      if (on && !was) {
        const fresh = animate && (b === newBeat || enteringSlide);
        const d = fresh ? (+r.dataset.d || 0) + baseDelay : 0;
        r.style.transitionDelay = d + 'ms';
        r.classList.add('on');
        $$('.num', r).forEach((n) => countUp(n, fresh ? d : -1));
        if (r.classList.contains('num')) countUp(r, fresh ? d : -1);
      } else if (!on && was) {
        r.style.transitionDelay = '0ms';
        r.classList.remove('on');
      }
    });
    // active step markers (verbs lists)
    $$('[data-act]', el).forEach((li) => li.classList.toggle('act', st.act != null && +li.dataset.act === st.act));
    el.classList.toggle('has-act', st.act != null);
    setBg(slide.bg);
    if (slide.id === 'proto') {
      if (hasVideo && enteringSlide) { try { clip.currentTime = 0; clip.play(); } catch (e) { /* ignore */ } }
    } else if (!clip.paused) clip.pause();
    if (slide.id === 'logo') el.classList.toggle('play', true);
    si = newSi; beat = newBeat;
    if (!CAPTURE) history.replaceState(null, '', '#' + (si + 1) + (beat ? '.' + beat : ''));
    broadcast();
  }

  function setBg(name) {
    $$('.bg').forEach((b) => b.classList.toggle('on', b.dataset.bg === name));
  }

  /* ---------------- count-up ---------------- */
  const fmt = (v, dec) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  function countUp(n, delayMs) {
    const to = parseFloat(n.dataset.count), dec = +n.dataset.dec || 0, suf = n.dataset.suffix || '';
    const dur = (parseFloat(n.dataset.dur) || 1.2) * 1000;
    cancelAnimationFrame(n._raf);
    if (delayMs < 0 || reduced || CAPTURE) { n.textContent = fmt(to, dec) + suf; return; }
    n.textContent = fmt(0, dec) + suf;
    const t0 = performance.now() + delayMs;
    const step = (now) => {
      const e = Math.min(1, Math.max(0, (now - t0) / dur));
      const v = to * (1 - Math.pow(1 - e, 4));
      n.textContent = fmt(e >= 1 ? to : v, dec) + suf;
      if (e < 1) n._raf = requestAnimationFrame(step);
    };
    n._raf = requestAnimationFrame(step);
  }

  /* ---------------- navigation ---------------- */
  function next() {
    const slide = SLIDES[si];
    if (beat < slide.beats.length - 1) apply(si, beat + 1, 'fwd');
    else if (si < SLIDES.length - 1) apply(si + 1, 0, 'enter');
  }
  function prev() {
    if (beat > 0) apply(si, beat - 1, 'back');
    else if (si > 0) apply(si - 1, SLIDES[si - 1].beats.length - 1, 'jump');
  }
  function go(i, b) {
    i = Math.max(0, Math.min(SLIDES.length - 1, i));
    b = Math.max(0, Math.min(SLIDES[i].beats.length - 1, b || 0));
    apply(i, b, 'jump');
  }
  HP.deck = { next, prev, go, get state() { return { si, beat, id: SLIDES[si].id }; } };

  let goBuf = null;
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (goBuf !== null) {
      if (/^\d$/.test(k)) { goBuf += k; e.preventDefault(); return; }
      if (k === 'Enter') { const n = parseInt(goBuf, 10); goBuf = null; if (n) go(n - 1, 0); e.preventDefault(); return; }
      goBuf = null;
    }
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === ' ' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0, 0);
    else if (k === 'End') go(FIRST_BACKUP, 0);
    else if (k === 'f' || k === 'F') toggleFull();
    else if (k === 'b' || k === 'B' || k === '.') toggleBlack();
    else if (k === 'p' || k === 'P') openPresenter();
    else if (k === 'g' || k === 'G') goBuf = '';
    else if (k === 't' || k === 'T') { timerStart = Date.now(); broadcast(); }
    else if (k === '[' || k === ']') { E.gain = E.gain + (k === ']' ? 0.1 : -0.1); saveGain(); toast('Dot brightness ' + Math.round(E.gain * 100) + '%'); }
    else if (k === '?') { const h = $('#help'); h.hidden = !h.hidden; }
    else if (k === 'Escape') { $('#help').hidden = true; }
  });
  stage.addEventListener('click', (e) => { if (e.button === 0) next(); });
  stage.addEventListener('contextmenu', (e) => { e.preventDefault(); prev(); });
  let tx = null;
  stage.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (tx == null) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
  });

  function toggleFull() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    else document.exitFullscreen && document.exitFullscreen();
  }
  function toggleBlack() { $('#blackout').classList.toggle('on'); }

  // hide the cursor while presenting
  let idle;
  window.addEventListener('mousemove', () => {
    document.body.classList.remove('nocursor');
    clearTimeout(idle);
    idle = setTimeout(() => document.body.classList.add('nocursor'), 1800);
  });

  /* ---------------- presenter view ---------------- */
  let presWin = null, timerStart = null;
  function openPresenter() {
    if (presWin && !presWin.closed) { presWin.focus(); return; }
    presWin = window.open('presenter.html', 'hydropin-presenter', 'width=1280,height=760');
    setTimeout(broadcast, 600);
  }
  function stateMsg() {
    const slide = SLIDES[si];
    const lines = (HP.SCRIPT[slide.id] || [])[beat] || [];
    let nSi = si, nB = beat + 1;
    if (nB >= slide.beats.length) { nSi = si + 1; nB = 0; }
    const nextLines = nSi < SLIDES.length ? ((HP.SCRIPT[SLIDES[nSi].id] || [])[nB] || []) : [];
    const chap = +document.getElementById(slide.id).dataset.chapter;
    return {
      type: 'hp-state', si, beat, total: SLIDES.length, beats: slide.beats.length, id: slide.id,
      lines, nextLines, nextId: nSi < SLIDES.length ? SLIDES[nSi].id : null,
      section: HP.SECTIONS.find((s) => s.n === chap) || null, timerStart
    };
  }
  function broadcast() {
    if (si > 0 && timerStart == null && SLIDES[si].id !== 'cover') timerStart = Date.now();
    if (presWin && !presWin.closed) presWin.postMessage(stateMsg(), '*');
  }
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type !== 'hp-cmd') return;
    if (d.cmd === 'next') next();
    else if (d.cmd === 'prev') prev();
    else if (d.cmd === 'reset-timer') { timerStart = Date.now(); broadcast(); }
    else if (d.cmd === 'hello') broadcast();
  });
  setInterval(broadcast, 1000);

  /* ---------------- per-frame DOM: anchors, app state ---------------- */
  const appState = $('#appState'), appNote = $('#appNote'), appPin = $('#appPin');
  const loopItems = $$('#loopList li');
  let lastApp = '';
  E.onFrame((t, p) => {
    const f = E.current;
    const el = document.getElementById(SLIDES[si].id);
    if (!el) return;
    const anc = f && f.anchors ? f.anchors(p) : null;
    $$('.anc', el).forEach((a) => {
      const key = a.dataset.anchor, v = anc && anc[key];
      if (!v) { a.style.setProperty('--av', 0); return; }
      const pr = HP.project(v[0], v[1], v[2]);
      const vis = (v[3] == null ? 1 : v[3]) * (pr[2] ? 1 : 0);
      const align = a.dataset.align === 'left' ? 'translate(0,-50%)' : 'translate(-50%,-100%)';
      a.style.transform = `translate3d(${pr[0].toFixed(1)}px, ${pr[1].toFixed(1)}px, 0) ${align}`;
      a.style.setProperty('--av', vis.toFixed(3));
    });
    if (SLIDES[si].id === 'learn') {
      const tb = (p.tBeat || 0) % 10.5;
      const step = Math.min(3, Math.floor((tb % 2.6) / 0.65));
      loopItems.forEach((li, i) => li.classList.toggle('hot', i === step));
    }
    if (SLIDES[si].id === 'proto') {
      const tb = hasVideo ? clip.currentTime : p.tBeat;
      const T = HP.APP_TIMELINE;
      const c = tb % T.loop;
      const s = c < T.watch ? 'healthy' : c < T.leak ? 'watch' : c < T.healthy ? 'leak' : 'healthy';
      if (s !== lastApp) {
        lastApp = s;
        appState.dataset.s = s;
        appState.querySelector('.w').textContent = s === 'healthy' ? 'All is well' : s === 'watch' ? 'Watching' : 'Leak · branch A';
        appNote.textContent = s === 'healthy' ? 'Pressure and flow are normal.' : s === 'watch' ? 'Flow is up. Checking the branches.' : 'Dig at the pin on branch A.';
        appPin.style.opacity = s === 'leak' ? 1 : 0;
      }
    }
  });

  function saveGain() { try { localStorage.setItem('hp-gain', String(E.gain)); } catch (e) { /* private mode */ } }
  let toastT;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1400);
  }

  /* ---------------- boot ---------------- */
  E.init($('#gl'));
  try { const g = parseFloat(localStorage.getItem('hp-gain')); if (g) E.gain = g; } catch (e) { /* private mode */ }
  E.setReduced(reduced);
  fit();
  window.addEventListener('resize', fit);
  if (CAPTURE) document.body.classList.add('capture');
  const h = location.hash.replace('#', '').split('.');
  const startSi = Math.max(0, Math.min(SLIDES.length - 1, (parseInt(h[0], 10) || 1) - 1));
  const startB = Math.max(0, parseInt(h[1], 10) || 0);
  si = -1;
  apply(startSi, Math.min(startB, SLIDES[startSi].beats.length - 1), 'enter');
  E.start();
})();
