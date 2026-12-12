/* HydroPin deck · particle engine
   One persistent field of dots. Formations decide where each dot wants to be;
   the engine dissolves dots from one formation into the next and moves the camera. */
(function () {
  'use strict';
  const HP = (window.HP = window.HP || {});
  const N = (HP.N = 24000);

  HP.COL = {
    flow: [0.498, 0.890, 0.910],
    star: [0.933, 0.941, 1.0],
    aur: [0.718, 0.659, 1.0],
    dawn: [0.949, 0.722, 0.635],
    neb: [0.165, 0.176, 0.478],
    deep: [0.075, 0.263, 0.302],
    white: [1, 1, 1]
  };

  /* deterministic randoms, 8 per slot */
  let seed = 20261212;
  const rand = (HP.rand = function () {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  });
  const RND = (HP.RND = new Float32Array(N * 8));
  for (let i = 0; i < RND.length; i++) RND[i] = rand();
  const PERM = new Uint32Array(N);
  for (let i = 0; i < N; i++) PERM[i] = i;
  for (let i = N - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = PERM[i]; PERM[i] = PERM[j]; PERM[j] = t;
  }

  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const easeIO = (HP.easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2));
  const easeOut = (HP.easeOut = (t) => 1 - Math.pow(1 - t, 4));
  HP.clamp01 = clamp01;

  /* ---------- formations registry ---------- */
  const F = (HP.F = HP.F || {});
  let fCounter = 0;
  HP.formation = function (name, def) {
    def.name = name;
    def.off = (fCounter++ * 4099 + 17) % N;
    F[name] = def;
  };

  /* ---------- three setup ---------- */
  let renderer, scene, camera, points, geo, mat;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const siz = new Float32Array(N), alp = new Float32Array(N), sof = new Float32Array(N);
  const P0 = new Float32Array(N * 3), C0 = new Float32Array(N * 3);
  const S0 = new Float32Array(N), A0 = new Float32Array(N), K0 = new Float32Array(N);
  const DLY = new Float32Array(N);
  const NZ = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    NZ[i * 3] = rand() - 0.5; NZ[i * 3 + 1] = rand() - 0.5; NZ[i * 3 + 2] = rand() - 0.5;
  }

  const VS = `
    attribute vec3 aCol; attribute float aSize; attribute float aAlpha; attribute float aSoft;
    uniform float uScale; uniform float uFocus; uniform float uAp; uniform float uMax; uniform float uPR; uniform float uDot; uniform float uGain; uniform vec4 uSafeA; uniform vec4 uSafeB; uniform vec2 uSafeK;
    varying vec3 vC; varying float vA; varying float vS;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      float d = -mv.z;
      gl_Position = projectionMatrix * mv;
      float dd = max(d, 0.05);
      float base = aSize * uDot * uScale / dd;
      float coc = uAp * abs(dd - uFocus) / dd * uScale / max(uFocus, 0.5);
      float sz = sqrt(base * base + coc * coc);
      sz = clamp(sz, 1.25 * uPR, uMax);
      vA = aAlpha * clamp((base * base + 1.6 * uPR) / (sz * sz), 0.025, 1.0);
      vA *= smoothstep(0.35, 1.4, d) * uGain;
      // text-safe areas: dots behind a text block step back so the words stay legible
      vec2 ndc = gl_Position.xy / max(gl_Position.w, 0.0001);
      vec2 px = vec2((ndc.x * 0.5 + 0.5) * 1920.0, (0.5 - ndc.y * 0.5) * 1080.0);
      float dA = max(max(uSafeA.x - px.x, px.x - uSafeA.z), max(uSafeA.y - px.y, px.y - uSafeA.w));
      float dB = max(max(uSafeB.x - px.x, px.x - uSafeB.z), max(uSafeB.y - px.y, px.y - uSafeB.w));
      vA *= (1.0 - uSafeK.x * (1.0 - smoothstep(0.0, 80.0, dA))) * (1.0 - uSafeK.y * (1.0 - smoothstep(0.0, 80.0, dB)));
      vS = max(aSoft, clamp(coc / sz * 1.4, 0.0, 1.0));
      vC = aCol;
      gl_PointSize = sz;
    }`;
  const FS = `
    precision mediump float;
    varying vec3 vC; varying float vA; varying float vS;
    void main(){
      vec2 q = gl_PointCoord - 0.5;
      float r = length(q) * 2.0;
      if (r > 1.0) discard;
      float crisp = 1.0 - smoothstep(0.5, 1.0, r);
      float g = 1.0 - r * r;
      float a = mix(crisp, g * g, vS) * vA;
      gl_FragColor = vec4(vC * a, a);
    }`;

  function init(canvas) {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.05, 600);
    geo = new THREE.BufferGeometry();
    const add = (name, arr, n) => {
      const a = new THREE.BufferAttribute(arr, n);
      a.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute(name, a);
    };
    add('position', pos, 3); add('aCol', col, 3); add('aSize', siz, 1); add('aAlpha', alp, 1); add('aSoft', sof, 1);
    mat = new THREE.ShaderMaterial({
      vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, depthTest: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      uniforms: {
        uScale: { value: 1000 }, uFocus: { value: 12 }, uAp: { value: 0.0 },
        uMax: { value: 90 }, uPR: { value: 1 }, uDot: { value: 1 }, uGain: { value: 1.3 },
        uSafeA: { value: new THREE.Vector4(0, 0, 0, 0) }, uSafeB: { value: new THREE.Vector4(0, 0, 0, 0) }, uSafeK: { value: new THREE.Vector2(0, 0) }
      }
    });
    points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);
    // all dots start invisible, scattered in the dust field
    for (let i = 0; i < N; i++) { dust(i, 0, {}, o); write(i, o); siz[i] = o.s; alp[i] = 0; }
    snapshot();
    resize(1);
  }

  let pixelRatio = 1;
  function resize(stageScale) {
    if (!renderer) return;
    pixelRatio = Math.min(2, Math.max(0.6, stageScale * (window.devicePixelRatio || 1))) * qualityScale;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(1920, 1080, false);
    mat.uniforms.uPR.value = pixelRatio;
    mat.uniforms.uMax.value = 96 * pixelRatio;
  }

  /* ---------- clock ---------- */
  let clockOffset = 0, frozen = null;
  const now = () => (frozen != null ? frozen : performance.now() / 1000 + clockOffset);
  HP.now = now;

  /* ---------- params (tweened) ---------- */
  const tw = {};
  function pGet(name, t) {
    const w = tw[name];
    if (!w) return 0;
    if (t <= w.t0) return w.from;
    if (w.dur <= 0) return w.to;
    const e = clamp01((t - w.t0) / w.dur);
    return w.from + (w.to - w.from) * (w.lin ? e : easeIO(e));
  }
  function setParams(obj, opts) {
    const t = now();
    opts = opts || {};
    for (const k in obj) {
      let v = obj[k], dur = opts.dur != null ? opts.dur : 1.6, delay = opts.delay || 0, lin = false;
      if (v && typeof v === 'object') { dur = v.dur != null ? v.dur : dur; delay = v.delay || 0; lin = !!v.lin; v = v.to; }
      tw[k] = { from: pGet(k, t), to: v, t0: t + delay, dur, lin };
    }
  }
  function resetParams(obj) {
    for (const k in tw) delete tw[k];
    for (const k in obj) tw[k] = { from: obj[k], to: obj[k], t0: 0, dur: 0 };
  }

  /* ---------- dust: the quiet noosphere around every formation ---------- */
  const DUSTBOX = [-40, 40, -6, 26, -80, 10];
  function dust(i, t, p, o) {
    const b = (cur && cur.dust) || DUSTBOX;
    const r = i * 8;
    o.x = b[0] + (b[1] - b[0]) * RND[r] + Math.sin(t * 0.05 + RND[r + 3] * 6.28) * 0.9;
    o.y = b[2] + (b[3] - b[2]) * RND[r + 1] + Math.sin(t * 0.04 + RND[r + 4] * 6.28) * 0.6;
    o.z = b[4] + (b[5] - b[4]) * RND[r + 2];
    const m = RND[r + 5];
    const c = m < 0.7 ? HP.COL.star : HP.COL.aur;
    o.r = c[0]; o.g = c[1]; o.b = c[2];
    o.s = 0.05 + RND[r + 6] * 0.05;
    const tw = 0.65 + 0.35 * Math.sin(t * (0.4 + RND[r + 7]) + RND[r + 3] * 20);
    o.a = (0.05 + 0.13 * RND[r + 7]) * tw * 0.4 * (p.dust == null ? 1 : p.dust); // merged deck: quieter dust
    o.k = 0;
  }

  /* ---------- state ---------- */
  let cur = null;
  let trStart = -1, trDur = 1.8, trMax = 0;
  const o = { x: 0, y: 0, z: 0, r: 0, g: 0, b: 0, s: 0, a: 0, k: 0 };
  function write(i, o) {
    const j = i * 3;
    pos[j] = o.x; pos[j + 1] = o.y; pos[j + 2] = o.z;
    col[j] = o.r; col[j + 1] = o.g; col[j + 2] = o.b;
    siz[i] = o.s; alp[i] = o.a; sof[i] = o.k;
  }
  function snapshot() {
    P0.set(pos); C0.set(col); S0.set(siz); A0.set(alp); K0.set(sof);
  }
  const FADE = true;
  let THIN = null;
  function setFormation(name, opts) {
    const f = F[name];
    if (!f) { console.warn('no formation', name); return; }
    if (f.build && !f.built) { f.build(); f.built = true; }
    if (cur === f && !(opts && opts.force)) return;
    snapshot();
    const prev = cur;
    cur = f;
    trStart = now();
    trDur = FADE ? 1.1 : (opts && opts.dur) || f.trDur || 1.9;
    const spread = (opts && opts.spread != null) ? opts.spread : (f.spread != null ? f.spread : 0.9);
    trMax = 0;
    for (let i = 0; i < N; i++) {
      const k = PERM[(i + f.off) % N];
      let d = FADE ? RND[i * 8 + 7] * 0.25 : RND[i * 8 + 7] * spread;
      if (!FADE && f.delay && k < f.count) d = f.delay(k, i);
      DLY[i] = d;
      if (d > trMax) trMax = d;
    }
    if (opts && opts.instant) trStart = now() - 100;
    HP.formationChanged && HP.formationChanged(prev, f);
  }

  /* ---------- camera ---------- */
  const V = () => new THREE.Vector3();
  const tmpM = new THREE.Matrix4();
  let camFrom = null, camTo = null, camT0 = 0, camDur = 2.4;
  function poseFrom(spec) {
    const p = {
      pos: V(), quat: new THREE.Quaternion(), target: V(),
      fov: spec.fov || 36, sx: spec.sx || 0, sy: spec.sy || 0,
      ap: spec.ap != null ? spec.ap : 0.05, focus: 0, orbit: spec.orbit || 0, sway: spec.sway != null ? spec.sway : 1
    };
    if (spec.top) {
      // top-down camera that maps a world rect onto a stage rect
      const t = spec.top; // {cx, cz, px:[x,y], ppu}
      const visH = 1080 / t.ppu;
      const H = visH / (2 * Math.tan((p.fov * Math.PI) / 360));
      p.pos.set(t.cx, H, t.cz);
      p.target.set(t.cx, 0, t.cz);
      tmpM.lookAt(p.pos, p.target, new THREE.Vector3(0, 0, -1));
      p.quat.setFromRotationMatrix(tmpM);
      p.sx = (t.px[0] - 960) / 960;
      p.sy = -(t.px[1] - 540) / 540;
    } else {
      p.pos.fromArray(spec.p);
      p.target.fromArray(spec.l);
      tmpM.lookAt(p.pos, p.target, new THREE.Vector3(0, 1, 0));
      p.quat.setFromRotationMatrix(tmpM);
    }
    p.dist = p.pos.distanceTo(p.target);
    p.focus = spec.focus != null ? spec.focus : p.dist;
    return p;
  }
  function currentPose() {
    return {
      pos: camera.position.clone(), quat: camera.quaternion.clone(), target: curTarget.clone(), dist: curDist,
      fov: camera.fov, sx: curSx, sy: curSy, ap: mat.uniforms.uAp.value, focus: mat.uniforms.uFocus.value, orbit: 0, sway: curSway
    };
  }
  let curSx = 0, curSy = 0, curSway = 1, curDist = 10;
  const curTarget = new THREE.Vector3();
  const fwd = new THREE.Vector3();
  function setCamera(spec, dur) {
    camFrom = camTo ? currentPose() : null;
    camTo = poseFrom(spec);
    camT0 = now();
    camDur = dur != null ? dur : 2.4;
    if (!camFrom || dur === 0) { camFrom = camTo; camDur = 0.0001; }
  }
  const qa = new THREE.Quaternion(), va = V(), vb = V(), axisY = new THREE.Vector3(0, 1, 0);
  const qOrbit = new THREE.Quaternion();
  function updateCamera(t) {
    if (!camTo) return;
    const e = easeIO(clamp01((t - camT0) / camDur));
    // interpolate around the look target: target and distance blend, orientation slerps,
    // so the subject glides instead of swinging out of frame
    let toQuat = camTo.quat;
    if (camTo.orbit) {
      const ang = (camTo.orbit * Math.PI / 180) * Math.sin((t - camT0) * 0.09) * 6;
      qOrbit.setFromAxisAngle(axisY, ang);
      qa.copy(qOrbit).multiply(camTo.quat);
      toQuat = qa;
    }
    curTarget.copy(camFrom.target).lerp(camTo.target, e);
    curDist = camFrom.dist * Math.pow(camTo.dist / camFrom.dist, e);
    camera.quaternion.copy(camFrom.quat).slerp(toQuat, e);
    fwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
    camera.position.copy(curTarget).addScaledVector(fwd, -curDist);
    camera.fov = camFrom.fov + (camTo.fov - camFrom.fov) * e;
    curSx = camFrom.sx + (camTo.sx - camFrom.sx) * e;
    curSy = camFrom.sy + (camTo.sy - camFrom.sy) * e;
    curSway = camFrom.sway + (camTo.sway - camFrom.sway) * e;
    mat.uniforms.uAp.value = camFrom.ap + (camTo.ap - camFrom.ap) * e;
    mat.uniforms.uFocus.value = camFrom.focus + (camTo.focus - camFrom.focus) * e;
    // breathing sway, in camera space
    const sw = curSway * (reduced ? 0 : 1);
    if (sw) {
      vb.set(Math.sin(t * 0.21) * 0.07, Math.sin(t * 0.17 + 1.3) * 0.05, 0).multiplyScalar(sw).applyQuaternion(camera.quaternion);
      camera.position.add(vb);
    }
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] -= curSx;
    camera.projectionMatrix.elements[9] -= curSy;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    const sh = renderer.getDrawingBufferSize(new THREE.Vector2()).y;
    mat.uniforms.uScale.value = sh / (2 * Math.tan((camera.fov * Math.PI) / 360));
  }

  /* ---------- projection for DOM anchors ---------- */
  const pv = V();
  HP.project = function (x, y, z) {
    pv.set(x, y, z).project(camera);
    return [(pv.x * 0.5 + 0.5) * 1920, (-pv.y * 0.5 + 0.5) * 1080, pv.z < 1 && pv.z > -1];
  };

  /* ---------- loop ---------- */
  const frameHooks = [];
  let beatStart = 0, slideStart = 0;
  const p = {};
  let reduced = false;
  let qualityScale = 1, slowFrames = 0, lastT = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!renderer || !cur) return;
    const t = now();
    for (const k in tw) p[k] = pGet(k, t);
    p.t = t; p.tBeat = t - beatStart; p.tSlide = t - slideStart;
    HP.camPos = camera.position;
    if (cur.frame) cur.frame(t, p);
    if (!THIN) { THIN = new Uint8Array(N); for (let q = 0; q < N; q++) THIN[q] = RND[q * 8 + 6] < 0.4 ? 1 : 0; }
    const inTr = trStart >= 0;
    const f = cur, cnt = f.count, off = f.off;
    for (let i = 0; i < N; i++) {
      const k = PERM[(i + off) % N];
      if (k < cnt) f.eval(k, t, p, o, i); else dust(i, t, p, o);
      if (inTr && FADE) {
        // merged deck: no flying dots between slides, the old picture fades out, the new one fades in
        const e = Math.max(0, (t - trStart - DLY[i]) / trDur);
        if (e < 0.5) {
          const j = i * 3;
          o.x = P0[j]; o.y = P0[j + 1]; o.z = P0[j + 2]; o.r = C0[j]; o.g = C0[j + 1]; o.b = C0[j + 2];
          o.s = S0[i]; o.k = K0[i]; o.a = A0[i] * (1 - e * 2);
        } else if (e < 1) o.a *= (e - 0.5) * 2;
      } else if (inTr) {
        let e = (t - trStart - DLY[i]) / trDur;
        if (e < 1) {
          e = e < 0 ? 0 : easeIO(e);
          const j = i * 3, m = Math.sin(Math.PI * e);
          const dx = o.x - P0[j], dy = o.y - P0[j + 1], dz = o.z - P0[j + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          const bow = m * Math.min(dist * 0.22, 3.5);
          o.x = P0[j] + dx * e + NZ[j] * bow;
          o.y = P0[j + 1] + dy * e + NZ[j + 1] * bow;
          o.z = P0[j + 2] + dz * e + NZ[j + 2] * bow;
          o.r = C0[j] + (o.r - C0[j]) * e;
          o.g = C0[j + 1] + (o.g - C0[j + 1]) * e;
          o.b = C0[j + 2] + (o.b - C0[j + 2]) * e;
          o.s = (S0[i] + (o.s - S0[i]) * e) * (1 + 1.6 * m);
          o.a = (A0[i] + (o.a - A0[i]) * e) * (1 - 0.45 * m);
          o.k = Math.max(K0[i] + (o.k - K0[i]) * e, m * 0.8);
        }
      }
      if (THIN[i] && o.k < 0.25 && o.s < 0.065) o.a = 0; // merged deck: about 40% fewer dots
      if (blackout < 1) o.a *= blackout;
      write(i, o);
    }
    if (inTr && t > trStart + trMax + trDur) trStart = -1;
    const a = geo.attributes;
    a.position.needsUpdate = a.aCol.needsUpdate = a.aSize.needsUpdate = a.aAlpha.needsUpdate = a.aSoft.needsUpdate = true;
    mat.uniforms.uDot.value = p.dot == null ? 1 : p.dot;
    // per-slide dimming eases over ~1 s, alongside the dot cross-fade
    slideGain += (slideGainTo - slideGain) * Math.min(1, Math.max(0, t - lastDimT) * 3); lastDimT = t;
    mat.uniforms.uGain.value = userGain * slideGain;
    updateCamera(t);
    // ease the text-safe masks toward their targets
    {
      const u = mat.uniforms, s = Math.min(1, (t - (lastSafeT || t)) * 4); lastSafeT = t;
      const A = safeTo[0], B = safeTo[1];
      if (A) u.uSafeA.value.lerp(tmpV4.set(A[0], A[1], A[2], A[3]), s);
      if (B) u.uSafeB.value.lerp(tmpV4.set(B[0], B[1], B[2], B[3]), s);
      u.uSafeK.value.x += ((A ? A[4] : 0) - u.uSafeK.value.x) * s;
      u.uSafeK.value.y += ((B ? B[4] : 0) - u.uSafeK.value.y) * s;
    }
    for (const h of frameHooks) h(t, p);
    renderer.render(scene, camera);
    // adaptive quality: drop resolution if the venue laptop struggles
    const dt = t - lastT; lastT = t;
    if (dt > 0.034 && dt < 0.5) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 90 && qualityScale > 0.6) { qualityScale *= 0.8; slowFrames = 0; resize(HP.stageScale || 1); }
  }

  let blackout = 1, lastSafeT = 0;
  let userGain = 1.3, slideGain = 1, slideGainTo = 1, lastDimT = 0;
  const safeTo = [null, null];
  const tmpV4 = new THREE.Vector4();
  HP.engine = {
    init, resize, setFormation, setCamera, setParams, resetParams,
    markBeat() { beatStart = now(); },
    markSlide() { slideStart = beatStart = now(); },
    onFrame(fn) { frameHooks.push(fn); },
    skip(sec) { if (frozen != null) frozen += sec; else clockOffset += sec; },
    freeze(on) { if (on) frozen = now(); else if (frozen != null) { clockOffset = frozen - performance.now() / 1000; frozen = null; } },
    setReduced(v) { reduced = v; },
    setBlackout(v) { blackout = v; },
    setSafe(list) { safeTo[0] = (list && list[0]) || null; safeTo[1] = (list && list[1]) || null; },
    // gain: the presenter's brightness ([ and ]); dim: a slide's own step back (1 = none)
    get gain() { return userGain; },
    set gain(v) { userGain = Math.max(0.5, Math.min(3, v)); },
    setDim(v) { slideGainTo = v == null ? 1 : v; },
    get current() { return cur; },
    start() { requestAnimationFrame(frame); }
  };
})();
