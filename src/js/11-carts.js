// ---------- the leaf buggy: a little robot cart that does the work for you ----------
// a leaf buggy: yours (bought in the shop) and, in later places, Hank's own
function makeCart(bodyCol, hopCol) {
  const BUG = { active: false, lvl: 1, x: 0, z: 0, yaw: 0, v: 0, load: [], state: 'seek', tx: 0, tz: 0, retarget: 0, stuck: 0, dumpT: 0, dumped: false, detour: null, acc: 0 };
{
  const g = new THREE.Group(); g.visible = false; scene.add(g); BUG.g = g; const g0 = new THREE.Group(); g.add(g0); BUG.base = g0;
  const body = toon(bodyCol), dark = toon(0x2f2d2a), hopM = toon(hopCol), white = toon(0xffffff), hub = toon(0xc9c2b2);
  mesh(new THREE.BoxGeometry(0.95, 0.3, 1.5), body, 0, 0.4, 0, g0);
  mesh(new THREE.BoxGeometry(0.85, 0.26, 0.55), body, 0, 0.66, 0.42, g0);
  mesh(new THREE.BoxGeometry(0.92, 0.36, 0.74), hopM, 0, 0.72, -0.34, g0);
  const fill = mesh(new THREE.SphereGeometry(0.4, 12, 8), toon(0xe0702e), 0, 0.86, -0.34, g0, false); fill.scale.set(1, 0.01, 0.85); fill.visible = false; BUG.fill = BUG.fill0 = fill;
  mesh(new THREE.BoxGeometry(1.08, 0.13, 0.3), dark, 0, 0.14, 0.88, g0);
  const tube = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.55, 10), dark, 0, 0.42, 0.74, g0); tube.rotation.x = 0.8;
  for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.1, 12, 8), white, s * 0.24, 0.7, 0.68, g0); mesh(new THREE.SphereGeometry(0.05, 8, 6), dark, s * 0.24, 0.71, 0.76, g0, false); }
  mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 6), dark, 0.28, 0.96, 0.32, g0, false);
  BUG.bmat = new THREE.MeshBasicMaterial({ color: 0xff9a2a }); mesh(new THREE.SphereGeometry(0.08, 10, 8), BUG.bmat, 0.28, 1.16, 0.32, g0, false);
  BUG.wheels = [];
  for (const sx of [-0.53, 0.53]) for (const sz of [-0.48, 0.5]) {
    const w = new THREE.Group(); w.position.set(sx, 0.24, sz); g0.add(w);
    mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 16), dark, 0, 0, 0, w).rotation.z = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.19, 10), hub, 0, 0, 0, w, false).rotation.z = Math.PI / 2;
    BUG.wheels.push(w);
  }
  }
  return BUG;
}
const BUGGY = [null, { sp: 2.3, cap: 8, rate: 5 }, { sp: 2.6, cap: 10, rate: 6 }, { sp: 2.8, cap: 12, rate: 7, gold: 1 }];
const HBUGGY = [null, { sp: 2.3, cap: 8, rate: 5 }, { sp: 2.8, cap: 12, rate: 7 }, { sp: 3.3, cap: 16, rate: 9, gold: 1 }];   // Hank's own models
const _bg = { x: 0, z: 0 };
const BUG = makeCart(0xf5c842, 0x3d8a4a), HBUG = makeCart(0x3b5bd6, 0xe0483a);
// your buggy comes in three models, always yellow with a green hopper: 1 the little robot cart, 2 on tracks with a bigger hopper, 3 the tracked one a size bigger. Hank keeps his own.
{
  const dark = toon(0x2f2d2a), white = toon(0xffffff), hub = toon(0xc9c2b2), hopG = toon(0x3d8a4a), bodyY = toon(0xf5c842);
  const eyes = (p, y, z) => { for (const s2 of [-1, 1]) { mesh(new THREE.SphereGeometry(0.1, 12, 8), white, s2 * 0.24, y, z, p); mesh(new THREE.SphereGeometry(0.05, 8, 6), dark, s2 * 0.24, y + 0.01, z + 0.08, p, false); } };
  const beacon = (p, x, y, z) => { mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), dark, x, y - 0.17, z, p, false); mesh(new THREE.SphereGeometry(0.08, 10, 8), BUG.bmat, x, y, z, p, false); };
  const fillAt = (p, y, z, sx, sz) => { const f = mesh(new THREE.SphereGeometry(0.4, 12, 8), toon(0xe0702e), 0, y, z, p, false); f.scale.set(sx, 0.01, sz); f.visible = false; return f; };
  // 2: on tracks
  const v2 = new THREE.Group(); BUG.g.add(v2); v2.visible = false;
  mesh(new THREE.BoxGeometry(0.85, 0.3, 1.45), bodyY, 0, 0.5, 0, v2);
  mesh(new THREE.BoxGeometry(0.8, 0.26, 0.5), bodyY, 0, 0.76, 0.45, v2);
  mesh(new THREE.BoxGeometry(0.95, 0.5, 0.8), hopG, 0, 0.9, -0.33, v2);
  for (const sx of [-0.52, 0.52]) {
    const tr = mesh(new THREE.CapsuleGeometry(0.2, 1.1, 4, 12), dark, sx, 0.22, 0, v2); tr.rotation.x = Math.PI / 2; tr.scale.set(0.6, 1, 1);
    for (const sz of [-0.5, 0, 0.5]) mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 12), hub, sx + Math.sign(sx) * 0.12, 0.22, sz, v2, false).rotation.z = Math.PI / 2;
  }
  mesh(new THREE.BoxGeometry(1.0, 0.13, 0.3), dark, 0, 0.14, 0.88, v2);
  eyes(v2, 0.8, 0.72); beacon(v2, 0.3, 1.32, 0.3);
  const f2 = fillAt(v2, 1.15, -0.33, 1.05, 0.9);
  // 3: the tracked buggy a size bigger, with a taller hopper and a cream stripe
  const v3 = new THREE.Group(); BUG.g.add(v3); v3.visible = false;
  mesh(new THREE.BoxGeometry(0.95, 0.32, 1.6), bodyY, 0, 0.52, 0, v3);
  mesh(new THREE.BoxGeometry(0.88, 0.26, 0.52), bodyY, 0, 0.79, 0.5, v3);
  mesh(new THREE.BoxGeometry(1.05, 0.66, 0.9), hopG, 0, 1.0, -0.36, v3);
  for (const sx of [-0.58, 0.58]) {
    const tr = mesh(new THREE.CapsuleGeometry(0.22, 1.22, 4, 12), dark, sx, 0.24, 0, v3); tr.rotation.x = Math.PI / 2; tr.scale.set(0.6, 1, 1);
    for (const sz of [-0.56, 0, 0.56]) mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 12), hub, sx + Math.sign(sx) * 0.13, 0.24, sz, v3, false).rotation.z = Math.PI / 2;
  }
  mesh(new THREE.BoxGeometry(1.1, 0.14, 0.32), dark, 0, 0.15, 0.97, v3);
  { const cr = toon(0xf4efe4); mesh(new THREE.BoxGeometry(0.97, 0.07, 1.45), cr, 0, 0.56, 0.02, v3, false); mesh(new THREE.BoxGeometry(0.2, 0.02, 0.54), cr, 0, 0.93, 0.5, v3, false); mesh(new THREE.BoxGeometry(1.07, 0.07, 0.92), cr, 0, 1.2, -0.36, v3, false); }
  eyes(v3, 0.84, 0.78); beacon(v3, 0.3, 1.5, 0.3);
  const f3 = fillAt(v3, 1.34, -0.36, 1.15, 0.95);
  BUG.vars = [BUG.base, BUG.base, v2, v3]; BUG.fills = [BUG.fill0, BUG.fill0, f2, f3];
}
function dressBuggy(B) {
  if (!B.vars || B.dressed === B.lvl) return; B.dressed = B.lvl; const l = Math.max(1, B.lvl || 1);
  for (const v of new Set(B.vars)) v.visible = false; B.vars[l].visible = true;
  for (const f of B.fills) f.visible = false; B.fill = B.fills[l];
}
DRESS.push(() => { BUG.lvl = Math.max(1, UP().buggy || 1); dressBuggy(BUG); });
BUG.mine = i => { CREDIT[i] = 1; }; HBUG.mine = i => { RCRED[i] = 1; };   // the buggies' leaves count, but only blown leaves build a combo
function pickBuggyTarget(BUG) {
  const PILE = BUG === HBUG ? RIVAL : window.__pile, OT = BUG === HBUG ? window.__pile : RV.active ? RIVAL : null;
  let best = -1e9, bx = BUG.x, bz = BUG.z;
  for (let gz = 1; gz < GZ - 1; gz++) for (let gx = 1; gx < GX - 1; gx++) {
    const c = blur[gz * GX + gx]; if (c < 0.6) continue;
    const x = gx - GX / 2 + 0.5, z = gz - GZ / 2 + 0.5;
    if (Math.hypot(x - PILE.x, z - PILE.z) < PILE.r + 1.4) continue;
    if (OT && Math.hypot(x - OT.x, z - OT.z) < OT.r + 0.8) continue;
    if (!insidePark(x, z, 1.4)) continue;
    const dp = Math.hypot(x - PILE.x, z - PILE.z), rescue = dp < PILE.r + 5 ? 6 : 0, edgeR = LOC.edge && !insidePark(x, z, 3.2) ? 4 : 0;
    const sc = Math.min(c, 12) + rescue + edgeR - Math.hypot(x - BUG.x, z - BUG.z) * 0.18 - dp * 0.08 + Math.random() * 0.8;
    if (sc > best) { best = sc; bx = x; bz = z; }
  }
  if (best === -1e9) { const a = Math.random() * 6.28; bx = PILE.x + Math.cos(a) * 6; bz = PILE.z + Math.sin(a) * 6; }
  BUG.tx = bx; BUG.tz = bz;
}
function updateBuggy(dt, BUG) {
  BUG.g.visible = BUG.active; if (!BUG.active) return;
  const S = (BUG === HBUG ? HBUGGY : BUGGY)[Math.min(3, BUG.lvl)], PILE = BUG === HBUG ? RIVAL : window.__pile, OT = BUG === HBUG ? window.__pile : RV.active ? RIVAL : null;
  let tx = BUG.tx, tz = BUG.tz, want = 0;
  if (G.playing) {
    if (BUG.state === 'seek') {
      if (G.t > BUG.retarget) { pickBuggyTarget(BUG); BUG.retarget = G.t + 1.5; }
      tx = BUG.tx; tz = BUG.tz; want = S.sp;
      if (BUG.load.length >= S.cap || (BUG.load.length > 0 && G.timeLeft < 6)) BUG.state = 'home';
    }
    if (BUG.state === 'home') {
      const dx = BUG.x - PILE.x, dz = BUG.z - PILE.z, d = Math.hypot(dx, dz) || 1;
      tx = PILE.x + dx / d * (PILE.r + 1); tz = PILE.z + dz / d * (PILE.r + 1); want = S.sp;
      if (d < PILE.r + 1.5 || (BUG.stuck > 1.2 && d < PILE.r + 3.5)) { BUG.state = 'dump'; BUG.dumpT = 0; BUG.dumped = false; }
    }
    if (BUG.state === 'dump') {
      BUG.dumpT += dt;
      BUG.yaw += wrapAng(Math.atan2(BUG.x - PILE.x, BUG.z - PILE.z) - BUG.yaw) * damp(6, dt);   // back up to the tarp
      if (BUG.dumpT > 0.45) {
        if (!BUG.dumped) { BUG.dumped = true; if (Math.hypot(player.x - BUG.x, player.z - BUG.z) < 16) whoosh(); }
        for (let k = Math.min(BUG.load.length, Math.ceil(45 * dt)); k > 0; k--) {
          const i = BUG.load.pop(), i3 = i * 3, a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * PILE.r * 0.6;
          P[i3] = PILE.x + Math.cos(a) * r; P[i3 + 1] = 1.1 + Math.random() * 0.7; P[i3 + 2] = PILE.z + Math.sin(a) * r;
          V[i3] = Math.random() - 0.5; V[i3 + 1] = 0.6; V[i3 + 2] = Math.random() - 0.5;
          ST[i] = 1; SETTLED[i] = 0; BUG.mine(i);
        }
        if (!BUG.load.length && BUG.dumpT > 0.9) { BUG.state = 'seek'; BUG.retarget = 0; }
      }
    }
  }
  if (BUG.detour && G.t < BUG.detour.until) { tx = BUG.detour.x; tz = BUG.detour.z; } else BUG.detour = null;
  // drive: steer towards the target, slow down in tight turns
  const dx = tx - BUG.x, dz = tz - BUG.z, d = Math.hypot(dx, dz);
  let target = 0;
  if (want > 0 && d > 0.35 && BUG.state !== 'dump') {
    const dy = wrapAng(Math.atan2(dx, dz) - BUG.yaw); BUG.yaw += dy * damp(3.2, dt);
    target = want * Math.max(0.25, Math.cos(dy)) * Math.min(1, d / 1.2);
  }
  BUG.v += (target - BUG.v) * damp(4, dt);
  const ox = BUG.x, oz = BUG.z, fx = Math.sin(BUG.yaw), fz = Math.cos(BUG.yaw);
  let nx = BUG.x + fx * BUG.v * dt, nz = BUG.z + fz * BUG.v * dt;
  const px = nx - player.x, pz = nz - player.z, pd = Math.hypot(px, pz);
  if (pd < 1.2 && pd > 1e-3) { nx = player.x + px / pd * 1.2; nz = player.z + pz / pd * 1.2; }
  pushCart(nx, nz, fx, fz, 0.8, 0.7, _bg); BUG.x = _bg.x; BUG.z = _bg.z;
  const moved = Math.hypot(BUG.x - ox, BUG.z - oz) / Math.max(dt, 1e-3);
  if (target > 0.6 && moved < target * 0.3) BUG.stuck += dt; else BUG.stuck = Math.max(0, BUG.stuck - dt);
  if (BUG.stuck > 1.4 && !BUG.detour && BUG.state !== 'dump') {   // wedged against something: back off sideways, then try again
    const s = Math.random() < 0.5 ? -1 : 1; BUG.detour = { x: BUG.x - fx * 2 + fz * 3 * s, z: BUG.z - fz * 2 - fx * 3 * s, until: G.t + 1.3 };
    if (BUG.state === 'seek') BUG.retarget = G.t + 1.3; BUG.stuck = 0;
  }
  // the intake swallows leaves lying in front of the cart
  if (G.playing && BUG.state === 'seek' && BUG.load.length < S.cap) {
    BUG.acc = Math.min(3, BUG.acc + S.rate * dt);
    const mx = BUG.x + fx * 0.85, mz = BUG.z + fz * 0.85, PR2 = (PILE.r + 0.3) ** 2;
    let got = 0;
    for (let i = 0; i < N && BUG.acc >= 1 && BUG.load.length < S.cap; i++) {
      if ((ST[i] !== 2 && ST[i] !== 1) || (WT[i] > 1 && !S.gold)) continue; const i3 = i * 3; if (P[i3 + 1] > 0.9) continue;   // golden leaves are for you (until the top model)
      const ddx = P[i3] - mx, ddz = P[i3 + 2] - mz; if (ddx * ddx + ddz * ddz > 1.1) continue;
      if ((P[i3] - PILE.x) ** 2 + (P[i3 + 2] - PILE.z) ** 2 < PR2) continue;
      if (OT && (P[i3] - OT.x) ** 2 + (P[i3 + 2] - OT.z) ** 2 < OT.r * OT.r) continue;
      ST[i] = 3; SETTLED[i] = 0; leaves.setMatrixAt(i, ZERO); BUG.load.push(i); BUG.acc--; got++;
    }
    if (got) leaves.instanceMatrix.needsUpdate = true;
  }
  // look and feel
  const k = BUG.load.length / S.cap;
  BUG.fill.visible = k > 0; BUG.fill.scale.y = Math.max(0.01, k * 0.7);
  for (const w of BUG.wheels) w.rotation.x += BUG.v * dt / 0.24;
  BUG.bmat.color.setHSL(0.08, 1, G.playing ? 0.45 + 0.25 * Math.max(0, Math.sin(G.t * 9)) : 0.4);
  const tip = BUG.state === 'dump' ? Math.min(1, BUG.dumpT * 3) * 0.12 : 0;
  BUG.g.position.set(BUG.x, GROUND_Y + Math.abs(Math.sin(G.t * 14)) * 0.02 * Math.min(1, Math.abs(BUG.v)), BUG.z); BUG.g.rotation.set(-tip, BUG.yaw, 0, 'YXZ');
}
// ---------- the ride-on vacuum: a cart you drive yourself ----------
const RIDE = { owned: false, on: false, x: 0, z: 0, yaw: 0, v: 0, load: [], acc: 0, snd: 0, hinted: false, near: false };
{
  const g = new THREE.Group(); g.visible = false; scene.add(g); RIDE.g = g;
  const dark = toon(0x2f2d2a), cream = toon(0xf4efe4), hub = toon(0xc9c2b2), seat = toon(0x5a3a32), orange = toon(0xe0702e);
  // shared by every model: seat, steering wheel, wheels
  mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), seat, 0, 0.64, -0.12, g);
  mesh(new THREE.BoxGeometry(0.5, 0.45, 0.1), seat, 0, 0.85, -0.38, g);
  const col = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6), dark, 0, 0.88, 0.3, g, false); col.rotation.x = -0.5;
  const wheel = mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 16), dark, 0, 1.04, 0.22, g); wheel.rotation.x = -1.0; RIDE.wheel = wheel;
  RIDE.wheels = [];
  for (const sx of [-0.62, 0.62]) for (const [sz, r] of [[-0.62, 0.3], [0.68, 0.24]]) {
    const w = new THREE.Group(); w.position.set(sx, r, sz); g.add(w);
    mesh(new THREE.CylinderGeometry(r, r, 0.2, 16), dark, 0, 0, 0, w).rotation.z = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(r * 0.42, r * 0.42, 0.21, 10), hub, 0, 0, 0, w, false).rotation.z = Math.PI / 2;
    w.userData.r = r; RIDE.wheels.push(w);
  }
  const lights = (p, y, z) => { for (const s2 of [-1, 1]) mesh(new THREE.SphereGeometry(0.09, 10, 8), cream, s2 * 0.36, y, z, p); };
  const fillAt = (p, y, z, sx, sz) => { const f = mesh(new THREE.SphereGeometry(0.48, 12, 8), orange, 0, y, z, p, false); f.scale.set(sx, 0.01, sz); f.visible = false; return f; };
  // the cart comes in four models, one per tank step, always red with a green tank: 0 the garden tractor, 1 a ride-on mower with a big catcher bag, 2 a little sweeper with a roof and brushes, 3 the big sweeper with a cream stripe
  const V = [0, 1, 2, 3].map(() => { const v = new THREE.Group(); v.visible = false; g.add(v); return v; }), F = [];
  { const v = V[0], red = toon(0xd64532), green = toon(0x3d8a4a);
    mesh(new THREE.BoxGeometry(1.15, 0.32, 2.0), red, 0, 0.42, 0, v); mesh(new THREE.BoxGeometry(1.05, 0.3, 0.6), red, 0, 0.7, 0.62, v);
    mesh(new THREE.BoxGeometry(1.1, 0.6, 0.55), green, 0, 0.9, -0.72, v);
    mesh(new THREE.BoxGeometry(1.3, 0.14, 0.34), dark, 0, 0.14, 1.08, v);
    for (const sx of [-0.42, 0.42]) { const t = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 10), dark, sx, 0.42, 0.95, v); t.rotation.x = 0.7; }
    lights(v, 0.72, 0.93); F.push(fillAt(v, 1.2, -0.72, 1.05, 0.55)); }
  { const v = V[1], red = toon(0xd64532), bag = toon(0x3d8a4a), trim = toon(0xf4efe4);
    mesh(new THREE.BoxGeometry(1.1, 0.3, 1.9), red, 0, 0.42, 0.02, v); mesh(new THREE.BoxGeometry(1.0, 0.28, 0.66), red, 0, 0.7, 0.6, v);
    mesh(new THREE.BoxGeometry(1.02, 0.05, 0.68), trim, 0, 0.85, 0.6, v, false);
    mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 24), dark, 0, 0.16, 0.25, v);   // mower deck
    const bg = mesh(new THREE.BoxGeometry(1.15, 0.72, 0.78), bag, 0, 0.98, -0.8, v); bg.scale.set(1, 1, 1);
    mesh(new THREE.BoxGeometry(1.19, 0.06, 0.82), dark, 0, 1.35, -0.8, v, false);
    lights(v, 0.72, 0.94); F.push(fillAt(v, 1.33, -0.8, 1.1, 0.75)); }
  { const v = V[2], red = toon(0xd64532), tankG = toon(0x3d8a4a), br = toon(0x5a3a32);
    mesh(new THREE.BoxGeometry(1.15, 0.34, 2.0), red, 0, 0.43, 0, v); mesh(new THREE.BoxGeometry(1.05, 0.3, 0.55), red, 0, 0.72, 0.66, v);
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.42, 0.42]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), dark, sx, 1.08, sz, v, false);
    mesh(new THREE.BoxGeometry(1.12, 0.07, 1.0), red, 0, 1.58, 0, v);
    const bc = new THREE.MeshBasicMaterial({ color: 0xff9a2a }); RIDE.bmat = bc; mesh(new THREE.SphereGeometry(0.08, 10, 8), bc, 0, 1.68, 0, v, false);
    mesh(new THREE.BoxGeometry(1.1, 0.7, 0.55), tankG, 0, 0.95, -0.74, v); mesh(new THREE.BoxGeometry(1.12, 0.09, 0.57), br, 0, 1.02, -0.74, v, false);
    for (const sx of [-0.42, 0.42]) { mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 18), br, sx, 0.08, 1.0, v); mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8), dark, sx, 0.2, 0.95, v, false); }
    lights(v, 0.74, 0.95); F.push(fillAt(v, 1.3, -0.74, 1.05, 0.55)); }
  { const v = V[3], red = toon(0xd64532), tankG = toon(0x3d8a4a), br = toon(0x5a3a32);
    mesh(new THREE.BoxGeometry(1.2, 0.36, 2.2), red, 0, 0.44, 0, v); mesh(new THREE.BoxGeometry(1.1, 0.3, 0.55), red, 0, 0.74, 0.74, v);
    for (const sx of [-0.53, 0.53]) for (const sz of [-0.5, 0.48]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), dark, sx, 1.12, sz, v, false);
    mesh(new THREE.BoxGeometry(1.18, 0.08, 1.15), red, 0, 1.64, 0, v);
    mesh(new THREE.SphereGeometry(0.08, 10, 8), RIDE.bmat, 0, 1.74, 0, v, false);
    { const cr = toon(0xf4efe4); mesh(new THREE.BoxGeometry(1.22, 0.07, 2.0), cr, 0, 0.5, 0.05, v, false); mesh(new THREE.BoxGeometry(0.24, 0.02, 0.57), cr, 0, 0.9, 0.74, v, false); mesh(new THREE.BoxGeometry(1.21, 0.05, 1.17), cr, 0, 1.585, 0, v, false); }
    mesh(new THREE.BoxGeometry(1.16, 0.85, 0.65), tankG, 0, 1.02, -0.82, v); mesh(new THREE.BoxGeometry(1.18, 0.09, 0.67), br, 0, 1.1, -0.82, v, false);
    for (const sx of [-0.45, 0.45]) for (const sz of [1.02, 1.22]) { mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 18), br, sx, 0.08, sz, v); mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8), dark, sx, 0.2, sz - 0.04, v, false); }
    lights(v, 0.76, 1.03); F.push(fillAt(v, 1.46, -0.82, 1.1, 0.65)); }
  const dressRide = () => { const l = Math.min(3, (progress.autumn.up || {}).ride || 0); V.forEach((v, i) => { v.visible = i === l; }); for (const f of F) f.visible = false; RIDE.fill = F[l]; };
  DRESS.push(dressRide); dressRide();
}
function toggleRide(force) {
  if (!RIDE.owned || (!G.playing && !force)) return;
  if (RIDE.on) {   // climb out next to the cart
    RIDE.on = false; RIDE.x = player.x; RIDE.z = player.z; RIDE.yaw = player.yaw;
    const sx = Math.cos(player.yaw), sz = -Math.sin(player.yaw);
    pushOut(player.x + sx * 1.3, player.z + sz * 1.3, 0.26, _tmp); player.x = _tmp.x; player.z = _tmp.z; player.vx = player.vz = 0;
    if (!force) thunk();
  } else if (Math.hypot(player.x - RIDE.x, player.z - RIDE.z) < 2.6) {
    RIDE.on = true; RIDE.v = 0; player.x = RIDE.x; player.z = RIDE.z; player.yaw = player.aim = RIDE.yaw; player.vx = player.vz = 0;
    player.shooting = false; player.suck = false; player.blowing = false; player.turbo = false;
    initAudio(); jingle([0, 4, 7], 0.06, 0.06); buzz(30);
  }
}
$('rideBtn').addEventListener('click', e => { e.stopPropagation(); toggleRide(); });
$('rideBtn').addEventListener('pointerdown', e => e.stopPropagation());
function driveRide(dt) {
  const im = Math.min(1, Math.hypot(input.mx, input.mz)), moving = im > 0.15;
  if (moving) {
    const dy = wrapAng(Math.atan2(input.mx, input.mz) - player.yaw);
    player.yaw += dy * damp(5.5, dt);
    RIDE.v += (RIDE_SPEED * SPEED_K * im * Math.max(0.15, Math.cos(dy)) - RIDE.v) * damp(3, dt);
    player.turn += ((dy * 3) - player.turn) * damp(6, dt);
  } else { RIDE.v *= Math.exp(-dt * 4); player.turn *= Math.exp(-dt * 6); }
  player.aim = player.yaw; player.fx = Math.sin(player.yaw); player.fz = Math.cos(player.yaw);
  player.vx = player.fx * RIDE.v; player.vz = player.fz * RIDE.v;
  pushCart(player.x + player.vx * dt, player.z + player.vz * dt, player.fx, player.fz, 1.0, 0.95, _tmp);
  let nx = _tmp.x, nz = _tmp.z;
  for (const dog of dogs) {   // dogs get nudged aside
    if (!dog.active) continue;
    const ddx = dog.x - nx, ddz = dog.z - nz, dd = Math.hypot(ddx, ddz);
    if (dd < 1.1 && dd > 1e-3) { dog.x = nx + ddx / dd * 1.1; dog.z = nz + ddz / dd * 1.1; }
  }
  const moved = Math.hypot(nx - player.x, nz - player.z) / Math.max(dt, 1e-3);
  if (RIDE.v > 1 && moved < RIDE.v * 0.3) RIDE.v *= Math.exp(-dt * 6);   // bumping into something stops the cart
  player.x = nx; player.z = nz; RIDE.x = nx; RIDE.z = nz; RIDE.yaw = player.yaw;
  player.suck = false; player.blowing = false; player.turbo = false; player.aiming = false; player.coast = 0;
  player.blowAmt += (0 - player.blowAmt) * damp(10, dt);
}
function updateRide(dt) {
  if (!RIDE.owned) { RIDE.g.visible = false; $('rideBtn').hidden = true; return; }
  RIDE.g.visible = true;
  const near = G.playing && !RIDE.on && Math.hypot(player.x - RIDE.x, player.z - RIDE.z) < 2.6;
  const btn = $('rideBtn'), show = G.playing && (RIDE.on || near);
  if (btn.hidden === show) btn.hidden = !show;
  if (show) { const html = RIDE.on ? 'Get out' + (isTouch ? '' : '<kbd>F</kbd>') : 'Hop in' + (isTouch ? '' : '<kbd>F</kbd>'); if (btn.innerHTML !== html) { btn.innerHTML = html; btn.classList.toggle('out', RIDE.on); } }
  if (near && !RIDE.hinted) { RIDE.hinted = true; showBanner(isTouch ? 'Your vacuum cart! Tap "Hop in" to drive it' : 'Your vacuum cart! Press F to hop in', null, 2.6); }
  if (isTouch && RIDE.shownOn !== RIDE.on) {   // while driving, the left thumb steers and blowing is off
    RIDE.shownOn = RIDE.on; const c = document.querySelector('#hintL .cap'); if (c) c.textContent = RIDE.on ? 'Drive' : 'Walk';
    for (const id of ['hintR', 'hintS']) $(id).style.opacity = RIDE.on ? '0.3' : '';
  }
  const fx = Math.sin(RIDE.yaw), fz = Math.cos(RIDE.yaw);
  if (G.playing && RIDE.on) {
    // the intake swallows what it drives over
    if (RIDE.load.length < RIDE_CAP) {
      RIDE.acc = Math.min(4, RIDE.acc + RIDE_RATE * dt);
      const mx = RIDE.x + fx * 1.15, mz = RIDE.z + fz * 1.15, PR2 = (PILE.r + 0.2) ** 2; let got = 0;
      for (let i = 0; i < N && RIDE.acc >= 1 && RIDE.load.length < RIDE_CAP; i++) {
        if (ST[i] !== 2 && ST[i] !== 1) continue; const i3 = i * 3; if (P[i3 + 1] > 1.1) continue;
        const ddx = P[i3] - mx, ddz = P[i3 + 2] - mz; if (ddx * ddx + ddz * ddz > 1.7) continue;
        if (ST[i] === 2 && tuckedAt(P[i3], P[i3 + 2])) continue;   // too big for corners and beds
        if ((P[i3] - PILE.x) ** 2 + (P[i3 + 2] - PILE.z) ** 2 < PR2) continue;
        if (RV.active && Math.hypot(P[i3] - RIVAL.x, P[i3 + 2] - RIVAL.z) < RIVAL.r + 0.3) continue;   // taking from Hank's tarp is a job for the suck bag
        ST[i] = 3; SETTLED[i] = 0; leaves.setMatrixAt(i, ZERO); RIDE.load.push(i); RIDE.acc--; got++;
      }
      RIDE.rustle = got * 6 + (RIDE.rustle || 0) * Math.exp(-dt * 8); RIDE.pop = Math.min(0.6, (RIDE.pop || 0) + got * 0.07);
      if (got) { leaves.instanceMatrix.needsUpdate = true; RIDE.snd -= dt; if (RIDE.snd <= 0) { slurp(RIDE.load.length / RIDE_CAP); RIDE.snd = 0.12; } buzz(5); }
      else if (RIDE.load.length >= RIDE_CAP && !RIDE.fullHint) { RIDE.fullHint = true; showBanner('Tank full! Tip it on your tarp', null, 2.4); thunk(); }
    }
    if (RIDE.load.length < RIDE_CAP) RIDE.fullHint = false;
    // empty it onto the tarp
    const onTarp = Math.hypot(RIDE.x - PILE.x, RIDE.z - PILE.z) < PILE.r + 1.3;
    if (RIDE.load.length && onTarp) {
      if (!RIDE.dumping) { RIDE.dumping = true; whoosh(); buzz(40);  }
      for (let k = Math.min(RIDE.load.length, Math.ceil(70 * dt)); k > 0; k--) {
        const i = RIDE.load.pop(), i3 = i * 3;
        const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * PILE.r * 0.65;
        P[i3] = PILE.x + Math.cos(a) * r; P[i3 + 1] = 1.1 + Math.random() * 0.8; P[i3 + 2] = PILE.z + Math.sin(a) * r;
        V[i3] = Math.random() - 0.5; V[i3 + 1] = 0.6; V[i3 + 2] = Math.random() - 0.5;
        ST[i] = 1; SETTLED[i] = 0; CREDIT[i] = 1; SRC[i] = 3;   // counts, but only blown leaves build the combo
      }
    } else RIDE.dumping = false;
  }
  // look and feel
  const k = RIDE.load.length / RIDE_CAP;
  RIDE.fill.visible = k > 0; RIDE.fill.scale.y = Math.max(0.01, k * 0.6);
  const cf = $('cartFill'); if (cf) cf.style.width = Math.round(k * 100) + '%';
  const v = RIDE.on ? RIDE.v : 0;
  for (const w of RIDE.wheels) w.rotation.x += v * dt / w.userData.r;
  if (RIDE.bmat) RIDE.bmat.color.setHSL(0.08, 1, RIDE.on ? 0.45 + 0.25 * Math.max(0, Math.sin(G.t * 9)) : 0.4);
  RIDE.wheel.rotation.z = THREE.MathUtils.clamp(-player.turn * 0.15, -0.6, 0.6) * (RIDE.on ? 1 : 0);
  const bob = RIDE.on ? Math.abs(Math.sin(G.t * 16)) * 0.025 * Math.min(1, Math.abs(v) / 2) : 0;
  setEngine(G.playing && RIDE.on, Math.min(1, Math.abs(v) / Math.max(1, RIDE_SPEED)));
  const acc = (v - (RIDE.lastV || 0)) / Math.max(dt, 1e-3); RIDE.lastV = v; RIDE.pitch = (RIDE.pitch || 0) + (THREE.MathUtils.clamp(-acc * 0.012, -0.07, 0.07) - (RIDE.pitch || 0)) * damp(6, dt);   // nose up when you pull away, down when you brake
  RIDE.pop = (RIDE.pop || 0) * Math.exp(-dt * 9); if (!RIDE.on) RIDE.rustle = 0;
  const pp = RIDE.pop;   // a slurp squishes it a little
  RIDE.g.scale.set(1 - pp * 0.03, 1 + pp * 0.07, 1 - pp * 0.03);
  RIDE.g.position.set(RIDE.x, GROUND_Y + bob, RIDE.z); RIDE.g.rotation.set(RIDE.on ? RIDE.pitch : 0, RIDE.yaw, RIDE.on ? THREE.MathUtils.clamp(player.turn * 0.02, -0.06, 0.06) : 0, 'YXZ');
}
