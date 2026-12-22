// ---------- ghosts (the cemetery at night): they drift over and scatter piles ----------
const ghosts = [];
for (let k = 0; k < 3; k++) {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  const sheet = tm({ color: 0xf4f6ff, emissive: 0x6a7a9a, transparent: true, opacity: 0.85 }), ink = toon(0x1d1d1d);
  mesh(new THREE.SphereGeometry(0.45, 16, 12), sheet, 0, 1.3, 0, g, false);
  const skirt = mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.9, 16, 1, true), sheet, 0, 0.85, 0, g, false);
  for (const s2 of [-1, 1]) mesh(new THREE.SphereGeometry(0.07, 8, 6), ink, s2 * 0.15, 1.38, 0.39, g, false).scale.set(1, 1.4, 0.5);
  mesh(new THREE.SphereGeometry(0.08, 8, 6), ink, 0, 1.18, 0.41, g, false).scale.set(1, 1.3, 0.4);
  for (const s2 of [-1, 1]) { const arm = mesh(new THREE.SphereGeometry(0.14, 8, 6), sheet, s2 * 0.5, 1.05, 0.1, g, false); arm.scale.set(0.8, 1.4, 0.8); }
  g.traverse(o => { o.userData.noOutline = true; o.castShadow = false; });
  ghosts.push({ g, mat: sheet, x: 0, z: 0, vx: 0, vz: 0, y: 0, state: 'off', next: 0, tx: 0, tz: 0, t: 0, target: null, fade: 0 });
}
function scareGhost(gh) {
  if (gh.state === 'flee') return;
  gh.state = 'flee'; gh.t = 0; G.ghostsScared++; award(5, gh.x, gh.z); popText('Eek!', gh.x, gh.z, 'big');
}
function updateGhosts(dt) {
  ghosts.forEach((gh, k) => {
    if (!G.playing || k >= (LV.ghosts || 0)) { gh.g.visible = false; gh.state = 'off'; if (!G.playing) gh.next = 0; return; }
    if (gh.state === 'off') {
      if (!gh.next) gh.next = G.t + 6 + k * 7;
      if (G.t < gh.next) return;
      const a = Math.random() * 6.28; parkClamp(Math.cos(a) * 30, Math.sin(a) * 30, 2, _gh); gh.x = _gh.x; gh.z = _gh.z;
      const r = Math.random(); gh.target = r < 0.55 ? 'me' : r < 0.85 && RV.active ? 'hank' : 'roam'; gh.state = 'float'; gh.fade = 0; gh.g.visible = true; gh.t = 0;
      if (gh.target === 'me') threatBanner('A ghost is floating to your pile!', gh, 'ghost');
    }
    let tx = gh.x, tz = gh.z, sp = 0;
    if (gh.state === 'float') {
      gh.fade = Math.min(1, gh.fade + dt * 1.5);
      if (gh.target === 'me') { tx = PILE.x; tz = PILE.z; } else if (gh.target === 'hank') { tx = RIVAL.x; tz = RIVAL.z; } else { if (!gh.rx || Math.hypot(gh.rx - gh.x, gh.rz - gh.z) < 1) { const a = Math.random() * 6.28; parkClamp(Math.cos(a) * 9, Math.sin(a) * 6, 2.5, _gh); gh.rx = _gh.x; gh.rz = _gh.z; } tx = gh.rx; tz = gh.rz; gh.t += dt; if (gh.t > 9) { gh.state = 'flee'; gh.t = 0; gh.quiet = true; } }
      sp = 1.7;
      if (gh.target !== 'roam' && Math.hypot(tx - gh.x, tz - gh.z) < 0.9) {
        gh.state = 'boo'; gh.t = 0; scatterLeaves(tx, tz, PILE.r * 0.9, 3.6);
        showBanner(gh.target === 'me' ? 'Boooo! A ghost scattered your pile!' : 'Boooo! A ghost scattered Hank\'s pile!', null, 1.8); if (gh.target === 'me') thunk();
      }
    } else if (gh.state === 'boo') {
      gh.t += dt; if (gh.t > 1.4) { gh.target = 'roam'; gh.state = 'float'; gh.t = 0; gh.rx = 0; }
    } else if (gh.state === 'flee') {
      gh.t += dt; gh.fade = Math.max(0, 1 - gh.t * 1.2); gh.y += dt * 2.5;
      if (gh.t > 1) { gh.state = 'off'; gh.g.visible = false; gh.y = 0; gh.next = G.t + (gh.quiet ? 3 : 7) + Math.random() * 5; gh.quiet = false; }
    }
    if (sp > 0) {
      const dx = tx - gh.x, dz = tz - gh.z, d = Math.hypot(dx, dz) || 1, v = Math.min(sp, d * 2);
      gh.vx = dx / d * v; gh.vz = dz / d * v; gh.x += gh.vx * dt; gh.z += gh.vz * dt; gh.g.rotation.y = Math.atan2(dx, dz);
    } else { gh.vx = gh.vz = 0; }
    gh.mat.opacity = 0.85 * gh.fade;
    gh.g.position.set(gh.x, GROUND_Y + gh.y + Math.sin(G.t * 2.4 + k) * 0.12, gh.z);
  });
}
const _gh = { x: 0, z: 0 };
function blowAtGhosts(px, pz, fx, fz, R, COS) {
  for (const gh of ghosts) {
    if (gh.state !== 'float' && gh.state !== 'boo') continue;
    const dx = gh.x - px, dz = gh.z - pz, d = Math.hypot(dx, dz);
    if (d < R * 0.8 && d > 0.01 && (dx * fx + dz * fz) / d > COS) scareGhost(gh);
  }
}

// ---------- animals that go for the piles: goats and squirrels eat leaves, monkeys throw them about ----------
const CRIT = {
  goat: { sp: 1.7, eat: 5, dur: 8, first: 7, gap: 8, rest: 8, say: 'Meeeh!', name: 'A goat' },
  monkey: { sp: 3.3, dur: 1.4, first: 6, gap: 7, rest: 7, say: 'Ook ook!', name: 'A monkey' },
  squirrel: { sp: 3.8, eat: 2.4, dur: 4.5, first: 4, gap: 4, rest: 5, say: 'Squeak!', name: 'A squirrel' },
};
const critters = [];
function critLeg(g, x, y, z, r, h, mat) { const p = new THREE.Group(); p.position.set(x, y, z); g.add(p); mesh(new THREE.CylinderGeometry(r, r * 0.85, h, 8), mat, 0, -h / 2, 0, p); return p; }
function makeCritter(kind, k) {
  const g = new THREE.Group(); g.visible = false; scene.add(g); const legs = [], ink = toon(0x1d1d1d); let head;
  if (kind === 'goat') {
    const fur = toon(k % 2 ? 0x9a6a44 : 0xf2efe6), dark = toon(k % 2 ? 0x5a3a24 : 0xb8b0a0), horn = toon(0xc9b896);
    const body = mesh(new THREE.CapsuleGeometry(0.26, 0.5, 6, 12), fur, 0, 0.62, 0, g); body.rotation.x = Math.PI / 2;
    for (const [x, z] of [[-0.14, 0.26], [0.14, -0.26], [0.14, 0.26], [-0.14, -0.26]]) legs.push(critLeg(g, x, 0.5, z, 0.05, 0.5, dark));
    head = new THREE.Group(); head.position.set(0, 0.92, 0.46); g.add(head);
    mesh(new THREE.SphereGeometry(0.17, 12, 10), fur, 0, 0, 0.04, head).scale.set(0.85, 0.95, 1.25);
    mesh(new THREE.SphereGeometry(0.09, 10, 8), dark, 0, -0.06, 0.22, head);
    for (const s of [-1, 1]) { const h = mesh(new THREE.ConeGeometry(0.04, 0.24, 6), horn, s * 0.07, 0.17, -0.04, head); h.rotation.x = -0.6; mesh(new THREE.BoxGeometry(0.16, 0.05, 0.08), fur, s * 0.18, 0.05, 0, head).rotation.z = s * -0.4; mesh(new THREE.SphereGeometry(0.025, 6, 5), ink, s * 0.08, 0.04, 0.17, head, false); }
    const beard = mesh(new THREE.ConeGeometry(0.04, 0.14, 6), dark, 0, -0.17, 0.16, head); beard.rotation.x = Math.PI;
    const tail = mesh(new THREE.ConeGeometry(0.04, 0.14, 6), fur, 0, 0.8, -0.5, g); tail.rotation.x = -0.8;
  } else if (kind === 'monkey') {
    const fur = toon(0x7a4a2a), face = toon(0xe8c49a);
    mesh(new THREE.SphereGeometry(0.26, 14, 10), fur, 0, 0.55, 0, g).scale.set(1, 1.15, 0.9);
    mesh(new THREE.SphereGeometry(0.17, 12, 10), face, 0, 0.52, 0.12, g).scale.set(1, 1.2, 0.6);
    head = new THREE.Group(); head.position.set(0, 0.98, 0.02); g.add(head);
    mesh(new THREE.SphereGeometry(0.21, 14, 12), fur, 0, 0, 0, head);
    mesh(new THREE.SphereGeometry(0.15, 12, 10), face, 0, -0.03, 0.12, head).scale.set(1.1, 0.9, 0.7);
    for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.08, 10, 8), face, s * 0.21, 0.02, 0, head).scale.set(0.5, 1, 1); mesh(new THREE.SphereGeometry(0.028, 6, 5), ink, s * 0.06, 0.04, 0.2, head, false); }
    const tail = mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 14, Math.PI * 1.4), fur, 0, 0.62, -0.34, g); tail.rotation.y = Math.PI / 2;
    for (const s of [-1, 1]) legs.push(critLeg(g, s * 0.13, 0.36, 0, 0.06, 0.36, fur));
    for (const s of [-1, 1]) legs.push(critLeg(g, s * 0.3, 0.82, 0.02, 0.05, 0.45, fur));
  } else {   // squirrel
    const fur = toon(0xc0602a), belly = toon(0xf0d8b0);
    mesh(new THREE.SphereGeometry(0.16, 12, 10), fur, 0, 0.22, 0, g).scale.set(0.9, 1, 1.3);
    mesh(new THREE.SphereGeometry(0.1, 10, 8), belly, 0, 0.2, 0.1, g).scale.set(0.9, 1.1, 0.7);
    head = new THREE.Group(); head.position.set(0, 0.38, 0.16); g.add(head);
    mesh(new THREE.SphereGeometry(0.11, 12, 10), fur, 0, 0, 0, head);
    for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(0.035, 0.09, 6), fur, s * 0.06, 0.11, -0.02, head); mesh(new THREE.SphereGeometry(0.02, 6, 5), ink, s * 0.05, 0.02, 0.09, head, false); }
    const tail = mesh(new THREE.SphereGeometry(0.15, 12, 10), fur, 0, 0.42, -0.2, g); tail.scale.set(0.8, 1.6, 0.7); tail.rotation.x = -0.35;
    for (const [x, z] of [[-0.07, 0.08], [0.08, -0.1], [0.07, 0.08], [-0.08, -0.1]]) legs.push(critLeg(g, x, 0.12, z, 0.03, 0.12, fur));
  }
  g.scale.setScalar(kind === 'squirrel' ? 1.5 : 1.15);
  return { kind, idx: k, g, legs, head, x: 0, z: 0, vx: 0, vz: 0, yaw: 0, state: 'off', next: 0, t: 0, target: null, ox: 0, oz: 0, acc: 0, ph: 0, hop: 0, via: null, ex: 0, ez: 0, pop: -9 };
}
for (const [kind, n] of [['goat', 3], ['monkey', 3], ['squirrel', 4]]) for (let k = 0; k < n; k++) critters.push(makeCritter(kind, k));
const _cr = { x: 0, z: 0 };
const critPile = c => c.target === 'me' ? PILE : c.target === 'hank' && RV.active ? RIVAL : null;
const critBusy = c => c.state === 'go' || c.state === 'act';
function critSpawn(c) {
  const K = CRIT[c.kind]; c.via = null;
  if (c.kind === 'goat' && LOC.pen) { c.x = LOC.pen[0] + (Math.random() - 0.5) * 2.4; c.z = LOC.pen[1] + (Math.random() - 0.5) * 1.2; c.via = LOC.penGate; }
  else if (c.kind === 'squirrel' && trees.length) { const t = trees[(Math.random() * trees.length) | 0]; c.x = t.x; c.z = t.z; }
  else { const a = Math.random() * 6.28; parkClamp(Math.cos(a) * 40, Math.sin(a) * 40, 1.6, _cr); c.x = _cr.x; c.z = _cr.z; }
  c.target = Math.random() < 0.6 || !RV.active ? 'me' : 'hank';
  c.state = 'go'; c.t = 0; c.g.visible = true; c.ox = (Math.random() - 0.5) * PILE.r * 0.8; c.oz = (Math.random() - 0.5) * PILE.r * 0.8;
  if (c.target === 'me') threatBanner(`${K.name} is heading for your pile!`, c, 'paw');
}
function critLeave(c, flee) {   // squirrels run back up a tree, goats back to the pen, monkeys out of the park
  c.state = flee ? 'flee' : 'leave'; c.t = 0; c.via = null; c.target = null;
  if (c.kind === 'squirrel' && trees.length) { let best = trees[0], bd = 1e9; for (const t of trees) { const d = Math.hypot(t.x - c.x, t.z - c.z) + (flee ? Math.max(0, 6 - Math.hypot(t.x - player.x, t.z - player.z)) * 3 : 0); if (d < bd) { bd = d; best = t; } } c.ex = best.x; c.ez = best.z; }
  else if (c.kind === 'goat' && LOC.pen) { c.ex = LOC.pen[0]; c.ez = LOC.pen[1]; c.via = LOC.penGate; }
  else { const a = Math.atan2(c.z - player.z, c.x - player.x); c.ex = Math.cos(a) * 40; c.ez = Math.sin(a) * 40; }
}
function eatNear(x, z, r) {
  const r2 = r * r, s0 = (Math.random() * N) | 0;
  for (let k = 0; k < N; k++) {
    const i = (s0 + k) % N; if (ST[i] !== 2 && ST[i] !== 1) continue;
    const i3 = i * 3; if (P[i3 + 1] > GROUND_Y + 0.9) continue;
    const dx = P[i3] - x, dz = P[i3 + 2] - z; if (dx * dx + dz * dz > r2) continue;
    ST[i] = 0; SW[i] = 0; leaves.setMatrixAt(i, ZERO); leaves.instanceMatrix.needsUpdate = true; if (G.playing) G.eaten += WT[i]; return true;
  }
  return false;
}
function scareCritter(c) {
  if (!critBusy(c)) return false;
  const threat = !!critPile(c); critLeave(c, true); G.critScared++; popText(CRIT[c.kind].say, c.x, c.z, 'big');
  if (threat) award(5, c.x, c.z);
  return threat;
}
function updateCritters(dt) {
  for (const c of critters) {
    const want = LV[c.kind + 's'] || 0, K = CRIT[c.kind];
    if (!G.playing || c.idx >= want) { c.g.visible = false; c.state = 'off'; if (!G.playing) c.next = 0; continue; }
    if (c.state === 'off') { if (!c.next) c.next = G.t + K.first + c.idx * K.gap; if (G.t < c.next) continue; critSpawn(c); }
    c.t += dt; let tx = c.x, tz = c.z, sp = 0;
    if (c.state === 'go') {
      const pl = critPile(c);
      if (!pl) critLeave(c, false);
      else {
        if (c.via) { tx = c.via[0]; tz = c.via[1]; if (Math.hypot(tx - c.x, tz - c.z) < 0.4) c.via = null; } else { tx = pl.x + c.ox; tz = pl.z + c.oz; }
        sp = K.sp;
        if (!c.via && Math.hypot(tx - c.x, tz - c.z) < 0.35) {
          c.state = 'act'; c.t = 0; c.acc = 0; c.hop = 1.2;
          if (c.kind === 'monkey') { scatterLeaves(pl.x, pl.z, PILE.r * 0.95, 4.4); popText(K.say, c.x, c.z, 'big'); showBanner(c.target === 'me' ? 'A monkey threw your pile everywhere!' : 'A monkey threw Hank\'s pile everywhere!', null, 1.8); if (c.target === 'me') thunk(); }
        }
      }
    }
    if (c.state === 'act') {
      const pl = critPile(c);
      if (K.eat && pl) {
        c.acc += dt * K.eat; let ate = 0;
        while (c.acc >= 1) { c.acc--; if (eatNear(c.x, c.z, 1.3)) ate++; }
        if (ate && c.target === 'me' && G.t - c.pop > 1.4) { c.pop = G.t; popText('munch', c.x, c.z, 'bad'); }
        c.hop -= dt; if (c.hop <= 0) { c.hop = 1.4; c.ox = (Math.random() - 0.5) * PILE.r; c.oz = (Math.random() - 0.5) * PILE.r; }
        tx = pl.x + c.ox; tz = pl.z + c.oz; sp = 0.7;
      }
      if (c.t > K.dur || !pl) {
        if (c.kind === 'monkey' && RV.active && Math.random() < 0.5) { c.target = c.target === 'me' ? 'hank' : 'me'; c.state = 'go'; c.t = 0; if (c.target === 'me') threatBanner('The monkey is coming for your pile!', c, 'paw'); }
        else critLeave(c, false);
      }
    } else if (c.state === 'leave' || c.state === 'flee') {
      if (c.via) { tx = c.via[0]; tz = c.via[1]; if (Math.hypot(tx - c.x, tz - c.z) < 0.4) c.via = null; } else { tx = c.ex; tz = c.ez; }
      sp = K.sp * (c.state === 'flee' ? 1.7 : 1);
      if ((!c.via && Math.hypot(tx - c.x, tz - c.z) < 0.4) || c.t > 9 || !insidePark(c.x, c.z, -1.5)) { c.state = 'off'; c.g.visible = false; c.next = G.t + K.rest + Math.random() * K.rest; }
    }
    if (sp > 0) {
      const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz) || 1, v = Math.min(sp, d * 3);
      c.vx = dx / d * v; c.vz = dz / d * v; c.x += c.vx * dt; c.z += c.vz * dt;
      if (v > 0.05) c.yaw += wrapAng(Math.atan2(dx, dz) - c.yaw) * damp(10, dt);
    } else { c.vx = c.vz = 0; }
    const spd = Math.hypot(c.vx, c.vz), a = Math.min(1, spd / 1.2); c.ph += dt * (3 + spd * (c.kind === 'squirrel' ? 6 : 4));
    c.legs.forEach((l, i) => { l.rotation.x = Math.sin(c.ph + (i % 2 ? Math.PI : 0)) * 0.7 * a; });
    if (c.head) c.head.rotation.x = c.state === 'act' && K.eat ? 0.55 + Math.sin(G.t * 9) * 0.15 : 0;
    const hopY = c.kind === 'goat' ? 0 : Math.abs(Math.sin(c.ph)) * 0.14 * a;
    c.g.position.set(c.x, GROUND_Y + hopY, c.z); c.g.rotation.y = c.yaw;
  }
}
function blowAtCritters(px, pz, fx, fz, R, COS) {
  for (const c of critters) {
    if (!critBusy(c)) continue;
    const dx = c.x - px, dz = c.z - pz, d = Math.hypot(dx, dz);
    if (d < R * 0.85 && d > 0.01 && (dx * fx + dz * fz) / d > COS) scareCritter(c);
  }
}

// ---------- the football (the schoolyard) ----------
const BALL = { on: false, x: 0, z: 0, vx: 0, vz: 0, next: 0, hitT: -9 };
{
  const g = new THREE.Group(); g.visible = false; scene.add(g); BALL.g = g;
  const b = mesh(new THREE.IcosahedronGeometry(0.26, 1), tm({ color: 0xf4f4f0, flatShading: true }), 0, 0, 0, g); BALL.mesh = b;
  for (let i = 0; i < 6; i++) { const a = i * 1.05, e = i % 2 ? 0.5 : -0.4; const d = mesh(new THREE.CircleGeometry(0.08, 5), toon(0x1d1d1d), Math.cos(a) * Math.cos(e) * 0.262, Math.sin(e) * 0.262, Math.sin(a) * Math.cos(e) * 0.262, b, false); d.lookAt(d.position.clone().multiplyScalar(2)); }
}
const _bl = { x: 0, z: 0 };
function kickBall(vx, vz) { BALL.vx = vx; BALL.vz = vz; }
function updateBall(dt) {
  BALL.on = G.playing && !!LV.ball; BALL.g.visible = BALL.on || (!G.playing && !!LOC.ballHome);
  if (!BALL.on) return;
  if (!BALL.started) { BALL.started = true; BALL.x = 0; BALL.z = 3; BALL.vx = BALL.vz = 0; BALL.next = G.t + 4; }
  // somebody always kicks it: the kids, you, Hank, and now and then a big kick from nowhere
  if (G.t > BALL.next) { const a = Math.random() * 6.28, sp = 6 + Math.random() * 4 * (LV.ball || 1); kickBall(Math.cos(a) * sp, Math.sin(a) * sp); BALL.next = G.t + 4.5 + Math.random() * 3 / (LV.ball || 1); }
  for (const c of kids) if (c.g.visible && Math.hypot(c.x - BALL.x, c.z - BALL.z) < 0.7) { const a = Math.random() * 6.28; kickBall(Math.cos(a) * 7, Math.sin(a) * 7); BALL.next = G.t + 4; }
  const pdx = BALL.x - player.x, pdz = BALL.z - player.z, pd = Math.hypot(pdx, pdz);
  if (pd < 0.65 && pd > 1e-3) { const sp = Math.max(3, Math.hypot(player.vx, player.vz) * 1.6 + (RIDE.on ? 3 : 0)); kickBall(pdx / pd * sp, pdz / pd * sp); }
  if (RV.active && Math.hypot(BALL.x - RV.x, BALL.z - RV.z) < 0.65) { const dx = BALL.x - RV.x, dz = BALL.z - RV.z, d = Math.hypot(dx, dz) || 1; kickBall(dx / d * 5, dz / d * 5); }
  if (player.blowing) {
    const dx = BALL.x - player.x, dz = BALL.z - player.z, d = Math.hypot(dx, dz);
    if (d < TURBO_R && d > 0.1 && (dx * player.fx + dz * player.fz) / d > TURBO_COS) { const f = 9 * (1 - d / TURBO_R) * dt; BALL.vx += player.fx * f * 4; BALL.vz += player.fz * f * 4; }
  }
  const fr = Math.exp(-dt * 0.9); BALL.vx *= fr; BALL.vz *= fr;
  let nx = BALL.x + BALL.vx * dt, nz = BALL.z + BALL.vz * dt;
  if (parkClamp(nx, nz, 1.3, _bl)) { const ix = _bl.x - nx, iz = _bl.z - nz, il = Math.hypot(ix, iz) || 1, vn = (BALL.vx * ix + BALL.vz * iz) / il; if (vn < 0) { BALL.vx -= 1.7 * vn * ix / il; BALL.vz -= 1.7 * vn * iz / il; } nx = _bl.x; nz = _bl.z; }
  for (const o of obstacles) { const dx = nx - o.x, dz = nz - o.z, rr = o.r * 0.8 + 0.26, d = Math.hypot(dx, dz); if (d < rr && d > 1e-3) { nx = o.x + dx / d * rr; nz = o.z + dz / d * rr; const vn = (BALL.vx * dx + BALL.vz * dz) / d; if (vn < 0) { BALL.vx -= 1.7 * vn * dx / d; BALL.vz -= 1.7 * vn * dz / d; } } }
  const sp = Math.hypot(BALL.vx, BALL.vz);
  if (BORDER.lvl >= 2) {   // the net round your tarp: the ball bounces off
    const dx = nx - PILE.x, dz = nz - PILE.z, d = Math.hypot(dx, dz), rr = PILE.r + 0.3;
    if (d < rr && d > 1e-3) { nx = PILE.x + dx / d * rr; nz = PILE.z + dz / d * rr; const vn = (BALL.vx * dx + BALL.vz * dz) / d; if (vn < 0) { BALL.vx -= 1.6 * vn * dx / d; BALL.vz -= 1.6 * vn * dz / d; if (-vn > 2 && BORDER.mesh) BORDER.wob = 1; } }
  }
  if (sp > 1.5 && Math.hypot(nx - PILE.x, nz - PILE.z) < PILE.r && G.t - BALL.hitT > 1.2) { BALL.hitT = G.t; G.ballHits++; scatterLeaves(nx, nz, 1.4, 2.6); showBanner('The ball flew right through your pile!', null, 1.6); }
  if (sp > 1.5 && RV.active && Math.hypot(nx - RIVAL.x, nz - RIVAL.z) < RIVAL.r && G.t - (BALL.hitR || -9) > 1.2) { BALL.hitR = G.t; scatterLeaves(nx, nz, 1.4, 2.6); }
  const ax = BALL.vz, az = -BALL.vx; if (sp > 0.01) BALL.mesh.rotateOnWorldAxis(new THREE.Vector3(ax / sp, 0, az / sp), sp * dt / 0.26);
  BALL.x = nx; BALL.z = nz; BALL.g.position.set(nx, GROUND_Y + 0.26, nz);
}

// ---------- loose stuff lying around that you can blow away (just for fun) ----------
const LOOSE = [];
const LOOSE_KIND = {
  cone:    { r: 0.22, m: 1.0, c: 0.28, lie: 0.17, tip: 2.4 },
  ball:    { r: 0.3,  m: 0.3, c: 0.3,  roll: 1, lift: 0.5 },
  bucket:  { r: 0.21, m: 0.6, c: 0.2,  lie: 0.2, tip: 1.8 },
  hat:     { r: 0.27, m: 0.22, c: 0.1, lift: 1.4, spin: 1 },
  box:     { r: 0.32, m: 0.7, c: 0.24, lie: 0.26, tip: 2.6, lift: 0.25 },
  chair:   { r: 0.38, m: 1.3, c: 0.42, lie: 0.3, tip: 2.8 },
  gnome:   { r: 0.2,  m: 1.7, c: 0.36, lie: 0.17, tip: 2.6 },
  pumpkin: { r: 0.32, m: 1.6, c: 0.26, roll: 1 },
  chicken: { r: 0.2,  m: 0.5, c: 0.26, alive: 1 },
  branch:  { r: 0.42, m: 2.4, c: 0.1, lie: 0.1, tip: 99 },
};
const LOOSE_SETS = {
  park: ['ball', 'cone', 'hat'], market: ['box', 'box', 'cone'], house: ['gnome', 'ball', 'chair'], ruin: ['bucket', 'gnome', 'hat'],
  golf: ['hat', 'cone', 'chair'], school: ['ball', 'cone', 'cone'], farm: ['chicken', 'chicken', 'chicken'], zoo: ['ball', 'hat', 'box'],
  tree: ['bucket', 'hat'], pumpkin: ['pumpkin', 'pumpkin', 'hat'],
};
function buildLoose(kind, k) {
  const K0 = LOOSE_KIND[kind], S = K0.alive ? 1.15 : 1.3, K = { ...K0, r: K0.r * S, c: K0.c * S, lie: (K0.lie || 0) * S };
  const g = new THREE.Group(), body = new THREE.Group(), o = new THREE.Group(); scene.add(g); g.add(body); body.add(o); o.position.y = -K0.c; body.scale.setScalar(S);
  const ink = toon(0x1d1d1d);
  if (kind === 'cone') {
    mesh(new THREE.BoxGeometry(0.4, 0.05, 0.4), toon(0xf06a1e), 0, 0.025, 0, o); mesh(new THREE.ConeGeometry(0.17, 0.52, 12), toon(0xf06a1e), 0, 0.3, 0, o);
    mesh(new THREE.CylinderGeometry(0.085, 0.115, 0.1, 12), toon(0xf6f4ee), 0, 0.3, 0, o, false);
  } else if (kind === 'ball') {
    const cols = [0xe0483a, 0xf6f4ee, 0xf5c842, 0xf6f4ee, 0x3b7bd6, 0xf6f4ee];
    for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(0.3, 6, 10, i * Math.PI / 3, Math.PI / 3), toon(cols[(i + k) % 6]), 0, 0.3, 0, o);
  } else if (kind === 'bucket') {
    const col = toon([0x3b7bd6, 0xe0483a, 0xf5c842, 0x4aa85a][k % 4]);
    mesh(new THREE.CylinderGeometry(0.21, 0.15, 0.38, 14), col, 0, 0.19, 0, o); mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 14), toon(0x2a3a4a), 0, 0.381, 0, o, false);
    const h = mesh(new THREE.TorusGeometry(0.2, 0.012, 4, 16, Math.PI), ink, 0, 0.38, 0, o, false); h.rotation.y = Math.PI / 2;
  } else if (kind === 'hat') {
    if (LOC.night) { mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 18), toon(0x2a2236), 0, 0.015, 0, o); const c = mesh(new THREE.ConeGeometry(0.15, 0.5, 12), toon(0x2a2236), 0, 0.27, 0, o); c.rotation.z = 0.15;
      mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.05, 12), toon(0x8a4ad6), 0, 0.06, 0, o, false); }
    else { mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 18), toon(0xe6cc7a), 0, 0.015, 0, o); mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.17, 14), toon(0xe6cc7a), 0, 0.11, 0, o);
      mesh(new THREE.CylinderGeometry(0.163, 0.163, 0.045, 14), toon(0xd04a3a), 0, 0.05, 0, o, false); }
  } else if (kind === 'box') {
    mesh(new THREE.BoxGeometry(0.56, 0.46, 0.5), toon(0xc89a5e), 0, 0.23, 0, o); mesh(new THREE.BoxGeometry(0.1, 0.005, 0.51), toon(0xe8d6a8), 0, 0.462, 0, o, false);
    mesh(new THREE.BoxGeometry(0.22, 0.12, 0.005), toon(0xf6f4ee), 0.1, 0.25, 0.252, o, false);
  } else if (kind === 'chair') {
    const w = toon(k % 2 ? 0xf2f0ea : 0x3d8a4a);
    mesh(new THREE.BoxGeometry(0.5, 0.05, 0.48), w, 0, 0.42, 0, o); const b = mesh(new THREE.BoxGeometry(0.5, 0.46, 0.05), w, 0, 0.66, -0.24, o); b.rotation.x = -0.12;
    for (const sx of [-1, 1]) { for (const sz of [-1, 1]) mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6), w, sx * 0.22, 0.21, sz * 0.2, o); mesh(new THREE.BoxGeometry(0.04, 0.04, 0.4), w, sx * 0.25, 0.6, 0, o); }
  } else if (kind === 'gnome') {
    mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.06, 12), toon(0x6b4226), 0, 0.03, 0, o); mesh(new THREE.CylinderGeometry(0.12, 0.17, 0.3, 12), toon(0x3b5bd6), 0, 0.21, 0, o);
    mesh(new THREE.SphereGeometry(0.1, 10, 8), toon(0xf2c29b), 0, 0.42, 0, o); const bd = mesh(new THREE.ConeGeometry(0.09, 0.2, 10), toon(0xf6f4ee), 0, 0.33, 0.06, o); bd.rotation.x = Math.PI;
    mesh(new THREE.ConeGeometry(0.12, 0.3, 12), toon(0xe0483a), 0, 0.62, 0, o); mesh(new THREE.SphereGeometry(0.025, 6, 5), toon(0xe8a8a0), 0, 0.43, 0.1, o, false);
  } else if (kind === 'pumpkin') {
    const p = mesh(new THREE.SphereGeometry(0.32, 14, 10), toon(0xe8782a), 0, 0.26, 0, o); p.scale.y = 0.8; mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.12, 6), toon(0x4a6e30), 0, 0.53, 0, o);
    const glow = new THREE.MeshBasicMaterial({ color: 0xffc040 });
    for (const sx of [-1, 1]) mesh(new THREE.ConeGeometry(0.05, 0.07, 3), glow, sx * 0.1, 0.32, 0.28, o, false).rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.18, 0.035, 0.02), glow, 0, 0.18, 0.3, o, false);
  } else if (kind === 'branch') {
    const bark = toon(0x6a4a34), lf = [0xd18a32, 0xc74a2c, 0xeab040, 0xa3ab42];
    const m = mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.4, 6), bark, 0, 0.08, 0, o); m.rotation.z = Math.PI / 2;
    for (const [x, a, l] of [[0.25, 0.7, 0.6], [-0.2, -0.8, 0.5], [0.5, -0.5, 0.4]]) { const t = mesh(new THREE.CylinderGeometry(0.025, 0.04, l, 5), bark, x + Math.sin(a) * l / 2, 0.08, Math.cos(a) * l / 2 * 0.6, o); t.rotation.set(Math.PI / 2, 0, -a); mesh(new THREE.SphereGeometry(0.16, 6, 5), toon(lf[(k + x * 10 | 0) & 3]), x + Math.sin(a) * l, 0.12, Math.cos(a) * l * 0.6, o).scale.y = 0.5; }
  } else if (kind === 'chicken') {
    const wh = toon(k % 2 ? 0xf6f2ea : 0xb8743a), red = toon(0xe0483a), yel = toon(0xf0a020);
    for (const sx of [-1, 1]) mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 4), yel, sx * 0.06, 0.07, 0, o, false);
    const b = mesh(new THREE.SphereGeometry(0.16, 10, 8), wh, 0, 0.25, 0, o); b.scale.set(1, 0.85, 1.25);
    const tail = mesh(new THREE.ConeGeometry(0.08, 0.16, 6), wh, 0, 0.36, -0.17, o); tail.rotation.x = -0.6;
    const head = new THREE.Group(); head.position.set(0, 0.4, 0.14); o.add(head);
    mesh(new THREE.SphereGeometry(0.085, 10, 8), wh, 0, 0, 0, head); mesh(new THREE.BoxGeometry(0.025, 0.06, 0.08), red, 0, 0.09, 0, head, false);
    const bk = mesh(new THREE.ConeGeometry(0.025, 0.07, 5), yel, 0, -0.01, 0.1, head, false); bk.rotation.x = Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.02, 6, 5), red, 0, -0.06, 0.07, head, false);
    for (const sx of [-1, 1]) mesh(new THREE.SphereGeometry(0.014, 5, 4), ink, sx * 0.06, 0.02, 0.06, head, false);
    const wings = []; for (const sx of [-1, 1]) { const w = new THREE.Group(); w.position.set(sx * 0.15, 0.3, 0); o.add(w); const m = mesh(new THREE.SphereGeometry(0.1, 8, 6), wh, sx * 0.02, -0.04, 0, w); m.scale.set(0.25, 0.7, 1.1); wings.push(w); }
    g.userData = { head, wings };
  }
  return { kind, K, g, body, x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, yaw: 0, tipped: 0, tipLeft: 0, tax: new THREE.Vector3(), flee: 0, tx: 0, tz: 0, next: 0, bawk: -9, flap: 0, hit: -9 };
}
for (const [k, kind] of (LOOSE_SETS[LOC.icon] || []).entries()) LOOSE.push(buildLoose(kind, k));
function resetLoose() {
  const placed = [];
  for (const p of LOOSE) {
    p.on = !p.lv || !!p.lv[levelIdx % 3]; p.g.visible = p.on; if (!p.on) { p.x = p.z = 999; continue; }
    let x = -4, z = 4;
    for (let t = 0; t < 80; t++) {
      const a = (Math.random() * 2 - 1) * PA, b = (Math.random() * 2 - 1) * PB;
      if (!layoutOK(a, b, 0.2) || Math.hypot(a - RIVAL.x, b - RIVAL.z) < RIVAL.r + 1.2 || obstacles.some(o => Math.hypot(a - o.x, b - o.z) < o.r + 0.7) || placed.some(q => Math.hypot(a - q[0], b - q[1]) < 2.2)) continue;
      x = a; z = b; break;
    }
    placed.push([x, z]);
    Object.assign(p, { x, z, y: 0, vx: 0, vz: 0, vy: 0, yaw: Math.random() * 6.28, tipped: 0, tipLeft: 0, flee: 0, next: 0, tx: x, tz: z, hit: -9 });
    p.body.quaternion.setFromEuler(new THREE.Euler(0, p.yaw, 0)); p.g.position.set(x, GROUND_Y + p.K.c, z);
  }
}
resetLoose();
const _lo = { x: 0, z: 0 }, _ax = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
function bawk() {
  if (!audio) return; const ctx = audio.ctx, t = ctx.currentTime;
  for (let k = 0; k < 3; k++) { const o = ctx.createOscillator(), g = ctx.createGain(), t0 = t + k * 0.09; o.type = 'sawtooth';
    o.frequency.setValueAtTime(k === 2 ? 1300 : 900, t0); o.frequency.exponentialRampToValueAtTime(k === 2 ? 700 : 600, t0 + 0.07);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08); o.connect(g).connect(audio.out); o.start(t0); o.stop(t0 + 0.1); }
}
function shove(p, sx, sz, sr, svx, svz, min) {   // something solid walks or drives into it
  const dx = p.x - sx, dz = p.z - sz, d = Math.hypot(dx, dz), rr = p.K.r + sr;
  if (d >= rr || d < 1e-3 || p.y > 0.5) return false;
  p.x = sx + dx / d * rr; p.z = sz + dz / d * rr;
  const sp = Math.max(min, Math.hypot(svx, svz) * 1.3) / Math.sqrt(p.K.m), vn = p.vx * dx / d + p.vz * dz / d;
  if (vn < sp) { p.vx += dx / d * (sp - vn); p.vz += dz / d * (sp - vn); if (!p.K.roll && !p.K.alive) p.vy = Math.max(p.vy, 0.8); }
  return true;
}
function updateLoose(dt, blowing, nx, nz, fx, fz, bR, bCos, bF, kickers) {
  for (const f of AMB0) f(dt, G.t);
  for (const p of LOOSE) {
    if (!p.on) continue;
    const K = p.K; let force = 0;
    if (blowing) { const dx = p.x - nx, dz = p.z - nz, d = Math.hypot(dx, dz);
      if (d < bR && d > 0.01 && (dx * fx + dz * fz) / d > bCos) { const f = bF * 0.42 * (1 - d / bR) / K.m; p.vx += fx * f * dt; p.vz += fz * f * dt; force = f; if (G.playing && p.hit < G.t - 2 && f > 18) { p.hit = G.t; G.propHits = (G.propHits || 0) + 1; } } }
    if (RV.active && RV.blowing && G.playing) { const rnx = RV.x + RV.fx * 0.6, rnz = RV.z + RV.fz * 0.6, dx = p.x - rnx, dz = p.z - rnz, d = Math.hypot(dx, dz);
      if (d < 6 && d > 0.01 && (dx * RV.fx + dz * RV.fz) / d > 0.85) { const f = 40 * 0.42 * (1 - d / 6) / K.m; p.vx += RV.fx * f * dt; p.vz += RV.fz * f * dt; force = Math.max(force, f); } }
    if (K.lift && force > 6 && p.y < 1.4) p.vy = Math.min(p.vy + force * K.lift * 0.5 * dt, 4);
    // bumped by people, dogs, carts and buggies
    let bumped = shove(p, player.x, player.z, RIDE.on ? 0.95 : 0.38, player.vx, player.vz, 1.6);
    if (RIDE.owned && !RIDE.on) bumped = shove(p, RIDE.x, RIDE.z, 0.8, 0, 0, 0.6) || bumped;
    if (RV.active) bumped = shove(p, RV.x, RV.z, 0.4, RV.vx, RV.vz, 1.6) || bumped;
    for (const B of [BUG, HBUG]) if (B.active) bumped = shove(p, B.x, B.z, 0.95, Math.sin(B.yaw) * B.v, Math.cos(B.yaw) * B.v, 2) || bumped;
    for (const d of dogs) if (d.active) bumped = shove(p, d.x, d.z, 0.35, d.vx, d.vz, 1.4) || bumped;
    for (const c of kids) if (c.g.visible) bumped = shove(p, c.x, c.z, 0.3, c.vx || 0, c.vz || 0, 1.4) || bumped;
    // chickens have a mind of their own
    if (K.alive) {
      if ((force > 7 || bumped) && p.flee < 0.4) { p.flee = 1.6; p.vy = Math.max(p.vy, 2.6); const a = Math.atan2(p.vx, p.vz) + (Math.random() - 0.5); p.tx = p.x + Math.sin(a) * 6; p.tz = p.z + Math.cos(a) * 6;
        if (G.t - p.bawk > 1.4) { p.bawk = G.t; popText(pick(['Bawk!', 'Bok bok!', 'BAWK!']), p.x, p.z); bawk(); } }
      p.flee = Math.max(0, p.flee - dt);
      if (G.t > p.next || Math.hypot(p.tx - p.x, p.tz - p.z) < 0.3) { p.next = G.t + 1.5 + Math.random() * 3; for (let t = 0; t < 8; t++) { const a = Math.random() * 6.28, r = 1 + Math.random() * 3, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (insidePark(x, z, 1.8) && !(WATER && WATER.dist(x, z) < WATER.w / 2 + 0.6)) { p.tx = x; p.tz = z; break; } } if (!p.flee && Math.random() < 0.4) { p.tx = p.x; p.tz = p.z; } }
      const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz), sp = p.flee ? 3.6 : d > 0.3 ? 0.9 : 0;
      if (p.y < 0.05 && force < 7) { const k = Math.min(1, dt * 5); p.vx += ((d > 0.01 ? dx / d * sp : 0) - p.vx) * k; p.vz += ((d > 0.01 ? dz / d * sp : 0) - p.vz) * k; }
    }
    // gravity, friction, the hedge, trees and walls
    p.vy -= (K.spin && p.vy < 0 ? 4 : 12) * dt; p.y += p.vy * dt; if (p.y < 0) { p.y = 0; p.vy = p.vy < -2 ? -p.vy * 0.35 : 0; }
    const floating = WATER && p.y < 0.2 && WATER.inWater(p.x, p.z) && !K.alive;
    const fr = Math.exp(-dt * (p.y > 0.05 ? 0.4 : floating ? 1.2 : K.roll || p.tipped ? 1.1 : 3.2)); p.vx *= fr; p.vz *= fr;
    let x = p.x + p.vx * dt, z = p.z + p.vz * dt;
    if (K.alive && WATER && WATER.inWater(x, z)) { x = p.x; z = p.z; p.vx *= -0.3; p.vz *= -0.3; p.tx = p.x; p.tz = p.z; }
    if (parkClamp(x, z, 1.35, _lo)) { const ix = _lo.x - x, iz = _lo.z - z, il = Math.hypot(ix, iz) || 1, vn = (p.vx * ix + p.vz * iz) / il; if (vn < 0) { p.vx -= 1.6 * vn * ix / il; p.vz -= 1.6 * vn * iz / il; } x = _lo.x; z = _lo.z; }
    for (const o of obstacles) { const dx = x - o.x, dz = z - o.z, rr = o.r * 0.8 + K.r, d = Math.hypot(dx, dz); if (d < rr && d > 1e-3 && p.y < (o.h || 3)) { x = o.x + dx / d * rr; z = o.z + dz / d * rr; const vn = (p.vx * dx + p.vz * dz) / d; if (vn < 0) { p.vx -= 1.5 * vn * dx / d; p.vz -= 1.5 * vn * dz / d; } } }
    p.x = x; p.z = z;
  }
  // they bump into each other
  for (let i = 0; i < LOOSE.length; i++) for (let j = i + 1; j < LOOSE.length; j++) {
    const a = LOOSE[i], b = LOOSE[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), rr = a.K.r + b.K.r;
    if (d >= rr || d < 1e-4 || Math.abs(a.y - b.y) > 0.5) continue;
    const nx2 = dx / d, nz2 = dz / d, ov = (rr - d) / 2; a.x -= nx2 * ov; a.z -= nz2 * ov; b.x += nx2 * ov; b.z += nz2 * ov;
    const rv = (b.vx - a.vx) * nx2 + (b.vz - a.vz) * nz2; if (rv < 0) { const ma = a.K.m, mb = b.K.m, j2 = -1.6 * rv / (1 / ma + 1 / mb); a.vx -= j2 / ma * nx2; a.vz -= j2 / ma * nz2; b.vx += j2 / mb * nx2; b.vz += j2 / mb * nz2; }
  }
  // looks: tip over, roll, tumble, flap
  for (const p of LOOSE) {
    if (!p.on) continue;
    const K = p.K, sp = Math.hypot(p.vx, p.vz);
    if (K.alive) {
      if (sp > 0.2) p.yaw = Math.atan2(p.vx, p.vz);
      p.body.quaternion.setFromAxisAngle(_up, p.yaw); p.flap += dt * (p.flee || p.y > 0.05 ? 30 : 0);
      const ud = p.g.userData, peck = !p.flee && sp < 0.2 ? Math.max(0, Math.sin(G.t * 3 + p.x)) : 0;
      ud.head.position.set(0, 0.4 - peck * 0.18, 0.14 + peck * 0.08); ud.wings.forEach((w, s) => { w.rotation.z = (s ? -1 : 1) * (p.flee || p.y > 0.05 ? 0.3 + Math.sin(p.flap) * 0.7 : 0); });
      p.g.position.set(p.x, GROUND_Y + K.c + p.y + (sp > 0.5 && p.y < 0.05 ? Math.abs(Math.sin(G.t * 14)) * 0.04 : 0), p.z); continue;
    }
    if (!K.roll && !p.tipped && sp > K.tip / Math.sqrt(K.m)) { p.tipped = 1; p.tipLeft = Math.PI / 2; p.tax.set(p.vz / sp, 0, -p.vx / sp);
      if (p.kind === 'gnome' && G.playing && G.t - (G.gnomeT || -9) > 4) { G.gnomeT = G.t; popText(pick(['poor gnome!', 'oops!', 'timber!']), p.x, p.z); } }
    if (p.tipLeft > 0) { const a = Math.min(p.tipLeft, dt * 9); p.tipLeft -= a; p.body.rotateOnWorldAxis(p.tax, a); }
    if ((K.roll || p.tipped) && sp > 0.05 && p.y < 0.1) { _ax.set(p.vz / sp, 0, -p.vx / sp); p.body.rotateOnWorldAxis(_ax, sp * dt / (K.roll ? K.c : K.lie) * (p.kind === 'box' ? 0.35 : 1)); }
    if (K.spin && p.y > 0.05) p.body.rotateOnWorldAxis(_up, dt * 9);
    const lift = p.tipped ? K.c + (K.lie - K.c) * (1 - p.tipLeft / (Math.PI / 2)) : K.c;
    const floating = WATER && p.y < 0.2 && WATER.inWater(p.x, p.z);
    p.g.position.set(p.x, GROUND_Y + lift + p.y + (floating ? -0.08 + Math.sin(G.t * 3 + p.x) * 0.03 : 0), p.z);
    if (sp > 1.4 && p.y < 0.5) kickers.push(p);
  }
}


// ---------- each place has its own rule ----------
const STORM = LOCI === 1, RAIN = LOCI === 2;
const ruleSvg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ruleLine = i => { const l = locOf(i);
  return l === 1 ? ruleSvg('<path d="M3 8h11a3 3 0 1 0-3-3M3 13h16a3 3 0 1 1-3 3M3 18h7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>') + 'Gusts clear open tarps'
    : l === 2 ? ruleSvg('<path d="M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" fill="currentColor"/>') + 'Wet leaves: suck them up' : ''; };

// half way through, a big pile comes down in the middle: you and Hank both want it
const BIG_AT = 25, BIG = { x: 0, z: 0, warned: false, done: false, until: 0 };
const bigMark = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.75, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }));
bigMark.rotation.x = -Math.PI / 2; bigMark.visible = false; bigMark.renderOrder = 4; bigMark.userData.noOutline = true; scene.add(bigMark);
function bigSpot() {
  for (let r = 0; r < 10; r += 0.8) for (let a = 0; a < 6.28; a += 0.7) {
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x - PILE.x, z - PILE.z) < PILE.r + 3 || Math.hypot(x - RIVAL.x, z - RIVAL.z) < RIVAL.r + 3) continue;
    if (!insidePark(x, z, 2.5) || (WATER && WATER.inWater(x, z)) || !navFree(x, z) || !navFree(x + 1.5, z) || !navFree(x - 1.5, z)) continue;
    return [x, z];
  }
  return [0, 0];
}
function resetBigPile() { BIG.warned = BIG.done = false; BIG.until = 0; bigMark.visible = false; }
function dropBigPile() {
  let left = 130;
  const place = i => { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 1.9; P[i * 3] = BIG.x + Math.cos(a) * r; P[i * 3 + 1] = GROUND_Y + 2.5 + Math.random() * 5; P[i * 3 + 2] = BIG.z + Math.sin(a) * r; V[i * 3] = V[i * 3 + 2] = 0; V[i * 3 + 1] = -1; ST[i] = 1; SETTLED[i] = 0; HIT[i] = 0; left--; };
  while (left > 0 && reservePtr < N) place(reservePtr++);
  // the trees are bare: take far-off leaves instead (never off a tarp)
  for (let i = 0; i < N && left > 0; i++) if (ST[i] === 2 && Math.hypot(P[i * 3] - BIG.x, P[i * 3 + 2] - BIG.z) > 9 && Math.hypot(P[i * 3] - PILE.x, P[i * 3 + 2] - PILE.z) > PILE.r + 1 && Math.hypot(P[i * 3] - RIVAL.x, P[i * 3 + 2] - RIVAL.z) > RIVAL.r + 1) place(i);
}
function updateBigPile() {
  if (!G.playing || !RV.active) { bigMark.visible = false; return; }
  const el = ROUND - G.timeLeft;
  if (!BIG.warned && el >= BIG_AT - 3) { BIG.warned = true; [BIG.x, BIG.z] = bigSpot(); BIG.until = G.t + 9; bigMark.position.set(BIG.x, GROUND_Y + 0.08, BIG.z); showBanner('A big pile is coming! Get there first', null, 2.6); if (audio) jingle([4, 4, 9], 0.14, 0.06); }
  if (BIG.warned && !BIG.done && el >= BIG_AT) { BIG.done = true; dropBigPile(); RV.rush = G.t + 7; RV.retarget = 0; if (RV.state === 'push') { RV.state = 'seek'; RV.blowing = false; } G.shake = Math.max(G.shake || 0, 0.15); thunk(); }
  bigMark.visible = BIG.warned && G.t < BIG.until; if (bigMark.visible) bigMark.scale.setScalar(1 + Math.sin(G.t * 8) * 0.07);
}

// rain: short falling streaks around the camera
let rain = null;
if (RAIN) {
  const n = 420, pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) { const x = (Math.random() - 0.5) * 46, y = Math.random() * 16, z = (Math.random() - 0.5) * 40; pos.set([x, y, z, x + 0.08, y + 0.55, z], i * 6); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.4, depthWrite: false })); rain.frustumCulled = false; rain.userData.noOutline = true; scene.add(rain);
}
function updateRain(dt) {
  if (!rain) return; const a = rain.geometry.attributes.position, p = a.array;
  for (let i = 0; i < p.length; i += 6) { p[i + 1] -= dt * 13; p[i + 4] -= dt * 13; if (p[i + 1] < 0) { const x = camTarget.x + (Math.random() - 0.5) * 46, z = camTarget.z + (Math.random() - 0.5) * 40, y = 14 + Math.random() * 3; p.set([x, y, z, x + 0.08, y + 0.55, z], i); } }
  a.needsUpdate = true;
}

// ---------- music: a soft little tune that picks up speed in the last 15 seconds ----------
const MUSIC_KEY = 'leafstorm-music';
let musicOn = true; try { musicOn = localStorage.getItem(MUSIC_KEY) !== 'off'; } catch (e) { }
const BASS = [0, 0, 5, 5, 3, 3, 7, 5], TUNE = [0, null, 7, 4, null, 9, 7, null, 4, null, 2, 4, null, 7, null, null, 5, null, 9, 12, null, 9, 7, null, 4, null, 7, 2, null, 0, null, null];
const MUS = { next: 0, step: 0 };
function tone(f, t, vol, len, type) {
  const ctx = audio.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(audio.out); o.start(t); o.stop(t + len + 0.05);
}
function updateMusic() {
  if (!audio || !musicOn || !G.playing || G.paused) { MUS.next = 0; return; }
  const now = audio.ctx.currentTime, hurry = G.timeLeft <= FINALE, beat = 60 / (hurry ? 138 : 98) / 2;
  if (MUS.next < now) { MUS.next = now + 0.05; MUS.step = 0; }
  while (MUS.next < now + 0.3) {
    const s = MUS.step++, t = MUS.next, semi = n => 261.63 * Math.pow(2, n / 12), note = TUNE[s % TUNE.length];
    if (s % 2 === 0) tone(semi(BASS[(s >> 2) % BASS.length] - 12), t, hurry ? 0.04 : 0.03, beat * 1.7, 'triangle');
    if (note !== null) tone(semi(note), t, 0.018, beat * 2.2, 'sine');
    if (hurry && s % 2) tone(semi(24), t, 0.006, 0.05, 'square');
    MUS.next += beat;
  }
}
const musicLabel = () => { $('musicBtn').textContent = `Music: ${musicOn ? 'on' : 'off'}`; };
$('musicBtn').addEventListener('click', () => { musicOn = !musicOn; try { localStorage.setItem(MUSIC_KEY, musicOn ? 'on' : 'off'); } catch (e) { } musicLabel(); });
musicLabel();

// ---------- a big delivery: a soft woosh and a rising tone ----------
const LOAD = { n: 0, t: -9, said: -9 };
function bigDelivery(n) {
  if (G.t - LOAD.t > 0.7) LOAD.n = 0;
  LOAD.n += n; LOAD.t = G.t;
  if (LOAD.n < 25 || G.t - LOAD.said < 4 || !audio) return;
  LOAD.said = G.t;
  const ctx = audio.ctx, t = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = audio.rs.buffer; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3200, t + 0.45);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  src.connect(f).connect(g).connect(audio.out); src.start(t); src.stop(t + 0.65);
  [0, 4, 7, 12].forEach((s, k) => tone(523.25 * Math.pow(2, s / 12), t + 0.08 + k * 0.07, 0.035, 0.25, 'sine'));
  popText('Big load!', PILE.x, PILE.z - 1.4, 'bonus');
}

// ---------- the daily challenge: one level with a twist, a new one every day, and your own score to beat ----------
const DAILY_KEY = 'leafstorm-daily', DAILY_COINS = 50;
const TWISTS = [{ k: 'quiet', text: 'No honking today' }, { k: 'fast', text: 'Hank had a big breakfast: he is faster' }, { k: 'gusty', text: 'A very windy day' }];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let daily = {}; try { daily = JSON.parse(localStorage.getItem(DAILY_KEY) || '{}') || {}; } catch (e) { }
const saveDaily = () => { try { localStorage.setItem(DAILY_KEY, JSON.stringify(daily)); } catch (e) { } };
function dailyToday() {
  if (daily.day !== today() || daily.lvl < 0) {   // (a new player has no level with Hank yet: look again later)
    let h = 0; for (const c of today()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const open = LEVELS.map((_, i) => i).filter(i => unlocked(season, i) && LEVELS[i].rival);
    daily = { day: today(), lvl: open.length ? open[h % open.length] : -1, twist: TWISTS[(h >>> 5) % TWISTS.length].k, best: 0, won: false, streak: daily.streak || 0, lastWin: daily.lastWin || '', go: false };
    saveDaily();
  }
  return daily;
}
const dailyOn = () => daily.go && daily.day === today() && daily.lvl === levelIdx;
const dailyTwist = () => G.daily ? daily.twist : '';
const dailyEnd = go => { if (daily.go !== go) { daily.go = go; saveDaily(); } };
function dailyMenu() {
  const d = dailyToday(), b = $('dailyBtn');
  b.hidden = d.lvl < 0; b.innerHTML = d.won ? 'Daily ✓' : 'Daily';
  b.setAttribute('aria-label', `Daily challenge${d.won ? ', done' : ''}`);
}
$('dailyBtn').addEventListener('click', () => { const d = dailyToday(); if (d.lvl < 0) return; dailyEnd(true); if (locOf(d.lvl) === LOCI) { levelIdx = d.lvl; renderMenu(); } else travel(d.lvl); });
const dailyLine = () => `Daily: ${TWISTS.find(t => t.k === daily.twist).text}${daily.best ? ` · beat your ${daily.best}` : ''}${daily.streak > 1 ? ` · ${daily.streak} days in a row` : ''}`;
// after a daily round: keep the best score of the day, pay the first win, count the days in a row
function dailyResult(sc, won) {
  if (!G.daily) return '';
  const before = daily.best || 0; daily.best = Math.max(before, sc);
  let line = before ? (sc > before ? `Daily best! +${sc - before}` : `Daily best today: ${before}`) : `Daily score: ${sc}`;
  if (won && !daily.won) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    daily.streak = daily.lastWin === `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}` ? (daily.streak || 0) + 1 : 1; daily.lastWin = daily.day; daily.won = true;
    progress[season].coins = (progress[season].coins || 0) + DAILY_COINS;
    line = `Daily won: +${DAILY_COINS} coins${daily.streak > 1 ? ` · ${daily.streak} days in a row` : ''}`;
  }
  saveDaily(); return line;
}

// one line that says why Hank won
function whyLost(sc) {
  if (G.raided >= 20) return `Hank took ${G.raided} leaves off your tarp. Guard it`;
  if (RV.score - sc <= Math.max(15, RV.score * 0.15)) return `So close: ${RV.score - sc + 1} more leaves would have done it`;
  if (G.eaten >= 20) return `Animals ate ${G.eaten} of your leaves. Chase them off`;
  if (G.lost >= 30) return `${G.lost} leaves went in the water. Keep clear of the edge`;
  if (LV.suck && G.src[2] < 25) return 'Suck up a full bag and shoot it home';
  if (LV.horn && !G.hornsUsed) return 'Honk next to a loaded Hank: he drops it all';
  if (!G.stolen) return 'Steal from Hank: suck leaves off the red tarp';
  return 'Fetch the big piles first, then tidy up';
}

// ---------- warnings: an icon that follows whoever is after your pile, pinned to the screen edge when they are out of view ----------
const MARK_ICONS = {
  dog: '<path d="M7 9l-3-4v10zM25 9l3-4v10z" fill="#8a5a33"/><circle cx="16" cy="17" r="10" fill="#c9965a"/><ellipse cx="16" cy="22" rx="5" ry="4" fill="#fff1d6"/><circle cx="12" cy="15" r="1.7"/><circle cx="20" cy="15" r="1.7"/><ellipse cx="16" cy="20" rx="2.2" ry="1.6"/>',
  kid: '<circle cx="16" cy="18" r="10" fill="#f2c5a0"/><path d="M6 15a10 10 0 0 1 20 0z" fill="#d6402f"/><rect x="20" y="13" width="9" height="3" rx="1.5" fill="#d6402f"/><circle cx="12.500" cy="19" r="1.6"/><circle cx="19.500" cy="19" r="1.6"/><path d="M12 23q4 3 8 0" stroke="#3a2a1a" stroke-width="1.6" fill="none"/>',
  ghost: '<path d="M7 28V15a9 9 0 0 1 18 0v13l-3-3-3 3-3-3-3 3-3-3z" fill="#e8f2ff" stroke="#3a2a1a" stroke-width="1.6"/><circle cx="13" cy="15" r="2"/><circle cx="19" cy="15" r="2"/>',
  paw: '<ellipse cx="16" cy="21" rx="7" ry="6" fill="#8a5a33"/><circle cx="7" cy="15" r="3" fill="#8a5a33"/><circle cx="12" cy="9" r="3" fill="#8a5a33"/><circle cx="20" cy="9" r="3" fill="#8a5a33"/><circle cx="25" cy="15" r="3" fill="#8a5a33"/>' };
const marks = [], _mk = new THREE.Vector3();
function resetMarks() { for (const m of marks) m.el.remove(); marks.length = 0; }
function threatMark(who, icon) {
  if (!who) return;
  let m = marks.find(x => x.who === who);
  if (!m) { const el = document.createElement('div'); el.className = 'mark'; el.innerHTML = `<i></i><svg viewBox="0 0 32 32" aria-hidden="true">${MARK_ICONS[icon]}</svg>`; document.body.appendChild(el); m = { who, el }; marks.push(m); }
  m.until = G.t + 3.2;
}
function updateMarks() {
  for (let k = marks.length - 1; k >= 0; k--) {
    const m = marks[k];
    if (!G.playing || G.t > m.until || m.who.active === false) { m.el.remove(); marks.splice(k, 1); continue; }
    _mk.set(m.who.x, GROUND_Y + 2.1, m.who.z).project(camera);
    let x = (_mk.x + 1) / 2 * innerWidth, y = (1 - _mk.y) / 2 * innerHeight;
    if (_mk.z > 1) { x = innerWidth - x; y = innerHeight; }
    const top = Math.min(170, innerHeight * 0.34), bottom = innerHeight - (isTouch ? Math.min(210, innerHeight * 0.36) : 50);
    const cx = Math.max(30, Math.min(innerWidth - 30, x)), cy = Math.max(top, Math.min(bottom, y)), off = Math.hypot(x - cx, y - cy) > 4;
    m.el.style.transform = `translate(${cx}px, ${cy}px)`; m.el.classList.toggle('off', off);
    if (off) m.el.firstChild.style.transform = `rotate(${Math.atan2(x - cx, cy - y) * 180 / Math.PI}deg)`;
  }
}

// ---------- the result: two real heaps of leaves, you and Hank beside them, and Hank has something to say ----------
const LEAF_PATH = 'M0-6.500C2-4 6-4 5-1C7 1 4 4 1 3.500L0 7L-1 3.500C-4 4-7 1-5-1C-6-4-2-4 0-6.500Z';
const LEAF_TINTS = ['#e0702e', '#d6402f', '#f2c230', '#e9a23b', '#b8501a'];
function drawHeap(el, ratio, dur) {
  const H = 4 + 44 * ratio, W = 30 + 20 * ratio, n = ratio <= 0.02 ? 3 : Math.round(10 + 80 * ratio), pts = [];
  for (let i = 0; i < n; i++) { const u = (Math.random() * 2 - 1) * (i < n * 0.25 ? 1 : 0.92), v = i < n * 0.25 ? 0 : Math.random(); pts.push([55 + u * W, 54 - v * H * (1 - u * u)]); }
  pts.sort((a, b) => b[1] - a[1]);
  el.innerHTML = `<ellipse cx="55" cy="56" rx="${W + 5}" ry="3.500" fill="rgba(58,42,26,0.18)"/>` + pts.map(([x, y], i) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="fall" style="animation-delay:${(0.4 + dur * i / n).toFixed(2)}s"><path d="${LEAF_PATH}" transform="rotate(${Math.round(Math.random() * 360)})" fill="${LEAF_TINTS[(Math.random() * 5) | 0]}" stroke="#3a2a1a" stroke-width="0.9" stroke-linejoin="round"/></g></g>`).join('');
}
// a little person: mood is 'wait', 'win', 'lose' or 'toss' (Hank flings his rake)
function guySvg(hank, mood) {
  const cap = hank ? '#c8402e' : '#3f8f4a', shirt = hank ? '#8a5a33' : '#2f7fd0', up = mood === 'win', down = mood === 'lose' || mood === 'toss';
  const arm = (x, dir) => `<path d="M${x} 36L${x + dir * (up ? 8 : 5)} ${up ? 22 : 46}" stroke="#3a2a1a" stroke-width="7" stroke-linecap="round"/><path d="M${x} 36L${x + dir * (up ? 8 : 5)} ${up ? 22 : 46}" stroke="${shirt}" stroke-width="3.500" stroke-linecap="round"/>`;
  const mouth = up ? '<path d="M17 24q5 7 10 0z" fill="#7a2a1a"/>' : down ? '<path d="M18 27q4-4 8 0" stroke="#3a2a1a" stroke-width="1.6" fill="none"/>' : '<path d="M19 26h6" stroke="#3a2a1a" stroke-width="1.6"/>';
  return `<g class="body ${mood}"><path d="M17 48v10M27 48v10" stroke="#3a2a1a" stroke-width="6" stroke-linecap="round"/>${arm(13, -1)}${arm(31, 1)}
    <rect x="12" y="30" width="20" height="21" rx="8" fill="${shirt}" stroke="#3a2a1a" stroke-width="2"/>
    <circle cx="22" cy="19" r="12" fill="#f2c5a0" stroke="#3a2a1a" stroke-width="2"/>
    <path d="M10 15a12 11 0 0 1 24 0z" fill="${cap}" stroke="#3a2a1a" stroke-width="2"/><path d="M${hank ? '10 15h-6' : '34 15h6'}" stroke="${cap}" stroke-width="3.500" stroke-linecap="round"/>
    <circle cx="18" cy="${down ? 20 : 19}" r="1.7"/><circle cx="26" cy="${down ? 20 : 19}" r="1.7"/>${mouth}${hank ? '<path d="M15 24q3.500-3 7 0q3.500-3 7 0" stroke="#6e5f47" stroke-width="2.800" fill="none" stroke-linecap="round"/>' : ''}</g>`
    + (mood === 'toss' ? '<g class="rake"><path d="M30 44L42 14" stroke="#8a5a33" stroke-width="3" stroke-linecap="round"/><path d="M36 11l9 5M36 11l-1 5M40 13l-1 5M45 16l-1 5" stroke="#3a2a1a" stroke-width="2" stroke-linecap="round"/></g>' : '');
}
const HANK_SAYS = {
  lost: ['Too slow, neighbour!', 'My yard, my rules.', 'Want to borrow my rake?'],
  close: ['Lucky wind…', 'That was one leaf. Maybe two.', 'You got me. Once.'],
  won: ['My back hurts today.', 'I was only warming up.', 'Fine. FINE.'],
  crushed: ['That rake was rubbish anyway.', 'I am moving house.'] };
const anyOf = a => a[(Math.random() * a.length) | 0];
function showFinale(sc, them, stars, vs, run) {
  const top = Math.max(1, sc, them), dur = (900 + Math.min(900, sc * 4)) / 1000;
  drawHeap($('moundYou'), sc / top, dur); drawHeap($('moundThem'), them / top, dur);
  $('guyYou').innerHTML = guySvg(false, 'wait'); $('guyThem').innerHTML = guySvg(true, 'wait'); $('guyThem').style.visibility = vs ? '' : 'hidden';
  $('hankSay').hidden = true; for (const e of document.querySelectorAll('.confleaf')) e.remove();
  setTimeout(() => {
    if (run !== G.runId) return;
    $('guyYou').innerHTML = guySvg(false, stars ? 'win' : 'lose');
    if (!vs) return;
    $('guyThem').innerHTML = guySvg(true, stars === 3 ? 'toss' : stars ? 'lose' : 'win');
    $('hankSay').textContent = `Hank: “${anyOf(HANK_SAYS[!stars ? 'lost' : stars === 3 ? 'crushed' : sc - them <= Math.max(15, them * 0.1) ? 'close' : 'won'])}”`; $('hankSay').hidden = false;
    if (stars === 3) leafParty();
  }, 450 + dur * 1000 + 250);
}
function leafParty() {
  for (let i = 0; i < 36; i++) {
    const e = document.createElement('i'); e.className = 'confleaf';
    e.style.cssText = `left:${Math.random() * 100}%;background:${LEAF_TINTS[i % 5]};animation-delay:${(Math.random() * 1.2).toFixed(2)}s;animation-duration:${(2 + Math.random() * 1.5).toFixed(2)}s`;
    $('endScreen').appendChild(e); setTimeout(() => e.remove(), 5000);
  }
}
const L_rival = () => !!LEVELS[levelIdx].rival;
function menuHank(rival, stars) {
  const el = $('menuSay'); el.hidden = !rival; if (!rival) return;
  el.innerHTML = `<svg viewBox="6 4 32 30" aria-hidden="true">${guySvg(true, stars === 3 ? 'lose' : 'wait')}</svg><span>Hank: “${stars === 3 ? 'Alright, you are good here.' : stars ? 'You won once. Do it again.' : 'Think you can beat me?'}”</span>`;
}
