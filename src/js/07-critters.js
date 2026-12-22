// ---------- rommel: cans, bottles and crisp bags that must NOT end up on the tarp ----------
const trash = [], bagTrash = [], TRASH_MAX = 10;
{
  const red = toon(0xd6402f), silver = toon(0xc9c9c2), green = toon(0x2e8a4a), yellow = toon(0xf2c230), blue = toon(0x3b6fd6);
  for (let k = 0; k < TRASH_MAX; k++) {
    const g = new THREE.Group(); scene.add(g); g.visible = false; const type = k % 3;
    if (type === 0) { const b = new THREE.Group(); g.add(b); b.rotation.z = Math.PI / 2; mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.26, 14), k % 2 ? red : blue, 0, 0, 0, b); mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 14), silver, 0, 0.135, 0, b); }
    else if (type === 1) { const b = new THREE.Group(); g.add(b); b.rotation.z = Math.PI / 2; mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 14), green, 0, 0, 0, b); mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.12, 12), green, 0, 0.2, 0, b); }
    else mesh(new THREE.BoxGeometry(0.34, 0.06, 0.24), yellow, 0, 0, 0, g);
    g.scale.setScalar(1.3);
    trash.push({ g, x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, st: 'off', roll: 0 });
  }
}
const bagN = () => bag.length + bagTrash.length;
function placeTrash() {
  bagTrash.length = 0;
  trash.forEach((t, k) => {
    t.vx = t.vz = t.vy = t.y = 0;
    if (k >= (LV.trash || 0)) { t.st = 'off'; t.g.visible = false; return; }
    let x = 0, z = 0;
    for (let n = 0; n < 60; n++) { x = (Math.random() * 2 - 1) * PA; z = (Math.random() * 2 - 1) * PB; if (insidePark(x, z, 2.6) && Math.hypot(x - PILE.x, z - PILE.z) > 5 && Math.hypot(x - BIN.x, z - BIN.z) > 4 && Math.hypot(x - RIVAL.x, z - RIVAL.z) > 4 && Math.hypot(x, z) > 2.6) break; }
    t.x = x; t.z = z; t.st = 'ground'; t.g.visible = true; t.g.rotation.y = Math.random() * 6;
  });
}
const _tt = { x: 0, z: 0 };
function updateTrash(dt, blowing, nx, ny, nz, fx, fz, bR, bCos, bF, sucking) {
  for (const t of trash) {
    if (t.st !== 'ground' && t.st !== 'air') continue;
    if (blowing) {
      const dx = t.x - nx, dz = t.z - nz, d = Math.hypot(dx, dz);
      if (d < bR && d > 0.01 && (dx * fx + dz * fz) / d > bCos) { const f = bF * 0.42 * (1 - d / bR); t.vx += fx * f * dt; t.vz += fz * f * dt; if (f > 4 && t.st === 'ground') { t.st = 'air'; t.vy = 0.8; } }
    }
    if (RV.active && RV.blowing && G.playing) {
      const rnx = RV.x + RV.fx * 0.6, rnz = RV.z + RV.fz * 0.6, dx = t.x - rnx, dz = t.z - rnz, d = Math.hypot(dx, dz);
      if (d < 6 && d > 0.01 && (dx * RV.fx + dz * RV.fz) / d > 0.85) { const f = 40 * 0.42 * (1 - d / 6); t.vx += RV.fx * f * dt; t.vz += RV.fz * f * dt; }
    }
    if (sucking) {
      const dx = nx - t.x, dz = nz - t.z, d = Math.hypot(dx, dz) + 1e-3;
      if (d < 0.8) { t.st = 'bag'; t.g.visible = false; bagTrash.push(t); slurp(0.2); popText('litter in your bag', player.x, player.z, ''); continue; }
      if (d < SUCK_R && (d < 1.1 || -(dx * fx + dz * fz) / d > SUCK_COS)) { const q = 1 - d / SUCK_R, sp = 2 + 9 * q * q, k = Math.min(1, dt * (3 + 8 * q)); t.vx += (dx / d * sp - t.vx) * k; t.vz += (dz / d * sp - t.vz) * k; }
    }
    if (t.st === 'air') { t.vy -= 9 * dt; t.y += t.vy * dt; if (t.y <= 0) { t.y = 0; t.vy = 0; t.st = 'ground'; } }
    else { const k = Math.exp(-dt * 3); t.vx *= k; t.vz *= k; }
    pushOut(t.x + t.vx * dt, t.z + t.vz * dt, 0.15, _tt);
    if (parkClamp(_tt.x, _tt.z, 1.95, _tt)) { t.vx *= -0.3; t.vz *= -0.3; }
    t.x = _tt.x; t.z = _tt.z;
    const v = Math.hypot(t.vx, t.vz); t.roll += v * dt * 5;
    t.g.position.set(t.x, GROUND_Y + 0.12 + t.y, t.z); t.g.rotation.x = t.roll;
  }
}
function launchTrash(sx, sz, reach, nx, ny, nz) {
  for (const t of bagTrash) {
    const sp = 3 + 7 * reach + Math.random(), j = (Math.random() - 0.5) * 1.2;
    t.x = nx + sx * 0.3; t.z = nz + sz * 0.3; t.y = Math.max(0.1, ny - GROUND_Y);
    t.vx = sx * sp - sz * j; t.vz = sz * sp + sx * j; t.vy = 3 * reach + 0.5; t.st = 'air'; t.g.visible = true;
  }
  bagTrash.length = 0;
}
function binTrash() {
  if (!bagTrash.length) return;
  const n = bagTrash.length;
  for (const t of bagTrash) { t.st = 'bin'; t.g.visible = false; }
  bagTrash.length = 0; G.trashBinned += n; G.bonus += 5 * n;
  popText(`+${5 * n}`, BIN.x, BIN.z, 'bonus'); plink(5 * n);
}
const trashOnTarp = () => { let n = 0; for (const t of trash) if ((t.st === 'ground' || (t.st === 'air' && t.y < 0.6)) && Math.hypot(t.x - PILE.x, t.z - PILE.z) < PILE.r) n++; return n; };

// ---------- kids: they run to your pile and jump right in ----------
const kids = [];
for (let k = 0; k < 4; k++) {
  const g = new THREE.Group(); g.scale.setScalar(0.72); scene.add(g); g.visible = false;
  const KC = [[0xf2c230, 0x2f7a44, 0x8d5a3b, 0xe0483a, 0x1d1d1d], [0xe0483a, 0x3b5bd6, 0xf0c29b, 0xf2c230, 0x6b3b1f], [0x3fa7d6, 0x5a3a82, 0xf0c29b, 0xf4efe4, 0xd8a24a], [0x7ac74f, 0x2a2a2a, 0xc98a5a, 0x3b5bd6, 0x3a2414]][k];
  if (LOC.night) KC[0] = [0x8a4fc4, 0xe0702e, 0x2a2a2a, 0x3fa04a][k];
  const coat = toon(KC[0]), pants = toon(KC[1]), skin = toon(KC[2]), boot = toon(KC[3]), hair = toon(KC[4]);
  const hips = new THREE.Group(); hips.position.y = 0.5; g.add(hips);
  const legs = [], arms = [];
  for (const sd of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(sd * 0.11, 0, 0); hips.add(hip); limb(0.22, 0.09, pants, hip);
    mesh(new THREE.SphereGeometry(0.1, 10, 8), boot, 0, -0.4, 0.04, hip).scale.set(0.9, 0.7, 1.3); legs.push(hip);
  }
  mesh(new THREE.CapsuleGeometry(0.24, 0.18, 6, 12), coat, 0, 0.3, 0, hips);
  mesh(new THREE.SphereGeometry(0.26, 16, 12), skin, 0, 0.8, 0, hips);
  mesh(new THREE.SphereGeometry(0.275, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, 0, 0.83, -0.02, hips);
  for (const sd of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.035, 8, 6), toon(0x1d1d1d), sd * 0.09, 0.82, 0.235, hips, false);
    mesh(new THREE.SphereGeometry(0.09, 10, 8), hair, sd * 0.25, 0.85, -0.05, hips);   // pigtails / bunches
  }
  const smile = mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 14, Math.PI), toon(0x1d1d1d), 0, 0.73, 0.22, hips, false); smile.rotation.z = Math.PI;
  if (LOC.night) {   // trick or treat: witch hats
    const hat = toon(0x231a2e); mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 18), hat, 0, 1.02, 0, hips); mesh(new THREE.ConeGeometry(0.22, 0.6, 12), hat, 0, 1.32, -0.03, hips).rotation.x = -0.15;
  }
  if (LOC.snow) { mesh(new THREE.SphereGeometry(0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(KC[3]), 0, 0.95, 0, hips); mesh(new THREE.SphereGeometry(0.08, 8, 6), toon(0xffffff), 0, 1.16, 0, hips); }
  for (const sd of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(sd * 0.28, 0.45, 0); hips.add(sh); limb(0.16, 0.07, coat, sh);
    mesh(new THREE.SphereGeometry(0.07, 8, 6), skin, 0, -0.27, 0, sh); arms.push(sh);
  }
  kids.push({ g, legs, arms, x: 0, z: 0, vx: 0, vz: 0, yaw: 0, jy: 0, state: 'off', t: 0, next: 0, phase: 0, sx: 0, sz: 0, ex: 0, ez: 0 });
}
const kidDist = (x, z) => { let m = 99; for (const c of kids) if (c.g.visible) m = Math.min(m, Math.hypot(x - c.x, z - c.z)); return m; };
function placeKids() { kids.forEach((c, k) => { c.state = 'off'; c.g.visible = false; c.jy = 0; c.next = LV.recess ? G.t + 9 + k * 0.8 : G.t + 9 + k * 10 + Math.random() * 4; }); G.bellT = -99; }
function kidExit(c, away) {
  let best = null, bs = -1e9;
  for (const e of entrances) { const sc = away ? Math.hypot(e[0] - player.x, e[1] - player.z) : -Math.hypot(e[0] - c.x, e[1] - c.z) + Math.random() * 6; if (sc > bs) { bs = sc; best = e; } }
  c.ex = best[0]; c.ez = best[1];
}
const _kt = { x: 0, z: 0 };
function updateKids(dt) {
  kids.forEach((c, idx) => {
    if (!G.playing || idx >= (LV.kids || 0)) { c.g.visible = false; c.state = 'off'; return; }
    if (!c.daze) c.daze = addDaze(c.g, 1.75, 0.95);
    showDaze(c.daze, c.state === 'dazed' ? c.stun : 0);
    if (c.state === 'off') {
      if (G.t < c.next) return;
      if (LV.recess && G.t - (G.bellT || -99) > 6) { G.bellT = G.t; showBanner('Ring ring! Recess!', null, 2); if (audio) { const t0 = audio.ctx.currentTime; for (let b = 0; b < 6; b++) bell(noteF(12 + (b % 2) * 2), t0 + b * 0.09, 0.06, 0.25); } }
      const e = entrances[(Math.random() * entrances.length) | 0]; c.x = e[0]; c.z = e[1]; c.state = 'run'; c.g.visible = true; c.jy = 0;
      c.hank = RV.active && Math.random() < 0.4;
      if (c.hank) showBanner('A kid is running to Hank\'s pile. Let them!', null, 2); else threatBanner('A kid is running to your pile!', c, 'kid');
    }
    let tx = c.x, tz = c.z, sp = 0;
    if (c.state === 'run') {
      tx = c.hank ? RIVAL.x : PILE.x; tz = c.hank ? RIVAL.z : PILE.z; sp = 3.4;
      if (Math.hypot(tx - c.x, tz - c.z) < 1.7) { c.state = 'jump'; c.t = 0; c.sx = c.x; c.sz = c.z; }
    } else if (c.state === 'jump') {
      c.t += dt; const k = Math.min(1, c.t / 0.6);
      const jx = c.hank ? RIVAL.x : PILE.x, jz = c.hank ? RIVAL.z : PILE.z;
      c.x = c.sx + (jx - c.sx) * k; c.z = c.sz + (jz - c.sz) * k; c.jy = Math.sin(k * Math.PI) * 1.3;
      if (k >= 1) { c.jy = 0; scatterLeaves(jx, jz, PILE.r * 0.9, 3.3); c.state = 'play'; c.t = 2.6; if (!c.hank) { G.kidJumps++; showBanner('Wheee! Right into your pile!', null, 1.6); } else showBanner('Wheee! Right into Hank\'s pile!', null, 1.6); }
    } else if (c.state === 'play') {
      c.t -= dt; c.jy = Math.abs(Math.sin(G.t * 9)) * 0.4;
      if (Math.random() < dt * 2) scatterLeaves(c.x, c.z, 1.1, 2.6);
      if (c.t <= 0) { c.state = 'leave'; c.jy = 0; kidExit(c, false); }
    } else if (c.state === 'dazed') {
      c.jy = 0; if (G.t >= c.stun) { c.state = 'leave'; kidExit(c, false); }
    } else if (c.state === 'leave' || c.state === 'flee') {
      tx = c.ex; tz = c.ez; sp = c.state === 'flee' ? 5 : 3;
      if (Math.hypot(tx - c.x, tz - c.z) < 0.7 || (c.stuck || 0) > 3) { c.stuck = 0; c.state = 'off'; c.g.visible = false; c.next = LV.recess ? Math.max(G.t + 6, (G.bellT || 0) + 17) + Math.random() * 1.5 : G.t + 11 + Math.random() * 8; return; }
    }
    if (sp > 0) {
      const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz) || 1;
      const out = (c.state === 'leave' || c.state === 'flee') && d < 3.5;   // nearly at the gate: walk on through the gap in the hedge
      if (out) { _kt.x = c.x + dx / d * sp * dt; _kt.z = c.z + dz / d * sp * dt; } else pushOut(c.x + dx / d * sp * dt, c.z + dz / d * sp * dt, 0.3, _kt, true);
      const mv = Math.hypot(_kt.x - c.x, _kt.z - c.z);
      if (mv < sp * dt * 0.3) { c.stuck = (c.stuck || 0) + dt; if (c.stuck > 1.2 && c.state === 'run') { c.stuck = 0; c.state = 'leave'; kidExit(c, false); } } else c.stuck = Math.max(0, (c.stuck || 0) - dt);
      c.vx = (_kt.x - c.x) / Math.max(dt, 1e-3); c.vz = (_kt.z - c.z) / Math.max(dt, 1e-3); c.x = _kt.x; c.z = _kt.z;
      c.yaw += wrapAng(Math.atan2(dx, dz) - c.yaw) * damp(10, dt);
      c.phase += dt * sp * 3.4;
    } else { c.vx = c.vz = 0; if (c.state !== 'dazed') c.phase += dt * 10; else c.phase = 0; }
    const sw = c.state === 'jump' ? 0.2 : Math.sin(c.phase);
    c.legs[0].rotation.x = sw * 0.9; c.legs[1].rotation.x = -sw * 0.9;
    const up = c.state === 'play' || c.state === 'jump' ? -2.6 : 0;
    c.arms[0].rotation.x = up - sw * 0.9; c.arms[1].rotation.x = up + sw * 0.9;
    c.g.position.set(c.x, GROUND_Y + c.jy + Math.abs(Math.sin(c.phase)) * 0.05, c.z); c.g.rotation.y = c.yaw;
  });
}
function blowAtKids(px, pz, fx, fz, R, COS) {
  for (const c of kids) {
    if (c.state !== 'run' && c.state !== 'play') continue;
    const dx = c.x - px, dz = c.z - pz, d = Math.hypot(dx, dz);
    if (d < R && d > 0.01 && (dx * fx + dz * fz) / d > COS * 0.9) {
      c.state = 'flee'; c.jy = 0; kidExit(c, true); G.dogsChased++; showBanner('Hehe, off I go!', null, 1.4); award(5, c.x, c.z);
    }
  }
}

// ---------- pigeons ----------
const pigeons = [];
{
  const GU = !!LOC.gulls, grey = std(GU ? 0xf4f4f0 : 0x9a9ca6, 0.8), dark = std(GU ? 0x9aa3ad : 0x6a6d76, 0.8), neckM = std(GU ? 0xf4f4f0 : 0x6a8a82, 0.5, 0.2), beak = std(GU ? 0xf2c230 : 0xe0a24a, 0.5);
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group(); scene.add(g); if (GU) g.scale.setScalar(1.35);
    mesh(new THREE.SphereGeometry(0.11, 12, 10), grey, 0, 0.14, 0, g).scale.set(0.9, 0.9, 1.25);
    const head = new THREE.Group(); head.position.set(0, 0.24, 0.1); g.add(head);
    mesh(new THREE.SphereGeometry(0.06, 10, 8), neckM, 0, -0.03, 0, head);
    mesh(new THREE.SphereGeometry(0.055, 10, 8), grey, 0, 0.03, 0.02, head);
    mesh(new THREE.ConeGeometry(0.016, 0.05, 6), beak, 0, 0.02, 0.085, head).rotation.x = Math.PI / 2;
    const wings = [];
    for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.08, 0.18, 0); g.add(w); mesh(new THREE.SphereGeometry(0.1, 10, 6), dark, s * 0.08, 0, 0, w).scale.set(1.2, 0.2, 0.9); wings.push({ w, s }); }
    let x, z; do { x = (Math.random() * 2 - 1) * 8; z = (Math.random() * 2 - 1) * 6; } while (Math.hypot(x, z) < 2.4);
    pigeons.push({ g, head, wings, x, y: 0, z, tx: x, tz: z, state: 'ground', t: Math.random() * 3, yaw: Math.random() * 6, peck: Math.random() * 6 });
  }
}

// ---------- leaves ----------
const leafShape = new THREE.Shape();
leafShape.moveTo(0, -0.2);
leafShape.quadraticCurveTo(0.18, -0.06, 0.02, 0.2);
leafShape.quadraticCurveTo(-0.18, -0.04, 0, -0.2);
const leaves = new THREE.InstancedMesh(new THREE.ShapeGeometry(leafShape, 3), tm({ side: THREE.DoubleSide }), N);
leaves.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
leaves.castShadow = true; leaves.receiveShadow = true; leaves.frustumCulled = false; leaves.userData.noOutline = true;
const leafGeo = leaves.geometry;
scene.add(leaves);
const leafPalette = ['#d9541e', '#e8852b', '#f2b33d', '#c23b1c', '#d1ab2b', '#9c4220', '#e8a248', '#b3a83e'].map(c => new THREE.Color(c));
const goldA = new THREE.Color('#ffd21f');
const WT = new Uint8Array(N).fill(1);
function colorLeaves() {
  for (let i = 0; i < N; i++) {
    const gold = LV.gold && i % 14 === 0;
    WT[i] = gold ? 5 : 1;
    const c = gold ? goldA : leafPalette[(i * 7919) % leafPalette.length];
    leaves.setColorAt(i, c);
  }
  leaves.instanceColor.needsUpdate = true;
}
for (let i = 0; i < N; i++) leaves.setColorAt(i, leafPalette[i % leafPalette.length]);
leaves.instanceColor.needsUpdate = true;

const P = new Float32Array(N * 3), V = new Float32Array(N * 3), ROT = new Float32Array(N * 3), SPIN = new Float32Array(N * 2);
const ST = new Uint8Array(N);          // 0 waiting in a tree, 1 in the air, 2 on the ground
const OFF = new Float32Array(N), SC = new Float32Array(N), PH = new Float32Array(N), SETTLED = new Uint8Array(N);
let reservePtr = N_START;
const cnt = new Uint16Array(GX * GZ), blur = new Float32Array(GX * GZ);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const _c = { x: 0, z: 0 };

function placeOnGrass(i) {
  let x = 0, z = 0;
  for (let k = 0; k < 40; k++) {
    if (Math.random() < (LV.spread ? 0.12 : 0.6) && trees.length) {
      const t = trees[(Math.random() * trees.length) | 0];
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 4.5;
      x = t.x + Math.cos(a) * r; z = t.z + Math.sin(a) * r;
    } else { x = (Math.random() * 2 - 1) * PA; z = (Math.random() * 2 - 1) * PB; }
    if (insidePark(x, z, 2.1) && !(WATER && WATER.dist(x, z) < WATER.w / 2 + 0.4) && Math.hypot(x - PILE.x, z - PILE.z) > PILE.r + 0.5 && (!(LV.move || LV.rival) || Math.hypot(x - PILE_ALT.x, z - PILE_ALT.z) > PILE.r + 0.5) && Math.hypot(x, z) > 2.1) break;
  }
  parkClamp(x, z, 2.1, _c); x = _c.x; z = _c.z;
  P[i * 3] = x; P[i * 3 + 1] = GROUND_Y + 0.03; P[i * 3 + 2] = z;
  V[i * 3] = V[i * 3 + 1] = V[i * 3 + 2] = 0;
  ROT[i * 3] = -Math.PI / 2 + (Math.random() - 0.5) * 0.3; ROT[i * 3 + 1] = Math.random() * Math.PI * 2; ROT[i * 3 + 2] = 0;
  ST[i] = 2; SETTLED[i] = 0;
}
function dropFromSky(i) {
  let x = 0, z = 0;
  for (let k = 0; k < 20; k++) { x = (Math.random() * 2 - 1) * PA; z = (Math.random() * 2 - 1) * PB; if (insidePark(x, z, 1.4)) break; }
  P[i * 3] = x; P[i * 3 + 1] = 7 + Math.random() * 4; P[i * 3 + 2] = z;
  V[i * 3] = (Math.random() - 0.5) * 0.4; V[i * 3 + 1] = -1; V[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
  ROT[i * 3] = Math.random() * 6; ROT[i * 3 + 1] = Math.random() * 6; ROT[i * 3 + 2] = Math.random() * 6;
  ST[i] = 1; SETTLED[i] = 0; HIT[i] = 0;
}
function dropFromTree(i) {
  if (!trees.length || (LOC.blowIn && Math.random() < 0.5)) {   // no trees here: the wind brings leaves in over the upwind edge
    const wd = LOC.windDir || 0, th = wd + Math.PI + (Math.random() - 0.5) * 1.6, [ex, ez] = parkEdge(th), k = 0.86;
    P[i * 3] = ex * k; P[i * 3 + 1] = GROUND_Y + 2 + Math.random() * 2.5; P[i * 3 + 2] = ez * k;
    V[i * 3] = Math.cos(wd) * 1.8 + (Math.random() - 0.5); V[i * 3 + 1] = 0; V[i * 3 + 2] = Math.sin(wd) * 1.8 + (Math.random() - 0.5);
    ROT[i * 3] = Math.random() * 6; ROT[i * 3 + 1] = Math.random() * 6; ROT[i * 3 + 2] = Math.random() * 6;
    ST[i] = 1; SETTLED[i] = 0; HIT[i] = 0; return;
  }
  const t = trees[(Math.random() * trees.length) | 0];
  const a = Math.random() * Math.PI * 2, r = Math.random() * 2.2;
  P[i * 3] = t.x + Math.cos(a) * r; P[i * 3 + 1] = GROUND_Y + t.h + 0.5 + Math.random() * 1.5; P[i * 3 + 2] = t.z + Math.sin(a) * r;
  V[i * 3] = (Math.random() - 0.5) * 0.6; V[i * 3 + 1] = 0; V[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
  ROT[i * 3] = Math.random() * 6; ROT[i * 3 + 1] = Math.random() * 6; ROT[i * 3 + 2] = Math.random() * 6;
  ST[i] = 1; SETTLED[i] = 0; HIT[i] = 0;
}
// throw every leaf near (x, z) up and outwards: kids jumping in, pigeons taking off
function scatterLeaves(x, z, r, power) {
  const r2 = r * r;
  for (let i = 0; i < N; i++) {
    if (ST[i] === 0 || ST[i] >= 3) continue; const i3 = i * 3;
    if (P[i3 + 1] > GROUND_Y + 1) continue;
    const dx = P[i3] - x, dz = P[i3 + 2] - z, d2 = dx * dx + dz * dz; if (d2 > r2) continue;
    const d = Math.sqrt(d2) + 0.05, k = power * (1.25 - d / r) * (0.6 + Math.random() * 0.8), a = (Math.random() - 0.5) * 0.8;
    const ux = dx / d, uz = dz / d;
    V[i3] += (ux * Math.cos(a) - uz * Math.sin(a)) * k; V[i3 + 2] += (uz * Math.cos(a) + ux * Math.sin(a)) * k;
    V[i3 + 1] = Math.max(V[i3 + 1], k * (0.5 + Math.random() * 0.6));
    ST[i] = 1; SETTLED[i] = 0;
  }
}
function resetLeaves() {
  FLY.fill(0);
  for (let i = 0; i < N; i++) {
    OFF[i] = Math.random(); SC[i] = 1.35 + Math.random() * 0.8; PH[i] = Math.random() * 100;
    SPIN[i * 2] = (Math.random() - 0.5) * 9; SPIN[i * 2 + 1] = (Math.random() - 0.5) * 9;
    if (i < LV.start) placeOnGrass(i); else { ST[i] = 0; leaves.setMatrixAt(i, ZERO); }
  }
  reservePtr = LV.start;
  colorLeaves();
  leaves.instanceMatrix.needsUpdate = true;
}

