// ---------- buurman Henk: a rival with his own blower ----------
const RV = { bag: [], banked: 0, skill: 1, nextRaid: 0, active: false, x: 0, z: 0, vx: 0, vz: 0, yaw: 0, fx: 0, fz: 1, state: 'seek', tx: 0, tz: 0, t: 0, blowing: false, stun: 0, score: 0, phase: 0, retarget: 0 };
{
  const g = new THREE.Group(); scene.add(g); g.visible = false; RV.g = g;
  const suit = toon(0x3b5bd6), skin = toon(0xf0c29b), cap = toon(0xe0483a), shoe = toon(0x2b2b2b), pack = toon(0x5a5d60), noz = toon(0xf5c842);
  const hips = new THREE.Group(); hips.position.y = 0.5; g.add(hips);
  RV.legs = [];
  for (const sd of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(sd * 0.11, 0, 0); hips.add(hip); limb(0.24, 0.09, suit, hip); mesh(new THREE.SphereGeometry(0.1, 10, 8), shoe, 0, -0.4, 0.04, hip).scale.set(0.9, 0.6, 1.4); RV.legs.push(hip); }
  mesh(new THREE.CapsuleGeometry(0.25, 0.2, 6, 12), suit, 0, 0.32, 0, hips);
  mesh(new THREE.SphereGeometry(0.24, 16, 12), skin, 0, 0.8, 0, hips);
  mesh(new THREE.SphereGeometry(0.25, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), cap, 0, 0.83, 0, hips);
  mesh(new THREE.BoxGeometry(0.16, 0.035, 0.04), toon(0x5a3a22), 0, 0.73, 0.22, hips, false);   // moustache
  for (const sd of [-1, 1]) mesh(new THREE.SphereGeometry(0.03, 8, 6), toon(0x1d1d1d), sd * 0.08, 0.82, 0.21, hips, false);
  RV.pack = mesh(new THREE.CapsuleGeometry(0.15, 0.12, 6, 12), pack, 0, 0.42, -0.3, hips);
  RV.arms = [];
  for (const sd of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(sd * 0.29, 0.47, 0); hips.add(sh); limb(0.16, 0.07, suit, sh); mesh(new THREE.SphereGeometry(0.07, 8, 6), skin, 0, -0.27, 0, sh); RV.arms.push(sh); }
  RV.arms[1].rotation.x = -1.1;
  // blower tube held in his right hand, angled down to the ground in front, with a hose back to the pack (like yours)
  { hips.updateMatrixWorld(true); const hand = new THREE.Vector3(0, -0.27, 0); RV.arms[1].updateMatrix(); hand.applyMatrix4(RV.arms[1].matrix);
    const dir = new THREE.Vector3(0, -0.42, 1).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const tube = mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.7, 12), toon(0x3a3d40), 0, 0, 0, hips); tube.quaternion.copy(q); tube.position.copy(hand).addScaledVector(dir, 0.27);
    const nz = mesh(new THREE.CylinderGeometry(0.095, 0.06, 0.14, 14), noz, 0, 0, 0, hips); nz.quaternion.copy(q); nz.position.copy(hand).addScaledVector(dir, 0.66);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.12, 0.3, -0.42), new THREE.Vector3(0.34, 0.22, -0.25), new THREE.Vector3(0.35, 0.2, 0.02), hand.clone().addScaledVector(dir, -0.1)]);
    mesh(new THREE.TubeGeometry(curve, 20, 0.04, 8), toon(0x2b2b2b, 0.7), 0, 0, 0, hips); }
  RV.daze = addDaze(g, 1.65, 0.9);
}
const _rv = { x: 0, z: 0 };
// Hank's route planner: a 1 m grid of where he cannot walk, and a distance field from wherever he is heading (round ponds, rocks and walls)
const NAV = { blocked: null, fields: new Map(), probe: { x: 0, z: 0 } };
function navReset() { NAV.blocked = null; NAV.fields.clear(); }
const navCell = (x, z) => Math.max(0, Math.min(GZ - 1, Math.floor(z + GZ / 2))) * GX + Math.max(0, Math.min(GX - 1, Math.floor(x + GX / 2)));
function navFree(x, z) { pushOut(x, z, 0.3, NAV.probe); return Math.hypot(NAV.probe.x - x, NAV.probe.z - z) < 0.35; }
function navGrid() {
  if (NAV.blocked) return NAV.blocked;
  const b = NAV.blocked = new Uint8Array(GX * GZ);
  for (let gz = 0; gz < GZ; gz++) for (let gx = 0; gx < GX; gx++) if (!navFree(gx - GX / 2 + 0.5, gz - GZ / 2 + 0.5)) b[gz * GX + gx] = 1;
  return b;
}
function navField(goal) {
  let f = NAV.fields.get(goal); if (f) return f;
  if (NAV.fields.size > 30) NAV.fields.clear();
  const b = navGrid(); f = new Int16Array(GX * GZ).fill(32000); f[goal] = 0; const q = [goal];
  for (let h = 0; h < q.length; h++) {
    const c = q[h], cx = c % GX, cz = (c / GX) | 0;
    for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = cx + ox, z = cz + oz; if (x < 0 || z < 0 || x >= GX || z >= GZ) continue; const n = z * GX + x; if (b[n] || f[n] <= f[c] + 1) continue; f[n] = f[c] + 1; q.push(n); }
  }
  NAV.fields.set(goal, f); return f;
}
// which way to step from (x,z) to get to (tx,tz): straight if nothing is in between, else along the field
function navDir(x, z, tx, tz) {
  const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz); if (d < 1.2) return null;
  const b = navGrid(); let clear = true;
  for (let s = 0.6; s < d - 0.8; s += 0.6) if (b[navCell(x + dx / d * s, z + dz / d * s)]) { clear = false; break; }
  if (clear) return null;
  const f = navField(navCell(tx, tz)), c = navCell(x, z), cx = c % GX, cz = (c / GX) | 0; let best = f[c], bx = 0, bz = 0;
  for (let oz = -1; oz <= 1; oz++) for (let ox = -1; ox <= 1; ox++) {
    const nx = cx + ox, nz = cz + oz; if ((!ox && !oz) || nx < 0 || nz < 0 || nx >= GX || nz >= GZ) continue;
    if (ox && oz && (b[cz * GX + nx] || b[nz * GX + cx])) continue;   // no cutting corners
    const v = f[nz * GX + nx]; if (v < best) { best = v; bx = nx - GX / 2 + 0.5; bz = nz - GZ / 2 + 0.5; }
  }
  if (best === f[c]) return null;
  const ex = bx - x, ez = bz - z, l = Math.hypot(ex, ez) || 1; return [ex / l, ez / l];
}
const RIVAL_HOME = { x: RIVAL.x, z: RIVAL.z }; const RIVAL_BUILT = { x: RIVAL.x, z: RIVAL.z };
function moveRivalTarp(x, z) { RIVAL.x = x; RIVAL.z = z; rivalGroup.position.set(x - RIVAL_BUILT.x, 0, z - RIVAL_BUILT.z); }
function resetRivalTarp() { moveRivalTarp(RIVAL_HOME.x, RIVAL_HOME.z); }
function goldOnTarp() { let n = 0; const r2 = PILE.r * PILE.r; for (let i = 0; i < N; i++) if (WT[i] > 1 && (ST[i] === 1 || ST[i] === 2) && (P[i * 3] - PILE.x) ** 2 + (P[i * 3 + 2] - PILE.z) ** 2 < r2) n++; return n; }
function dropRivalBag() {
  for (const i of RV.bag) { const i3 = i * 3, a = Math.random() * 6.28; P[i3] = RV.x + Math.cos(a) * 0.6; P[i3 + 1] = 1; P[i3 + 2] = RV.z + Math.sin(a) * 0.6; V[i3] = Math.cos(a) * 2.5; V[i3 + 1] = 2; V[i3 + 2] = Math.sin(a) * 2.5; ST[i] = 1; SETTLED[i] = 0; CREDIT[i] = 1; }
  RV.bag.length = 0;
}
// Hank reads the game and picks a plan:
//   allout  - behind with little time left: faster, and he raids your tarp whenever you leave it
//   guard   - comfortably ahead (or you just stole from him): short trips near his own tarp, and he stands on it when you come close
//   bin     - you keep using the BIN: he copies you and carries far-away leaves there himself
//   raider  - you keep leaving your tarp unguarded: he raids it, even when he is not far behind
//   snatch  - you lead: he blows away the leaves right next to your tarp
//   own     - otherwise he just works his own patches
const HANK_SAY = { allout: 'Hank is behind: he goes all out!', guard: 'Hank is guarding his lead', raider: 'Your tarp is unguarded. Hank noticed…' };   // (the BIN is gone: so is his bin plan)
function hankPlan(gap) {
  // he learns a trick per world: steals from Suburbs on (LV.steal), copies the BIN and goes all out from the Old Estate, guards his tarp from the Schoolyard
  // he decides on the score and on what you do, never on the clock
  if (G.t - RV.lastStolenT < 10) return 'guard';                       // you just stole from him: he stays close to his tarp
  const lead = -gap, W = locOf(levelIdx), big = Math.max(30, Math.max(G.score, RV.score) * 0.15);
  if (lead > big) return 'guard';                                       // well ahead: he keeps his lead safe
  if (gap > big && W >= 1) return 'allout';                             // well behind: he gives everything (not in the first park)
  if (W >= 1 && RV.away > 0.6 && gap > 0) return 'raider';             // you keep leaving your tarp alone: he raids it
  return gap > 0 && Math.random() < (RV.away > 0.3 ? 0.6 : 0.3) ? 'snatch' : 'own';   // you lead: he goes after the leaves by your tarp, more so when you wander off
}
// Hank looks for the thickest patch of leaves that is worth the walk, then gets behind it
function pickRivalTarget() {
  if (RV.rush > G.t) { const dx = BIG.x - RIVAL.x, dz = BIG.z - RIVAL.z, d = Math.hypot(dx, dz) || 1; parkClamp(BIG.x + dx / d * 1.2, BIG.z + dz / d * 1.2, 1.6, _rv); RV.tx = _rv.x; RV.tz = _rv.z; return; }
  let best = -1e9, bx = RIVAL.x + 4, bz = RIVAL.z - 3;
  for (let gz = 1; gz < GZ - 1; gz++) for (let gx = 1; gx < GX - 1; gx++) {
    const c = blur[gz * GX + gx]; if (c < 1) continue;
    const x = gx - GX / 2 + 0.5, z = gz - GZ / 2 + 0.5, dT = Math.hypot(x - RIVAL.x, z - RIVAL.z);
    if (dT < RIVAL.r + 0.8 || dT > 16 || Math.hypot(x - PILE.x, z - PILE.z) < PILE.r + 0.6) continue;
    if (RV.ban && G.t < RV.ban.until && Math.hypot(x - RV.ban.x, z - RV.ban.z) < 2.2) continue;
    if (!insidePark(x, z, 1.6)) continue;
    if (RV.plan === 'guard' && dT > 8 && !RV.late) continue;   // guarding: short trips, unless he is falling behind his own schedule
    const dP = Math.hypot(x - PILE.x, z - PILE.z), snatch = RV.tactic === 'snatch' && dP < PILE.r + 5 ? 9 : 0;
    if (RV.tactic === 'snatch' && Math.hypot(x - player.x, z - player.z) < 2.5) continue;   // not right under your nose
    const sc = Math.min(c, 14) * 1.2 + snatch - Math.hypot(x - RV.x, z - RV.z) * 0.3 - dT * (snatch ? 0.15 : 0.6) + Math.random() * 1.2;
    if (sc > best) { best = sc; bx = x; bz = z; }
  }
  const dx = bx - RIVAL.x, dz = bz - RIVAL.z, d = Math.hypot(dx, dz) || 1;
  parkClamp(bx + dx / d * 1.6, bz + dz / d * 1.6, 1.6, _rv); RV.tx = _rv.x; RV.tz = _rv.z;
}
function pickRivalTargetOld() {
  let best = -1, bs = 1e9;
  for (let k = 0; k < 70; k++) {
    const i = (Math.random() * N) | 0; if (ST[i] !== 2) continue;
    const px = P[i * 3], pz = P[i * 3 + 2], dT = Math.hypot(px - RIVAL.x, pz - RIVAL.z);
    if (dT < RIVAL.r + 0.6 || Math.hypot(px - PILE.x, pz - PILE.z) < PILE.r * (LV.rival > 1 ? 0.5 : 1.1)) continue;
    const sc = Math.hypot(px - RV.x, pz - RV.z) + dT * 0.7; if (sc < bs) { bs = sc; best = i; }
  }
  if (best < 0) { RV.tx = RIVAL.x + 4; RV.tz = RIVAL.z - 3; return; }
  const px = P[best * 3], pz = P[best * 3 + 2], dx = px - RIVAL.x, dz = pz - RIVAL.z, d = Math.hypot(dx, dz) || 1;
  parkClamp(px + dx / d * 1.8, pz + dz / d * 1.8, 1.6, _rv); RV.tx = _rv.x; RV.tz = _rv.z;
}
function updateRival(dt) {
  RV.g.visible = RV.active; RV.suck = false; if (!RV.active) { RV.blowing = false; rvCone.visible = false; return; }
  showDaze(RV.daze, RV.stun);
  let sp = 0, dirx = 0, dirz = 0;
  if (!G.playing || RV.stun > G.t) { RV.blowing = false; }
  else {
    // Hank plays his own round: he paces himself to his plan for this level (shown in the menu), not to your score
    const el = ROUND - G.timeLeft, plan = RV.goal * Math.min(1, (el + 2) / ROUND), behind = (plan - RV.score) / Math.max(12, RV.goal * 0.12); RV.late = behind > 0.3;
    RV.k += (Math.max(0.55, Math.min(2.1, 1 + 0.5 * behind)) - RV.k) * damp(1.2, dt); const pw = hankPow(), k = RV.plan === 'allout' ? Math.min(RV.k * 1.2 + 0.1, 1.85 * pw) : Math.min(RV.k, 1.75 * pw), gap = G.score - RV.score;
    // what he notices about you: how often you leave your tarp, and whether you steal from his
    RV.away += ((Math.hypot(player.x - PILE.x, player.z - PILE.z) > PILE.r + 6 ? 1 : 0) - RV.away) * damp(0.08, dt);
    RV.planT[RV.plan] = (RV.planT[RV.plan] || 0) + dt;
    if (G.stolen > RV.stolenSeen) { RV.stolenSeen = G.stolen; RV.lastStolenT = G.t; }
    // you are stealing from his tarp: he drops what he is doing and comes to blow you off it
    if (G.t - RV.lastStolenT < 0.5 && RV.state !== 'defend') { RV.state = 'defend'; RV.t = 8; RV.blowing = false; if (!RV.said.defend) { RV.said.defend = 1; showBanner('Hank: "Hey! Get off my tarp!"', null, 2); } }
    const sly = duelK() === 'raider' || duelK() === 'night', bold = sly || RV.plan === 'allout' || RV.plan === 'raider';
    if (RV.state === 'seek' && locOf(levelIdx) >= 1 && (bold ? gap > 0 : gap > 30 && behind > 0) && G.t > RV.nextRaid && Math.hypot(player.x - PILE.x, player.z - PILE.z) > 6 && Math.hypot(PILE.x - RIVAL.x, PILE.z - RIVAL.z) < 24 && G.timeLeft > 10) {
      RV.state = 'raid'; RV.t = 0; RV.raids++; RV.nextRaid = G.t + (sly ? 11 : bold ? 15 : 25); showBanner('Hank is stealing from your tarp!', null, 2.4);
    }
    if (RV.state === 'seek') {
      RV.blowing = false;
      { // no real progress towards his target in 1.5 s (a fence, a bed, a wall): give it up and pick another patch
        const dNow = Math.hypot(RV.tx - RV.x, RV.tz - RV.z);
        if (RV.progX !== RV.tx || RV.progZ !== RV.tz) { RV.progX = RV.tx; RV.progZ = RV.tz; RV.progD = dNow; RV.progT = G.t; }
        else if (G.t - RV.progT > 1.5) { if (RV.progD - dNow < 0.6 && dNow > 0.7) { RV.ban = { x: RV.tx, z: RV.tz, until: G.t + 8 }; RV.retarget = 0; RV.det = null; } RV.progD = dNow; RV.progT = G.t; }
      }
      if (G.t > RV.retarget) {
        // pick a tactic: mostly his own patches, but when you lead he goes after the leaves right next to your tarp
        const was = RV.tactic; if (G.t > RV.replan) { const p = hankPlan(gap); RV.replan = G.t + 5;
          if (p !== RV.plan && HANK_SAY[p] && G.t > RV.saidT && !RV.said[p]) { RV.said[p] = 1; RV.saidT = G.t + 12; showBanner(HANK_SAY[p], null, 2.4); }
          if (p !== RV.plan) RV.switches++; RV.plan = p; }
        RV.tactic = RV.plan === 'snatch' ? 'snatch' : 'own';
        pickRivalTarget(); RV.retarget = G.t + 2;
        if (RV.tactic === 'snatch' && was !== 'snatch' && G.t > (RV.snatchSaid || 0)) { RV.snatchSaid = G.t + 20; showBanner('Hank is blowing your leaves away!', null, 2.2); }
      }
      if (false && locOf(levelIdx) >= 5 && (RV.plan === 'guard' || G.t - RV.lastStolenT < 6) && Math.hypot(player.x - RIVAL.x, player.z - RIVAL.z) < RIVAL.r + 3.5) { RV.state = 'block'; RV.t = 7; RV.blocks++; }
      const dx = RV.tx - RV.x, dz = RV.tz - RV.z, d = Math.hypot(dx, dz);
      if (d < 0.7) {
        const dh = Math.hypot(RIVAL.x - RV.x, RIVAL.z - RV.z);
        // far from his tarp and not ahead of his plan: out comes the backpack vacuum
        if ((dh > 4.5 && behind > -0.5) || (dh > RIVAL.r + 0.6 && (behind > 0.3 || RV.bag.length))) { RV.state = 'vac'; RV.t = 2.8; RV.cap = Math.round(90 + 60 * Math.max(0, Math.min(2, behind))); }
        else { RV.state = 'push'; RV.t = dh / (2.1 * k) + 1.2; RV.empty = 0; }
      }
      else { sp = 3.6 * k; dirx = dx / d; dirz = dz / d; }
    } else if (RV.state === 'push') {
      const dx = RIVAL.x - RV.x, dz = RIVAL.z - RV.z, d = Math.hypot(dx, dz) || 1;
      RV.blowing = true; sp = 2.1 * k; dirx = dx / d; dirz = dz / d; RV.t -= dt;
      // nothing left in front of the nozzle: go and find the next patch
      const ax = Math.round(RV.x + dirx * 1.4 + GX / 2 - 0.5), az = Math.round(RV.z + dirz * 1.4 + GZ / 2 - 0.5);
      const ahead = ax > 0 && az > 0 && ax < GX && az < GZ ? blur[az * GX + ax] : 0;
      RV.empty = ahead < 0.4 && d > RIVAL.r + 1 ? RV.empty + dt : 0;
      if (RV.t <= 0 || d < RIVAL.r * 0.8 || RV.empty > 0.7) { RV.state = 'seek'; RV.retarget = 0; }
    } else if (RV.state === 'vac') {
      // sucks up the patch around him, shuffling towards the thickest part, then carries it home
      RV.blowing = false; RV.suck = true; RV.t -= dt; RV.sBudget = Math.min(4, (RV.sBudget || 0) + dt * 90 * RV.k); const R2 = 4 * 4, pr2 = (PILE.r + 0.4) ** 2;
      // turn the nozzle to where most leaves lie, shuffling after them (the leaf loop does the sucking)
      let cx = 0, cz = 0, cn = 0;
      for (let i = 0; i < N; i += 2) {
        if (ST[i] !== 2) continue; const i3 = i * 3, dx = P[i3] - RV.x, dz = P[i3 + 2] - RV.z; if (dx * dx + dz * dz > R2) continue;
        if ((P[i3] - PILE.x) ** 2 + (P[i3 + 2] - PILE.z) ** 2 < pr2) continue;
        if ((P[i3] - RIVAL.x) ** 2 + (P[i3 + 2] - RIVAL.z) ** 2 < (RIVAL.r + 0.4) ** 2) continue;   // his own pile is done
        cx += dx; cz += dz; cn++;
      }
      if (cn) { const l = Math.hypot(cx, cz); if (l > 0.2) { sp = l > 1.2 ? 1.4 : 0.7; dirx = cx / l; dirz = cz / l; } else { sp = 0.7; dirx = RV.fx; dirz = RV.fz; } }   // in the middle of a patch: keep sweeping forward
      if (RV.bag.length >= RV.cap || RV.t <= 0 || (!cn && RV.t < 2.2)) {
        // not worth the walk home yet: hop on to the next patch with what he has
        if (RV.bag.length >= 35 || (RV.bag.length >= 6 && ++RV.hops >= 2)) { RV.state = 'haul'; RV.t = 0; RV.haulTo = ''; RV.hops = 0; }
        else { RV.ban = { x: RV.x, z: RV.z, until: G.t + 4 }; RV.state = 'seek'; RV.retarget = 0; }
      }
    } else if (RV.state === 'defend') {
      // he walks up to you and blows you off his tarp; meanwhile his own work waits
      const dx = player.x - RV.x, dz = player.z - RV.z, d = Math.hypot(dx, dz) || 1, onHis = Math.hypot(player.x - RIVAL.x, player.z - RIVAL.z) < RIVAL.r + 2.5;
      RV.t -= dt;
      if (d > 1.7) { sp = 4.3; dirx = dx / d; dirz = dz / d; RV.blowing = false; }
      else {
        RV.blowing = true; RV.yaw += wrapAng(Math.atan2(dx, dz) - RV.yaw) * damp(10, dt);
        pushOut(player.x + dx / d * 3.2 * dt, player.z + dz / d * 3.2 * dt, 0.26, _tmp); player.x = _tmp.x; player.z = _tmp.z;
        if (RIDE.on) { RIDE.x = player.x; RIDE.z = player.z; }
      }
      if (!onHis || RV.t <= 0) { RV.blowing = false; RV.state = RV.bag.length ? 'haul' : 'seek'; RV.retarget = 0; RV.t = 0; }
    } else if (RV.state === 'block') {
      // he plants himself on his tarp between you and his leaves; while he stands there you cannot suck them off
      RV.blowing = false; RV.t -= dt;
      const pdx = player.x - RIVAL.x, pdz = player.z - RIVAL.z, pd = Math.hypot(pdx, pdz) || 1, gx = RIVAL.x + pdx / pd * RIVAL.r * 0.55, gz = RIVAL.z + pdz / pd * RIVAL.r * 0.55;
      const dx = gx - RV.x, dz = gz - RV.z, d = Math.hypot(dx, dz);
      if (d > 0.35) { sp = 3.8; dirx = dx / d; dirz = dz / d; } else { RV.yaw += wrapAng(Math.atan2(pdx, pdz) - RV.yaw) * damp(8, dt); }
      if (pd > RIVAL.r + 5 || RV.t <= 0) { RV.state = 'seek'; RV.retarget = 0; }
    } else if (RV.state === 'raid') {
      RV.blowing = false;
      const dx = PILE.x - RV.x, dz = PILE.z - RV.z, d = Math.hypot(dx, dz) || 1;
      if (d > PILE.r * 0.5) { sp = 3.7; dirx = dx / d; dirz = dz / d; }
      if (d > PILE.r + 0.3 && G.t - (RV.raidT || 0) > 1.5) {   // a wall between him and your tarp: after a few tries he gives up the raid
        if (RV.raidD !== undefined && RV.raidD - d < 0.6) { if (++RV.raidStuck >= 3) { RV.raidStuck = 0; RV.state = RV.bag.length ? 'haul' : 'seek'; RV.retarget = 0; RV.t = 0; } }
        else RV.raidStuck = 0;
        RV.raidD = d; RV.raidT = G.t;
      }
      // sucking your tarp empty, a handful at a time
      if (Math.hypot(player.x - PILE.x, player.z - PILE.z) < PILE.r + 2.5) { RV.state = RV.bag.length ? 'haul' : 'seek'; RV.retarget = 0; RV.t = 0; }
      else if (d < PILE.r + 0.3) {
        RV.carry += dt * 5 * (1 - BORDER.k * 0.6); const r2 = PILE.r * PILE.r;   // as slow as your stealing; a tarp border slows him down
        for (let i = 0; i < N && RV.carry >= 1; i++) {
          if (ST[i] !== 2) continue; const i3 = i * 3; if ((P[i3] - PILE.x) ** 2 + (P[i3 + 2] - PILE.z) ** 2 > r2) continue;
          ST[i] = 3; SETTLED[i] = 0; leaves.setMatrixAt(i, ZERO); RV.bag.push(i); RV.carry--; G.raided++;
        }
        leaves.instanceMatrix.needsUpdate = true;
        if (RV.bag.length >= 18 || (RV.t = (RV.t || 0) + dt) > 4) { RV.state = 'haul'; RV.t = 0; }
      }
    } else if (RV.state === 'haul') {
      RV.blowing = false;
      if (RV.haulTo === 'bin') {
        const dx = BIN.x - RV.x, dz = BIN.z - RV.z, d = Math.hypot(dx, dz) || 1;
        sp = 3.4 * Math.min(k, 1.2); dirx = dx / d; dirz = dz / d;
        RV.binNear = d < BIN_R + 2 ? (RV.binNear || 0) + dt : 0;   // a hedge or the bin's own edge can keep him just short: tip it in from there
        if (d < BIN_R * 0.8 || RV.binNear > 1.2) { RV.binNear = 0;   // into the bin: nobody can take it from there
          let pts = 0; for (const i of RV.bag) { ST[i] = 5; pts += WT[i] * BIN_MULT; } RV.bonus += pts; RV.binPts += pts; RV.bag.length = 0;
          G.binOpen = G.t; popText('Hank +' + pts, BIN.x, BIN.z, 'bad');
          RV.haulTo = ''; RV.state = 'seek'; RV.retarget = 0; RV.t = 0;
        }
      } else {
      const dx = RIVAL.x - RV.x, dz = RIVAL.z - RV.z, d = Math.hypot(dx, dz) || 1;
      sp = 3.4 * Math.min(k, 1.2); dirx = dx / d; dirz = dz / d;
      RV.homeNear = d < RIVAL.r + 2 ? (RV.homeNear || 0) + dt : 0;   // something in the way right by his tarp: tip it from there
      if (G.t - (RV.haulT || 0) > 1.5) {   // no progress home (a wall in the way): first a wide detour, then he drops the load and fetches it again later
        if (RV.haulD !== undefined && RV.haulD - d < 0.6) { RV.haulStuck = (RV.haulStuck || 0) + 1;
          if (RV.haulStuck >= 3) { dropRivalBag(); RV.state = 'seek'; RV.retarget = 0; RV.haulStuck = 0; }
          else { const sd = Math.random() < 0.5 ? -1 : 1; parkClamp(RV.x - dirz * sd * 4.5, RV.z + dirx * sd * 4.5, 1.6, _rv); RV.det = { x: _rv.x, z: _rv.z, until: G.t + 2 }; } }
        else RV.haulStuck = 0;
        RV.haulD = d; RV.haulT = G.t;
      }
      if (d < RIVAL.r * 0.7 || RV.homeNear > 1) { RV.homeNear = 0;
        for (const i of RV.bag) { const i3 = i * 3, a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * RIVAL.r * 0.6; P[i3] = RIVAL.x + Math.cos(a) * r; P[i3 + 1] = 1.2; P[i3 + 2] = RIVAL.z + Math.sin(a) * r; V[i3] = V[i3 + 2] = 0; V[i3 + 1] = 0.5; ST[i] = 1; SETTLED[i] = 0; HIT[i] = 2; }
        RV.bag.length = 0; RV.state = 'seek'; RV.retarget = 0; RV.t = 0;
      }
      }
    }
    // long walks follow the planned route
    if (sp > 1) { const goal = RV.state === 'seek' ? [RV.tx, RV.tz] : RV.state === 'haul' ? [RIVAL.x, RIVAL.z] : RV.state === 'raid' ? [PILE.x, PILE.z] : null;
      const nd = goal && navDir(RV.x, RV.z, goal[0], goal[1]); if (nd) { dirx = nd[0]; dirz = nd[1]; RV.haulD = undefined; RV.progD = 1e9; } }
    // walls and benches block Hank too: if he gets nowhere, he steps around it
    if (RV.det && G.t < RV.det.until && sp > 0) { const dx = RV.det.x - RV.x, dz = RV.det.z - RV.z, d = Math.hypot(dx, dz); if (d > 0.4) { dirx = dx / d; dirz = dz / d; sp = Math.max(sp, 3); } else RV.det = null; }
    if (sp > 1 && G.t - RV.chkT > 0.8) {
      const moved = Math.hypot(RV.x - RV.chkX, RV.z - RV.chkZ);
      if (RV.chkT > 0 && moved < sp * 0.8 * 0.3) {
        if (RV.state === 'push') { RV.state = 'seek'; RV.ban = { x: RV.tx, z: RV.tz, until: G.t + 6 }; RV.retarget = 0; RV.blowing = false; }
        else if (RV.state === 'seek' && ++RV.seekStuck >= 2) { RV.seekStuck = 0; RV.ban = { x: RV.tx, z: RV.tz, until: G.t + 6 }; RV.retarget = 0; }   // can't get there: pick another patch
        const sd = Math.random() < 0.5 ? -1 : 1; parkClamp(RV.x - dirz * sd * 2.6 - dirx * 0.8, RV.z + dirx * sd * 2.6 - dirz * 0.8, 1.6, _rv);
        RV.det = { x: _rv.x, z: _rv.z, until: G.t + 1.4 };
      }
      else RV.seekStuck = 0;
      RV.chkT = G.t; RV.chkX = RV.x; RV.chkZ = RV.z;
    } else if (sp <= 1) RV.chkT = 0;
  }
  { const quick = (duelK() === 'boots' ? 1.3 : duelK() === 'night' ? 1.15 : 1) * (dailyTwist() === 'fast' ? 1.2 : 1); sp *= quick; }
  RV.vx += (dirx * sp - RV.vx) * damp(8, dt); RV.vz += (dirz * sp - RV.vz) * damp(8, dt);
  pushOut(RV.x + RV.vx * dt, RV.z + RV.vz * dt, 0.3, _rv); RV.x = _rv.x; RV.z = _rv.z;
  if (sp > 0) RV.yaw += wrapAng(Math.atan2(dirx, dirz) - RV.yaw) * damp(9, dt);
  RV.fx = Math.sin(RV.yaw); RV.fz = Math.cos(RV.yaw);
  const v = Math.hypot(RV.vx, RV.vz); RV.phase += v * dt * 3.3;
  RV.legs[0].rotation.x = Math.sin(RV.phase) * 0.8 * Math.min(1, v / 2); RV.legs[1].rotation.x = -RV.legs[0].rotation.x;
  RV.arms[0].rotation.x = -RV.legs[0].rotation.x * 0.8;
  // his cones and his backpack show what he is doing
  rvCone.visible = true; rvCone.position.set(RV.x + RV.fx * 0.55, GROUND_Y + 0.06, RV.z + RV.fz * 0.55); rvCone.rotation.y = RV.yaw;
  { const kk = damp(12, dt); rvConeMats[0].opacity += ((RV.suck ? 0.36 + Math.sin(G.t * 14) * 0.06 : 0) - rvConeMats[0].opacity) * kk; rvConeMats[1].opacity += ((RV.blowing ? 0.26 : 0) - rvConeMats[1].opacity) * kk; }
  { const f = Math.min(1, RV.bag.length / 90); RV.pack.scale.set(1 + f * 1.1, 1 + f * 0.9, 1 + f * 1.1); RV.pack.position.z = -0.3 - f * 0.12; }
  { const what = !G.playing ? '' : RV.stun > G.t ? 'frozen' : RV.state === 'defend' ? 'chasing you off!' : RV.state === 'vac' ? 'sucking' : RV.state === 'raid' ? 'stealing!' : RV.state === 'haul' ? 'hauling' : RV.state === 'block' ? 'guarding' : RV.state === 'push' ? (RV.tactic === 'snatch' ? 'snatching!' : 'blowing') : RV.tactic === 'snatch' ? 'sneaking' : 'walking';
    if (what !== RV.what) { RV.what = what; const el = document.getElementById('hankDo'); if (el) el.textContent = what ? '· ' + what : ''; } }
  RV.g.position.set(RV.x, GROUND_Y + Math.abs(Math.sin(RV.phase)) * 0.04, RV.z); RV.g.rotation.y = RV.yaw;
}

