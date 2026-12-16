// ---------- game state ----------
const G = {
  playing: false, timeLeft: ROUND, t: 0, spawnAcc: 0,
  wind: { x: 0, z: 0 }, gust: { next: 1e9, warn: false, active: false, t: 0, dur: 3.5, dx: 1, dz: 0, peak: 4.2 },
  gusts: 0, dogsChased: 0, score: 0, banked: 0, moved: false, countT: 0,
};
const PROG_KEY = 'leafstorm-progress-v10';
let progress = { autumn: { stars: [], best: [] } };
try {
  const p = JSON.parse(localStorage.getItem(PROG_KEY) || 'null');
  const p8 = p ? null : JSON.parse(localStorage.getItem('leafstorm-progress-v8') || 'null'), p9 = p ? null : JSON.parse(localStorage.getItem('leafstorm-progress-v9') || 'null');
  if (p && p.autumn) progress = { autumn: p.autumn };
  else if (p9 && p9.autumn) {   // the six places with Golf Club: the Old Estate takes its slot (levels 9-11), its old results from before that if any
    const a = p9.autumn, o = (p8 && p8.autumn) || {}, pick = (k, n, L) => n >= 9 && n <= 11 ? (o[k] || [])[L.oi] || (k === 'ch' ? [] : 0) : (a[k] || [])[n] || (k === 'ch' ? [] : 0);
    progress = { autumn: Object.assign({}, a, { stars: LEVELS.map((L, n) => pick('stars', n, L)), best: LEVELS.map((L, n) => pick('best', n, L)), ch: LEVELS.map((L, n) => pick('ch', n, L)) }) };
  }
  else if (p8 && p8.autumn) { const a = p8.autumn; progress = { autumn: Object.assign({}, a, { stars: LEVELS.map(L => (a.stars || [])[L.oi] || 0), best: LEVELS.map(L => (a.best || [])[L.oi] || 0), ch: LEVELS.map(L => (a.ch || [])[L.oi] || []) }) }; }   // the old 30 levels, cut to the 18 that stay
  else {   // progress from before the locations: put it in the new order
    const o = JSON.parse(localStorage.getItem('leafstorm-progress-v7') || 'null');
    if (o && o.autumn) { const a = o.autumn; progress.autumn = { stars: ORDER.map(i => a.stars[i] || 0), best: ORDER.map(i => (a.best || [])[i] || 0), ch: ORDER.map(i => (a.ch || [])[i] || []) }; }
  }
} catch (e) { }
if (BOOT_PROG && BOOT_PROG.autumn) {   // carried along through the page reload, in case storage is off
  const a = progress.autumn, b = BOOT_PROG.autumn; a.ch = a.ch || [];
  for (let i = 0; i < LEVELS.length; i++) { a.stars[i] = Math.max(a.stars[i] || 0, (b.stars || [])[i] || 0); a.best[i] = Math.max(a.best[i] || 0, (b.best || [])[i] || 0); const x = a.ch[i] || [], y = (b.ch || [])[i] || []; a.ch[i] = [!!(x[0] || y[0]), !!(x[1] || y[1])]; }
}
const saveProgress = () => { progress.autumn.ts = Date.now(); try { localStorage.setItem(PROG_KEY, JSON.stringify(progress)); localStorage.setItem('leafstorm-season', season); } catch (e) { } };
if (BOOT_PROG && BOOT_PROG.autumn && (BOOT_PROG.autumn.ts || 0) > (progress.autumn.ts || 0)) { progress.autumn.coins = BOOT_PROG.autumn.coins || 0; progress.autumn.up = { ...(BOOT_PROG.autumn.up || {}) }; progress.autumn.ts = BOOT_PROG.autumn.ts; }
const UP = () => progress.autumn.up || (progress.autumn.up = {});
{ // running shoes and the bigger horn left the shop: what you paid for them comes back as coins
  const u = UP(), a = progress.autumn; let back = 0;
  for (const [k, costs] of [['shoes', [40, 110, 180]], ['horn', [50, 130, 220]]]) { for (let j = 0; j < Math.min(3, u[k] || 0); j++) back += costs[j]; delete u[k]; }
  if (back) { a.coins = (a.coins || 0) + back; saveProgress(); }
}
const DRESS = [rig.dress];   // models that show their upgrades (blower, cart, buggy): rebuilt when you buy something
const BORDER = { lvl: 0, k: 0, h: 0, show: null, g: null, wob: 0 };   // the tarp border upgrade: keeps leaves from leaving your tarp
{ // what it looks like: 1 a low rope edge on stakes, 2 a net on posts, 3 the same net a bit higher, with a cream band on top
  const g = new THREE.Group(); scene.add(g); BORDER.g = g;
  const nc = document.createElement('canvas'); nc.width = nc.height = 64; const x = nc.getContext('2d');
  x.strokeStyle = 'rgba(250,244,228,0.9)'; x.lineWidth = 3; for (let i = 0; i <= 64; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(64, i); x.stroke(); }
  const ntex = new THREE.CanvasTexture(nc); ntex.wrapS = ntex.wrapT = THREE.RepeatWrapping;
  BORDER.show = () => {
    while (g.children.length) { const c = g.children.pop(); c.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    const L = BORDER.lvl; g.visible = L > 0; if (!L) return;
    const R0 = PILE.r + 0.08, n = L === 1 ? 16 : 12, h = [0, 0.5, 0.95, 1.2][L];
    const wood = toon(0x8a5a33), white = toon(0xf4efe4), rope = toon(0xe8d7a8);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, px = Math.cos(a) * R0, pz = Math.sin(a) * R0;
      mesh(new THREE.CylinderGeometry(L === 1 ? 0.045 : 0.055, 0.06, h, 8), wood, px, h / 2, pz, g);
      if (L === 3) mesh(new THREE.SphereGeometry(0.07, 8, 6), white, px, h + 0.02, pz, g, false);
    }
    for (const y of L === 1 ? [0.2, 0.44] : [0.18, h - 0.04]) { const top = L === 3 && y > 0.5, t = mesh(new THREE.TorusGeometry(R0, top ? 0.05 : L === 1 ? 0.035 : 0.03, 6, 64), top ? white : rope, 0, y, 0, g); t.rotation.x = Math.PI / 2; }
    if (L >= 2) {
      const tex = ntex.clone(); tex.needsUpdate = true; tex.repeat.set(Math.round(R0 * Math.PI * 2 / 0.28), Math.round((h - 0.2) / 0.28));
      const net = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, h - 0.22, 48, 1, true), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.85 }));
      net.position.y = 0.18 + (h - 0.22) / 2; net.userData.noOutline = true; g.add(net); BORDER.net = net;
    } else BORDER.net = null;
  };
}
function applyUpgrades() {
  const u = UP(), b = u.blower || 0, g = u.bag || 0;
  BLOW_F = BASE.BLOW_F * (1 + 0.1 * b); TURBO_F = BASE.TURBO_F * (1 + 0.1 * b);
  BLOW_R = BASE.BLOW_R * (1 + 0.04 * b); TURBO_R = BASE.TURBO_R * (1 + 0.04 * b);
  BAG_MAX = [40, 50, 60, 75][g]; SUCK_RATE = [15, 18, 21, 24][g]; SUCK_R = BASE.SUCK_R * (1 + 0.04 * g); BIN_MULT = 1;
  BORDER.lvl = u.border || 0; BORDER.k = [0, 0.35, 0.55, 0.75][BORDER.lvl]; BORDER.h = [0, 0.6, 1.05, 1.35][BORDER.lvl]; if (BORDER.show) BORDER.show(); for (const f of DRESS) f();
  SPEED_K = 1; HORN_MAX = 3; DAZE = 10;   // running shoes and the bigger horn are gone from the shop
  const rl = u.ride || 0; RIDE_CAP = [25, 30, 35, 45][rl]; RIDE_RATE = 22 + 3 * rl; RIDE_SPEED = 8.5 * (1 + 0.05 * rl);
}
applyUpgrades();
const unlocked = (sn, i) => i === 0 || (progress[sn].stars[i - 1] || 0) > 0;
const highestUnlocked = sn => { let h = 0; for (let i = 0; i < LEVELS.length; i++) if (unlocked(sn, i)) h = i; return h; };

// ---------- input ----------
const keys = new Set();
const input = { mx: 0, mz: 0, turbo: false, aimX: 0, aimZ: -1, hasAim: false, sling: false, slingX: 0, slingZ: -1, slingD: 7 };
let mouseAim = false, mouseDown = false, spaceDown = false, rightDown = false, suckBtnDown = false;
const mouseNDC = new THREE.Vector2();
const ray = new THREE.Raycaster(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -GROUND_Y), hit = new THREE.Vector3();
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); keys.add(k);
  if (k === 'f' && !e.repeat) toggleRide();
  if (k === ' ') { spaceDown = true; e.preventDefault(); }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
});
addEventListener('keyup', e => { const k = e.key.toLowerCase(); keys.delete(k); if (k === ' ') spaceDown = false; });
addEventListener('blur', () => { keys.clear(); spaceDown = false; mouseDown = false; rightDown = false; suckBtnDown = false; });
const canvasEl = renderer.domElement;
canvasEl.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouseAim = true; mouseNDC.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); });
canvasEl.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 2) { rightDown = true; mouseAim = true; mouseNDC.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); } if (e.pointerType === 'mouse' && e.button === 0) { mouseDown = true; mouseAim = true; mouseNDC.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); } });
addEventListener('pointerup', e => { if (e.pointerType === 'mouse') { if (e.button === 2) rightDown = false; else mouseDown = false; } });
{
  const sb = document.getElementById('suckBtn');
  sb.addEventListener('pointerdown', e => { suckBtnDown = true; sb.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); });
  const up = () => { suckBtnDown = false; };
  sb.addEventListener('pointerup', up); sb.addEventListener('pointercancel', up); sb.addEventListener('lostpointercapture', up);
  const hb = document.getElementById('hornBtn');
  hb.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); horn(); });
  hb.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); horn(); } });
}
canvasEl.addEventListener('contextmenu', e => e.preventDefault());

const sticks = {
  L: { id: null, ox: 0, oy: 0, x: 0, y: 0, base: document.getElementById('baseL'), knob: document.getElementById('knobL') },
  R: { id: null, ox: 0, oy: 0, x: 0, y: 0, base: document.getElementById('baseR'), knob: document.getElementById('knobR') },
  S: { id: null, ox: 0, oy: 0, x: 0, y: 0, base: document.getElementById('baseS'), knob: document.getElementById('knobS') },
};
// touch devices use real touch events (with preventDefault), so iOS cannot steal a long press
const HAS_TOUCH = 'ontouchstart' in window;
function bindStick(zoneEl, s) {
  const start = (id, cx, cy) => {
    if (s.id !== null) return false;
    s.id = id; s.ox = cx; s.oy = cy; s.x = s.y = 0;
    s.base.style.left = cx + 'px'; s.base.style.top = cy + 'px'; s.base.hidden = false;
    s.knob.style.transform = 'translate(0,0)'; s.hint && s.hint.classList.add('busy'); return true;
  };
  const move = (id, cx, cy) => {
    if (id !== s.id) return;
    let dx = cx - s.ox, dy = cy - s.oy; const d = Math.hypot(dx, dy), max = 50;
    if (d > max) { dx *= max / d; dy *= max / d; }
    s.x = dx / max; s.y = dy / max; s.knob.style.transform = `translate(${dx}px,${dy}px)`;
  };
  const end = (id, cancelled) => { if (id !== s.id) return; if (cancelled) s.cancelled = true; s.id = null; s.x = s.y = 0; s.base.hidden = true; s.hint && s.hint.classList.remove('busy'); };
  if (HAS_TOUCH) {
    zoneEl.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; start(t.identifier, t.clientX, t.clientY); }, { passive: false });
    addEventListener('touchmove', e => { let mine = false; for (const t of e.changedTouches) { if (t.identifier === s.id) mine = true; move(t.identifier, t.clientX, t.clientY); } if (mine) e.preventDefault(); }, { passive: false });
    addEventListener('touchend', e => { for (const t of e.changedTouches) end(t.identifier, false); });
    addEventListener('touchcancel', e => { for (const t of e.changedTouches) end(t.identifier, true); });
  } else {
    zoneEl.addEventListener('pointerdown', e => { if (start(e.pointerId, e.clientX, e.clientY)) e.preventDefault(); });
    addEventListener('pointermove', e => move(e.pointerId, e.clientX, e.clientY));
    addEventListener('pointerup', e => end(e.pointerId, false)); addEventListener('pointercancel', e => end(e.pointerId, true));
  }
}
addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());
sticks.L.hint = document.getElementById('hintL'); sticks.R.hint = document.getElementById('hintR');
bindStick(document.getElementById('zoneL'), sticks.L);
bindStick(document.getElementById('zoneR'), sticks.R);
sticks.S.hint = document.getElementById('hintS'); bindStick(sticks.S.hint, sticks.S);
function readInput() {
  let mx = 0, mz = 0;
  if (keys.has('w') || keys.has('arrowup') || keys.has('z')) mz -= 1;
  if (keys.has('s') || keys.has('arrowdown')) mz += 1;
  if (keys.has('a') || keys.has('arrowleft') || keys.has('q')) mx -= 1;
  if (keys.has('d') || keys.has('arrowright')) mx += 1;
  if (sticks.L.id !== null) { mx = sticks.L.x; mz = sticks.L.y; }
  const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  input.mx = mx; input.mz = mz;
  input.turbo = false;
  // walking and blowing are separate: blow only while the right thumb (or left mouse / space) is held
  input.blow = spaceDown || mouseDown || sticks.R.id !== null;
  input.suck = keys.has('e') || keys.has('shift') || sticks.S.id !== null;
  input.hasAim = false; input.sling = false;
  const canSling = LV.suck && bagN() > 0;
  if (sticks.S.id !== null) {
    // with leaves in the bag, dragging from the suck button aims a shot: direction = drag, distance = how far you drag
    const l = Math.hypot(sticks.S.x, sticks.S.y);
    if (canSling && l > 0.4) { input.sling = true; input.slingX = sticks.S.x / l; input.slingZ = sticks.S.y / l; input.slingD = 3 + 7 * Math.min(1, (l - 0.4) / 0.6); }
    sticks.S.base.classList.toggle('blow', input.sling);
  }
  if (sticks.R.id !== null) {
    const l = Math.hypot(sticks.R.x, sticks.R.y);
    if (l > 0.25) { input.aimX = sticks.R.x / l; input.aimZ = sticks.R.y / l; input.hasAim = true; }
  } else if ((mouseDown || rightDown) && !isTouch) {
    ray.setFromCamera(mouseNDC, camera);
    if (ray.ray.intersectPlane(groundPlane, hit)) {
      const dx = hit.x - player.x, dz = hit.z - player.z, l = Math.hypot(dx, dz);
      if (l > 0.3) { input.aimX = dx / l; input.aimZ = dz / l; input.hasAim = true; }
      if (rightDown && canSling) { input.sling = true; input.slingX = input.aimX; input.slingZ = input.aimZ; input.slingD = THREE.MathUtils.clamp(l, 3, 10); }
    }
  }
  if (sticks.R.cancelled) { sticks.R.cancelled = false; input.cancel = true; }
  if (sticks.S.cancelled) { sticks.S.cancelled = false; input.cancelS = true; }
  if (window.__bot) window.__bot(input);   // test-only autopilot
}

// ---------- audio ----------
let audio = null;
function initAudio() {
  if (audio) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = last * 3.5 + w * 0.15; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 600; filt.Q.value = 0.4;
    const gain = ctx.createGain(); gain.gain.value = 0;
    const osc = ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 96;
    const og = ctx.createGain(); og.gain.value = 0; const olp = ctx.createBiquadFilter(); olp.type = 'lowpass'; olp.frequency.value = 400;
    // everything runs through one soft compressor, so many sounds at once never clip
    const out = ctx.createDynamicsCompressor(); out.threshold.value = -16; out.knee.value = 12; out.ratio.value = 4;
    const master = ctx.createGain(); master.gain.value = 0.95; out.connect(master).connect(ctx.destination);
    src.connect(filt).connect(gain).connect(out); osc.connect(olp).connect(og).connect(out);
    // a little engine wobble on the motor tone
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 7.5; lg.gain.value = 3.5; lfo.connect(lg).connect(osc.frequency); lfo.start();
    src.start(); osc.start();
    // background ambience, different per location
    const amb = ctx.createBufferSource(); amb.buffer = buf; amb.loop = true; amb.playbackRate.value = 0.6;
    const af = ctx.createBiquadFilter(), ag = ctx.createGain();
    const A = { city: ['lowpass', 260, 0.07], houses: ['lowpass', 520, 0.02], forest: ['bandpass', 700, 0.035], links: ['bandpass', 420, 0.05], roof: ['bandpass', 380, 0.06], harbour: ['lowpass', 340, 0.06] }[LOC.around];
    af.type = A[0]; af.frequency.value = A[1]; ag.gain.value = A[2];
    if (LOC.around === 'forest' || LOC.around === 'links') { const wl = ctx.createOscillator(), wg = ctx.createGain(); wl.frequency.value = 0.13; wg.gain.value = 0.025; wl.connect(wg).connect(ag.gain); wl.start(); }
    amb.connect(af).connect(ag).connect(out); amb.start();
    // leaf rustle: dry crackle that swells with how many leaves you set moving
    const cb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), cd = cb.getChannelData(0);
    for (let i = 0; i < cd.length; i++) { const r = Math.random(); cd[i] = (r < 0.012 ? (Math.random() * 2 - 1) * 1.6 : 0) + (Math.random() * 2 - 1) * 0.22; }
    const rs = ctx.createBufferSource(); rs.buffer = cb; rs.loop = true;
    const rh = ctx.createBiquadFilter(); rh.type = 'highpass'; rh.frequency.value = 1800; const rp = ctx.createBiquadFilter(); rp.type = 'peaking'; rp.frequency.value = 4200; rp.gain.value = 6;
    const rg = ctx.createGain(); rg.gain.value = 0; rs.connect(rh).connect(rp).connect(rg).connect(out); rs.start();
    // the cart is electric: a soft hum that rises a little with speed
    const eo = ctx.createOscillator(); eo.type = 'triangle'; eo.frequency.value = 180; const el = ctx.createBiquadFilter(); el.type = 'lowpass'; el.frequency.value = 900;
    const eg = ctx.createGain(); eg.gain.value = 0; eo.connect(el).connect(eg).connect(out); eo.start();
    audio = { ctx, gain, og, filt, osc, out, nextAmb: 0, rg, rs, eo, eg, wasOn: 0 };
  } catch (e) { audio = null; }
}
function setBlowSound(on, turbo, suck = 0) {   // suck: 0 = blowing, else 0.01..1 = sucking, by bag fill
  if (!audio) return; const t = audio.ctx.currentTime;
  const mode = suck ? 2 : on ? 1 : 0;
  if (mode && mode !== audio.wasOn) {   // a tiny tick in your hand when it starts
    buzz(8);
  }
  audio.wasOn = mode;
  if (suck) {   // sucking: a higher, thinner whine that climbs as the bag fills
    audio.gain.gain.setTargetAtTime(0.055, t, 0.12); audio.og.gain.setTargetAtTime(0, t, 0.1);
    audio.filt.frequency.setTargetAtTime(900 + suck * 350, t, 0.15);
    return;
  }
  audio.gain.gain.setTargetAtTime(on ? 0.075 : 0, t, 0.12);
  audio.og.gain.setTargetAtTime(0, t, 0.1);
  audio.filt.frequency.setTargetAtTime(on ? 650 : 400, t, 0.15);
}
function setRustle(k) {   // 0..1: how much leaf movement you are causing right now
  if (!audio) return; const t = audio.ctx.currentTime;
  audio.rg.gain.setTargetAtTime(0.035 * k, t, 0.2); audio.rs.playbackRate.setTargetAtTime(0.85 + 0.35 * k, t, 0.1);
}
function setEngine(on, v) {   // the electric cart: v = 0..1 of top speed
  if (!audio) return; const t = audio.ctx.currentTime;
  audio.eg.gain.setTargetAtTime(on ? 0.006 + 0.014 * v : 0, t, 0.2); audio.eo.frequency.setTargetAtTime(170 + 260 * v, t, 0.2);
}
function bark() {
  if (!audio) return;
  const ctx = audio.ctx, t = ctx.currentTime;
  for (let k = 0; k < 2; k++) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'square'; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.5;
    const t0 = t + k * 0.22;
    o.frequency.setValueAtTime(560, t0); o.frequency.exponentialRampToValueAtTime(300, t0 + 0.12);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
    o.connect(f).connect(g).connect(audio.out); o.start(t0); o.stop(t0 + 0.16);
  }
}

