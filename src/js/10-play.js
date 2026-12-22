// ---------- player ----------
const _tmp = { x: 0, z: 0 };
function fireBag() {
  G.shots++; G.shot = { ids: [], t: G.t, n: bag.length, d: Math.hypot(player.x - PILE.x, player.z - PILE.z) }; player.shooting = true; player.shotDist = player.slingD; player.shotX = player.slingX; player.shotZ = player.slingZ;
  player.aim = Math.atan2(player.slingX, player.slingZ);
  whoosh(); boom(Math.max(0.3, bag.length / BAG_MAX)); buzz(40 + bag.length);
  G.shake = 0.12 + 0.25 * bag.length / BAG_MAX; player.vx -= player.slingX * 3; player.vz -= player.slingZ * 3;
  { const d = Math.hypot(player.slingX, player.slingZ) || 1; puff(player.x + player.slingX / d * 0.8, GROUND_Y + 0.9, player.z + player.slingZ / d * 0.8, 10, { spd: 1.6, up: 0.6, dirx: player.slingX / d * 3, dirz: player.slingZ / d * 3 }); }
}
function updatePlayer(dt) {
  // blow button: holding blows, a short tap toots the horn
  const press = input.blow;
  if (press && !wasPress) pressT = G.t;
  if (!press && wasPress && !input.cancel && G.t - pressT < TAP) horn();
  input.cancel = false; wasPress = press;
  if (RIDE.on) { driveRide(dt); return; }
  // suck button: holding sucks; with leaves in the bag a drag aims and letting go shoots
  const sp = input.suck || input.sling;
  if (sp && !input.sling) player.slung = false;   // dragging back to the middle cancels the aim
  if (input.sling) { player.slung = true; player.slingX = input.slingX; player.slingZ = input.slingZ; player.slingD = input.slingD; }
  if (!sp && player.wasSuck) { if (!input.cancelS && player.slung && bagN() && !player.shooting) fireBag(); player.slung = false; }
  input.cancelS = false; player.wasSuck = sp;
  player.aiming = input.sling && bagN() > 0;
  const sucking = input.suck && LV.suck && !input.sling;
  const blowNow = press && G.t >= (player.dizzy || 0) && !sucking && !player.aiming && !(G.t - pressT < TAP && LV.horn);
  const turbo = blowNow;
  const dizzy = G.t < (player.dizzy || 0), maxSpeed = (sucking ? 4.4 : player.aiming ? 3.8 : 5) * SPEED_K * (dizzy ? 0.2 : 1);
  player.suck = sucking;
  const im = Math.hypot(input.mx, input.mz), moving = im > 0.15;
  const tx = input.mx * maxSpeed, tz = input.mz * maxSpeed, accel = LOC.ice ? (moving ? 3 + 2 * (UP().shoes || 0) : 0.8 + 2.2 * (UP().shoes || 0)) : moving ? 12 : 14;
  player.vx += (tx - player.vx) * damp(accel, dt); player.vz += (tz - player.vz) * damp(accel, dt);
  pushOut(player.x + player.vx * dt, player.z + player.vz * dt, 0.26, _tmp);
  let nx = _tmp.x, nz = _tmp.z;
  for (const dog of dogs) {
    if (!dog.active) continue;
    const ddx = nx - dog.x, ddz = nz - dog.z, dd = Math.hypot(ddx, ddz);
    if (dd < 0.7 && dd > 1e-3) { nx = dog.x + ddx / dd * 0.7; nz = dog.z + ddz / dd * 0.7; }
  }
  player.x = nx; player.z = nz;
  // the blower points where you aim, otherwise where you walk (the stick, not the momentum: snappier)
  let target = null;
  if (player.aiming) target = Math.atan2(player.slingX, player.slingZ);
  else if (input.hasAim) target = Math.atan2(input.aimX, input.aimZ);
  else if (moving) target = Math.atan2(input.mx, input.mz);
  if (target !== null) player.aim += wrapAng(target - player.aim) * damp(input.hasAim ? 22 : 16, dt);
  player.fx = Math.sin(player.aim); player.fz = Math.cos(player.aim);
  const turnStep = wrapAng(player.aim - player.yaw) * damp(20, dt);
  player.yaw += turnStep;
  player.turn += ((turnStep / Math.max(dt, 1e-3)) - player.turn) * damp(8, dt);
  // the blower runs while you walk (and a moment after), or whenever turbo is held
  player.coast = moving ? 0.35 : Math.max(0, player.coast - dt);
  player.turbo = turbo;
  player.blowing = blowNow;
  player.blowAmt += ((player.blowing ? 0.85 : 0) - player.blowAmt) * damp(10, dt);
}
// a dog or kid that is after your pile, close to you: the horn goes off by itself
function threatNear() {
  for (const d of dogs) if (d.active && (d.state === 'toPile' || d.state === 'dig') && Math.hypot(d.x - player.x, d.z - player.z) < HORN_NEAR) return true;
  for (const c of kids) if ((c.state === 'run' || c.state === 'play') && Math.hypot(c.x - player.x, c.z - player.z) < HORN_NEAR) return true;
  return false;
}
function animatePlayer(dt, t) {
  const speed = Math.hypot(player.vx, player.vz);
  player.amp += (Math.min(1, speed / 5) - player.amp) * damp(9, dt);
  const a = player.amp;
  player.phase += speed * dt * 3.3;
  const p = player.phase;
  rig.root.position.set(player.x, GROUND_Y, player.z);
  rig.root.rotation.y = player.yaw;
  // toy walk: straight legs swinging, a bouncy waddle
  rig.legL.rotation.x = Math.sin(p) * 0.75 * a;
  rig.legR.rotation.x = -Math.sin(p) * 0.75 * a;
  const bounce = Math.abs(Math.sin(p)) * a;
  rig.hips.position.y = 0.48 + bounce * 0.07;
  rig.hips.rotation.z = Math.sin(p) * 0.07 * a;
  rig.body.rotation.x = 0.1 * a + 0.06 * player.blowAmt + Math.sin(t * 2.2) * 0.015;
  rig.body.rotation.z = THREE.MathUtils.clamp(-player.turn * 0.035, -0.18, 0.18);
  rig.body.scale.set(1 + (1 - bounce) * 0.03 * a, 1 - (1 - bounce) * 0.04 * a, 1);
  rig.head.rotation.z = -Math.sin(p) * 0.06 * a;
  rig.head.rotation.x = -0.05 * a;
  const blow = player.blowAmt;
  rig.armL.rotation.x = THREE.MathUtils.lerp(-Math.sin(p) * 0.8 * a, -0.9, blow);
  rig.armL.rotation.z = THREE.MathUtils.lerp(-0.12, -0.5, blow);
  rig.armR.rotation.x = -1.05 + Math.sin(p) * 0.05 * a + blow * Math.sin(t * 70) * 0.015;
  if (RIDE.on) {   // seated behind the wheel
    const fx = Math.sin(player.yaw), fz = Math.cos(player.yaw);
    rig.root.position.set(player.x - fx * 0.15, GROUND_Y + 0.36, player.z - fz * 0.15);
    rig.legL.rotation.x = rig.legR.rotation.x = -1.35; rig.hips.position.y = 0.48; rig.hips.rotation.z = 0;
    rig.body.rotation.x = 0.05; rig.body.scale.set(1, 1, 1);
    rig.armL.rotation.x = rig.armR.rotation.x = -1.15 + Math.sin(t * 9) * 0.04 * Math.min(1, Math.abs(RIDE.v)); rig.armL.rotation.z = -0.12;
  }
}

function updateWind(dt) {
  const ba = LV.wind ? (LOC.windDir || 0) + Math.sin(G.t * 0.21) * 0.35 : G.t * 0.05, bm = LV.wind && G.playing ? 0.9 + 0.6 * LV.wind + Math.sin(G.t * 0.6) * 0.35 : 0.5;
  let wx = Math.cos(ba) * bm, wz = Math.sin(ba) * bm;
  const g = G.gust;
  if (G.playing) {
    if (!g.warn && !g.active && G.t > g.next - 2.6) {
      const a = Math.random() * Math.PI * 2; g.dx = Math.cos(a); g.dz = Math.sin(a); g.warn = true;
      showBanner('Gust!', Math.atan2(g.dx, -g.dz) * 180 / Math.PI, 2.6);
    }
    if (g.warn && G.t >= g.next) { g.warn = false; g.active = true; g.t = 0; G.gusts++; }
  }
  if (g.active) {
    g.t += dt; const m = Math.sin(Math.PI * Math.min(1, g.t / g.dur)) * (g.peak + (STORM ? 1.2 : 0)) * (LOC.edge ? 0.55 : 1);
    wx += g.dx * m; wz += g.dz * m;
    if (g.t >= g.dur) { g.active = false; g.next = G.t + (LV.gust > 1 || STORM ? 10 : 15) + Math.random() * 8; g.peak = Math.min(LV.gust > 1 ? 6.8 : 5.8, g.peak + 0.3); }
  }
  G.wind.x = wx; G.wind.z = wz;
}

// ---------- dog ----------
function freeSpot() {
  for (let k = 0; k < 60; k++) {
    const x = (Math.random() * 2 - 1) * PA, z = (Math.random() * 2 - 1) * PB;
    if (insidePark(x, z, 2) && !obstacles.some(o => Math.hypot(x - o.x, z - o.z) < o.r + 0.8)) return [x, z];
  }
  return [-4, 4];
}
const dogMayRaid = dog => LV.dog > 0 && G.playing && G.score > 15 && G.t - Math.max(dog.lastPile, G.lastRaid || -99) > 2 && G.t - dog.lastPile > (LV.dog > 1 ? 7 : 10);
function dogDecide(dog, force) {
  const r = force ? 0 : Math.random();
  if (dogMayRaid(dog) && r < (LV.dog > 1 ? 0.8 : 0.6)) {
    dog.state = 'toPile'; dog.speed = 4.2; dog.tx = PILE.x + (Math.random() - 0.5) * 1.5; dog.tz = PILE.z + (Math.random() - 0.5) * 1.5; dog.lastPile = G.lastRaid = G.t;
    G.raidN = (G.raidN || 0) + 1; threatBanner(`${dog.name} is running to your pile!`); bark();
  } else if (r < 0.55) { dog.state = 'zoom'; dog.speed = 5; dog.waypoints = 3; [dog.tx, dog.tz] = freeSpot(); }
  else { dog.state = 'walk'; dog.speed = 1.3 + Math.random() * 0.5; [dog.tx, dog.tz] = freeSpot(); }
}
function updateDog(dog, dt) {
  if (!dog.active) return;
  if (!dog.daze) dog.daze = addDaze(dog.rig.root, 1.1, 0.95);
  showDaze(dog.daze, dog.state === 'dazed' ? dog.stun : 0);
  if (dog.state === 'dazed') {
    dog.vx += -dog.vx * damp(8, dt); dog.vz += -dog.vz * damp(8, dt);
    if (G.t >= dog.stun) { dog.state = 'walk'; dog.speed = 1.5; dog.lastPile = G.t; [dog.tx, dog.tz] = freeSpot(); }
    return;
  }
  const dx = dog.tx - dog.x, dz = dog.tz - dog.z, d = Math.hypot(dx, dz);
  let moving = false;
  if ((dog.state === 'walk' || dog.state === 'zoom' && dog.speed < 6) && Math.random() < dt * 0.25 && dogMayRaid(dog)) dogDecide(dog, true);
  if (dog.state === 'sniff') { dog.timer -= dt; if (dog.timer <= 0) dogDecide(dog); }
  else if (dog.state === 'dig') { dog.timer -= dt; dog.hop -= dt;
    if (dog.timer <= 0) { dog.state = 'zoom'; dog.speed = 5.5; dog.waypoints = 1; const a = Math.atan2(dog.z - PILE.z, dog.x - PILE.x); parkClamp(PILE.x + Math.cos(a) * 12, PILE.z + Math.sin(a) * 12, 2, _tmp); dog.tx = _tmp.x; dog.tz = _tmp.z; }   // and off it goes, straight through the pile
    else if (dog.hop <= 0) { dog.hop = 1.5; const a = Math.random() * 6.28, r = PILE.r * (0.2 + Math.random() * 0.5); dog.x += (PILE.x + Math.cos(a) * r - dog.x) * 0.5; dog.z += (PILE.z + Math.sin(a) * r - dog.z) * 0.5; dog.yaw = Math.random() * 6.28; } }
  else if (d < 0.4) {
    if (dog.state === 'toPile') { dog.state = 'dig'; dog.timer = 6; dog.hop = 1.5; if (G.playing) G.digs++; }
    else if (dog.state === 'zoom' && --dog.waypoints > 0) [dog.tx, dog.tz] = freeSpot();
    else { dog.state = 'sniff'; dog.timer = 1.2 + Math.random() * 2; }
  } else moving = true;
  let tvx = 0, tvz = 0;
  if (moving) { tvx = dx / d * dog.speed; tvz = dz / d * dog.speed; }
  dog.vx += (tvx - dog.vx) * damp(5, dt); dog.vz += (tvz - dog.vz) * damp(5, dt);
  pushOut(dog.x + dog.vx * dt, dog.z + dog.vz * dt, 0.35, _tmp, true);
  const real = Math.hypot(_tmp.x - dog.x, _tmp.z - dog.z) / Math.max(dt, 1e-3); dog.x = _tmp.x; dog.z = _tmp.z;
  const sp = Math.hypot(dog.vx, dog.vz);
  if (sp > 0.2) dog.yaw += wrapAng(Math.atan2(dog.vx, dog.vz) - dog.yaw) * damp(7, dt);
  else if (dog.state === 'sniff' && G.playing) dog.yaw += wrapAng(Math.atan2(player.x - dog.x, player.z - dog.z) - dog.yaw) * damp(1.2, dt);
  // pressed against something (a bench, the hedge): pick somewhere else; a toPile dog that cannot reach goes back to walking
  if (moving && real < Math.max(0.15, dog.speed * 0.3)) { dog.stuck += dt; if (dog.stuck > 1) { dog.stuck = 0; if (dog.state === 'toPile') dog.state = 'walk'; if (dog.state === 'zoom') dog.waypoints = Math.max(1, dog.waypoints - 1); [dog.tx, dog.tz] = freeSpot(); } } else dog.stuck = Math.max(0, dog.stuck - dt);
}
function animateDog(dog, dt, t) {
  const drig = dog.rig; drig.root.visible = dog.active; if (!dog.active) return;
  const sp = Math.hypot(dog.vx, dog.vz);
  dog.amp += (Math.min(1, sp / 2) - dog.amp) * damp(8, dt);
  const gallop = Math.min(1, Math.max(0, (sp - 2.5) / 2.5));
  dog.phase += dt * (sp * 5 + (sp > 0.1 ? 2 : 0));
  const p = dog.phase, a = dog.amp;
  drig.root.position.set(dog.x, GROUND_Y, dog.z);
  drig.root.rotation.y = dog.yaw;
  dog.sniff += ((dog.state === 'sniff' ? 1 : 0) - dog.sniff) * damp(5, dt);
  dog.dig += ((dog.state === 'dig' ? 1 : 0) - dog.dig) * damp(6, dt);
  drig.legs.forEach((L, i) => {
    const trot = (i === 0 || i === 3) ? 0 : Math.PI, bound = L.front ? 0 : Math.PI * 0.7;
    let rx = -Math.sin(p + THREE.MathUtils.lerp(trot, bound, gallop)) * (0.7 + gallop * 0.3) * a;
    if (L.front && dog.dig > 0.01) rx = THREE.MathUtils.lerp(rx, -0.9 + Math.sin(t * 18 + i * Math.PI) * 0.7, dog.dig);
    L.hip.rotation.x = rx;
  });
  drig.body.position.y = 0.34 + Math.abs(Math.sin(p)) * 0.05 * a + gallop * Math.sin(p) * 0.04 - dog.dig * 0.05;
  drig.body.rotation.x = dog.dig * 0.25 + gallop * Math.sin(p) * 0.1;
  drig.body.rotation.z = Math.sin(p) * 0.05 * a;
  drig.head.rotation.x = 0.1 * a + dog.sniff * 0.55 + dog.dig * 0.35 + Math.sin(t * 9) * 0.07 * dog.sniff;
  drig.head.rotation.y = Math.sin(t * 0.9) * 0.3 * (1 - a);
  drig.head.rotation.z = Math.sin(t * 0.7) * 0.12 * (1 - a);
  drig.tongue.visible = sp > 2.2;
  const flop = Math.sin(p * 2) * 0.3 * a + gallop * 0.5;
  drig.earL.rotation.z = -0.1 - flop * 0.6; drig.earR.rotation.z = 0.1 + flop * 0.6;
  drig.earL.rotation.x = drig.earR.rotation.x = -gallop * 0.7;
  drig.tail.rotation.y = Math.sin(t * (dog.state === 'dig' || dog.state === 'zoom' ? 24 : 13)) * 0.6;
}
function blowAtDog(dog, px, pz, fx, fz, R, COS) {
  if ((dog.state === 'zoom' && dog.speed >= 6) || dog.state === 'dazed') return;
  const dx = dog.x - px, dz = dog.z - pz, d = Math.hypot(dx, dz);
  if (d < R && d > 0.01 && (dx * fx + dz * fz) / d > COS * 0.9) {
    const wasPile = dog.state === 'toPile' || dog.state === 'dig';
    dog.state = 'zoom'; dog.speed = 6; dog.waypoints = 1;
    parkClamp(dog.x + dx / d * 9, dog.z + dz / d * 9, 2, _tmp); dog.tx = _tmp.x; dog.tz = _tmp.z;
    if (wasPile) { G.dogsChased++; showBanner(`Off you go, ${dog.name}!`, null, 1.5); bark(); award(5, dog.x, dog.z); }
  }
}

// ---------- the horn: everyone near you runs off ----------
const hornRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.6, depthWrite: false }));
hornRing.rotation.x = -Math.PI / 2; hornRing.visible = false; hornRing.renderOrder = 4; hornRing.userData.noOutline = true; scene.add(hornRing);
// while something is after your pile: a dashed ring shows how far the horn reaches
const hornRange = new THREE.Group(); hornRange.visible = false; scene.add(hornRange);
const hrMat = new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.55, depthWrite: false });
for (let i = 0; i < 36; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(HORN_R - 0.12, HORN_R, 4, 1, i / 36 * Math.PI * 2, Math.PI * 2 / 36 * 0.55), hrMat); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; m.userData.noOutline = true; hornRange.add(m); }
const hankWorthIt = () => RV.active && RV.stun <= G.t && (RV.bag.length >= 30 || RV.state === 'raid');
const hankHonkable = () => RV.active && RV.stun <= G.t && (RV.bag.length >= 8 || RV.state === 'raid' || RV.state === 'defend') && Math.hypot(RV.x - player.x, RV.z - player.z) < HORN_R;
function threatInfo() {
  let any = false, inR = false;
  if (hankWorthIt()) { any = true; if (hankHonkable()) inR = true; if (!G.loadSaid && G.horns > 0 && inR && ui.banner.hidden) { G.loadSaid = true; showBanner('Honk at Hank and he drops his load!', null, 2.6); } }
  for (const d of dogs) if (d.active && (d.state === 'toPile' || d.state === 'dig')) { any = true; if (Math.hypot(d.x - player.x, d.z - player.z) < HORN_R) inR = true; }
  for (const c of critters) if (critBusy(c) && c.target === 'me') { any = true; if (Math.hypot(c.x - player.x, c.z - player.z) < HORN_R) inR = true; }
  for (const c of kids) if (c.state === 'run' || c.state === 'play' || c.state === 'jump') { any = true; if (Math.hypot(c.x - player.x, c.z - player.z) < HORN_R) inR = true; }
  return any ? (inR ? 2 : 1) : 0;
}
function horn() {
  if (!G.playing || !LV.horn || G.t < G.hornReady) return;
  if (G.horns <= 0) { showBanner('Out of honks for this round', null, 2.2); thunk(); return; }
  const anyone = dogs.some(d => d.active && Math.hypot(d.x - player.x, d.z - player.z) < HORN_R) || kids.some(c => c.state !== 'off' && Math.hypot(c.x - player.x, c.z - player.z) < HORN_R)
    || joggers.some(j => j.active && Math.hypot(j.x - player.x, j.z - player.z) < HORN_R);
  const ghostNear = ghosts.some(gh => (gh.state === 'float' || gh.state === 'boo') && Math.hypot(gh.x - player.x, gh.z - player.z) < HORN_R) || critters.some(c => critBusy(c) && Math.hypot(c.x - player.x, c.z - player.z) < HORN_R);
  const hankNear = hankHonkable();
  if (!anyone && !ghostNear && !hankNear) { showBanner('Nobody in the circle: honk saved', null, 1.8); return; }
  G.horns--; G.hornsUsed++; G.hornReady = G.t + HORN_CD; hornSound(); buzz(50);
  hornRing.position.set(player.x, GROUND_Y + 0.08, player.z); hornRing.visible = true; hornRing.userData.t0 = G.t;
  let n = 0, seen = 0; const until = G.t + DAZE, near = (x, z) => Math.hypot(x - player.x, z - player.z) < HORN_R;
  for (const pg of pigeons) if (pg.state === 'ground' && near(pg.x, pg.z)) { pg.stun = until; seen++; }
  for (const d of dogs) {
    if (!d.active || !near(d.x, d.z)) continue;
    const wasPile = d.state === 'toPile' || d.state === 'dig';
    d.state = 'dazed'; d.stun = until; popText('!', d.x, d.z, 'big'); seen++;
    if (wasPile) { n++; G.dogsChased++; award(5, d.x, d.z); }
  }
  for (const c of kids) {
    if (c.state === 'off' || !near(c.x, c.z)) continue;
    const wasPile = c.state === 'run' || c.state === 'play' || c.state === 'jump';
    c.state = 'dazed'; c.stun = until; c.jy = 0; seen++; popText('!', c.x, c.z, 'big');
    if (wasPile) { n++; G.dogsChased++; award(5, c.x, c.z); }
  }
  for (const j of joggers) if (j.active && near(j.x, j.z)) { j.stun = until; seen++; popText('!', j.x, j.z, 'big'); }
  for (const gh of ghosts) if ((gh.state === 'float' || gh.state === 'boo') && near(gh.x, gh.z)) { scareGhost(gh); seen++; }
  for (const c of critters) if (critBusy(c) && near(c.x, c.z)) { if (scareCritter(c)) n++; seen++; }
  if (hankNear) { const had = RV.bag.length; dropRivalBag(); RV.state = 'seek'; RV.blowing = false; RV.retarget = 0; RV.stun = G.t + 3; popText('!', RV.x, RV.z, 'big'); showBanner(had >= 8 ? 'Hoooonk! Hank dropped his load!' : 'Hoooonk! Hank is stunned!', null, 2.2); return; }
  showBanner(n ? `Hoooonk! ${seen} frozen for ${DAZE} s, +${n * 5}` : `Hoooonk! ${seen} frozen for ${DAZE} s`, null, 2);
}
function hornSound() {
  if (!audio) return;
  const ctx = audio.ctx, t = ctx.currentTime;
  for (const f of [392, 494]) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.03); g.gain.setValueAtTime(0.09, t + 0.42); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + 0.65);
  }
}
// a small bell; every gain in a streak plays the next note of a pentatonic scale, so a good run sounds like a melody
const PENTA = [0, 2, 4, 7, 9];
function bell(f, t, vol = 0.07, len = 0.35) {
  const ctx = audio.ctx;
  for (const [mul, v, type] of [[1, 1, 'sine'], [2, 0.35, 'triangle'], [3.01, 0.12, 'sine']]) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f * mul;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len / mul);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + len + 0.05);
  }
}
const noteF = i => 523.25 * Math.pow(2, (Math.floor(i / 5) * 12 + PENTA[i % 5]) / 12);
function plink(n) {
  if (!audio) return;
  const i = Math.min(14, G.noteI || 0); G.noteI = (G.noteI || 0) + 1;
  bell(noteF(i), audio.ctx.currentTime, 0.05 + Math.min(10, n) * 0.004);
}
function jingle(notes, gap = 0.11, vol = 0.07) { if (!audio) return; const t = audio.ctx.currentTime; notes.forEach((i, k) => bell(noteF(i), t + k * gap, vol, 0.6)); }
function tick(hi) {
  if (!audio) return;
  const ctx = audio.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = hi ? 1320 : 990;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  o.connect(g).connect(audio.out); o.start(t); o.stop(t + 0.08);
}
function whistle() {
  if (!audio) return;
  const ctx = audio.ctx, t = ctx.currentTime;
  for (const [d, a, b] of [[0, 1900, 2300], [0.22, 2300, 1700]]) {
    const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(a, t + d); o.frequency.linearRampToValueAtTime(b, t + d + 0.2); l.frequency.value = 40; lg.gain.value = 60; l.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.08, t + d + 0.02); g.gain.setValueAtTime(0.08, t + d + 0.17); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.21);
    o.connect(g).connect(audio.out); o.start(t + d); o.stop(t + d + 0.25); l.start(t + d); l.stop(t + d + 0.25);
  }
}
// birds in the suburbs and the woods, now and then a far-off car horn in the city
function chirp() {
  const ctx = audio.ctx, t = ctx.currentTime, base = 2400 + Math.random() * 1600, n = 2 + (Math.random() * 3 | 0);
  for (let k = 0; k < n; k++) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t0 = t + k * 0.11; o.type = 'sine';
    o.frequency.setValueAtTime(base, t0); o.frequency.exponentialRampToValueAtTime(base * 1.35, t0 + 0.05); o.frequency.exponentialRampToValueAtTime(base * 0.9, t0 + 0.08);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.018, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
    o.connect(g).connect(audio.out); o.start(t0); o.stop(t0 + 0.1);
  }
}
function farHorn() {
  const ctx = audio.ctx, t = ctx.currentTime, f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.connect(audio.out);
  for (const fr of [330, 415]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = fr; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.012, t + 0.03); g.gain.setValueAtTime(0.012, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4); o.connect(g).connect(f); o.start(t); o.stop(t + 0.45); }
}
function updateAmbience(now) {
  if (!audio || now < audio.nextAmb) return;
  if (LOC.around === 'city' || LOC.around === 'roof' || LOC.around === 'harbour') { if (audio.nextAmb) farHorn(); audio.nextAmb = now + 9 + Math.random() * 14; }
  else { if (audio.nextAmb) chirp(); audio.nextAmb = now + (LOC.around === 'forest' ? 1.5 : 2.5) + Math.random() * 4; }
}
function boom(k) {
  if (!audio) return;
  const ctx = audio.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.25);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12 + 0.25 * k, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g).connect(audio.out); o.start(t); o.stop(t + 0.32);
}
function slurp(fill) {   // one leaf going into the bag: a short rising pop, higher as the bag fills
  if (!audio) return;
  const ctx = audio.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(260 + fill * 520, t); o.frequency.exponentialRampToValueAtTime(520 + fill * 900, t + 0.05);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.025, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  o.connect(g).connect(audio.out); o.start(t); o.stop(t + 0.08);
}
function thunk() {
  if (!audio) return;
  const ctx = audio.ctx, t = ctx.currentTime;
  for (const [f, d] of [[200, 0], [150, 0.09]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.06, t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.08); o.connect(g).connect(audio.out); o.start(t + d); o.stop(t + d + 0.1); }
}
function whoosh() {
  if (!audio) return;
  const ctx = audio.ctx, t = ctx.currentTime, len = 0.35, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = buf;
  f.type = 'bandpass'; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2200, t + len); g.gain.value = 0.25;
  src.connect(f).connect(g).connect(audio.out); src.start(t);
}

// ---------- pigeons ----------
function updatePigeons(dt, t) {
  for (const pg of pigeons) {
    const threat = Math.min(G.playing ? Math.hypot(pg.x - player.x, pg.z - player.z) : 99, Math.min(dogDist(pg.x, pg.z), kidDist(pg.x, pg.z)));
    if (pg.state === 'ground') {
      pg.t -= dt;
      if ((pg.stun || 0) > G.t) { pg.g.position.set(pg.x, GROUND_Y, pg.z); pg.head.rotation.x = 0; continue; }
      if (threat < 2.8 || pg.spook) {
        if (G.playing && !pg.spook) scatterLeaves(pg.x, pg.z, 1.1, 3.2);
        pg.spook = false;
        pg.state = 'fly'; let x = 0, z = 0, k = 0;
        if (G.playing && LV.gust && Math.random() < 0.55) { const a = Math.random() * 6.28, r = Math.random() * PILE.r * 0.7; x = PILE.x + Math.cos(a) * r; z = PILE.z + Math.sin(a) * r; k = 99; }
        else do { x = (Math.random() * 2 - 1) * PA; z = (Math.random() * 2 - 1) * PB; k++; } while (k < 30 && (!insidePark(x, z, 2) || Math.hypot(x - player.x, z - player.z) < 7 || dogDist(x, z) < 6));
        pg.tx = x; pg.tz = z; pg.sx = pg.x; pg.sz = pg.z; pg.ft = 0; pg.fd = Math.hypot(x - pg.x, z - pg.z) / 6 + 0.5;
      } else if (pg.t <= 0) { pg.t = 1 + Math.random() * 3; const a = Math.random() * Math.PI * 2; pg.tx = pg.x + Math.cos(a) * 0.7; pg.tz = pg.z + Math.sin(a) * 0.7; }
      if (pg.state === 'ground') {
        const dx = pg.tx - pg.x, dz = pg.tz - pg.z, d = Math.hypot(dx, dz);
        if (d > 0.05) { pg.x += dx / d * 0.5 * dt; pg.z += dz / d * 0.5 * dt; pg.yaw += wrapAng(Math.atan2(dx, dz) - pg.yaw) * damp(8, dt); }
        pg.y = 0;
        pg.head.rotation.x = d > 0.05 ? Math.sin(t * 12 + pg.peck) * 0.25 : Math.max(0, Math.sin(t * 5 + pg.peck)) * 1.2;
        for (const w of pg.wings) w.w.rotation.z = 0;
      }
    } else {
      pg.ft += dt; const k = Math.min(1, pg.ft / pg.fd);
      pg.x = THREE.MathUtils.lerp(pg.sx, pg.tx, k); pg.z = THREE.MathUtils.lerp(pg.sz, pg.tz, k);
      pg.y = Math.sin(k * Math.PI) * 3.5;
      pg.yaw += wrapAng(Math.atan2(pg.tx - pg.sx, pg.tz - pg.sz) - pg.yaw) * damp(8, dt);
      for (const w of pg.wings) w.w.rotation.z = w.s * Math.sin(t * 30) * 0.9;
      pg.head.rotation.x = 0;
      if (k >= 1) { pg.state = 'ground'; pg.t = 1; pg.tx = pg.x; pg.tz = pg.z; }
    }
    pg.g.position.set(pg.x, GROUND_Y + pg.y, pg.z); pg.g.rotation.y = pg.yaw;
  }
}

function updateAir(dt, blowing, nx, ny, nz, fx, fz, turbo, sucking) {
  if (sucking) {
    airNext += dt * 70;
    while (airNext >= 1) {
      airNext--;
      let idx = -1; for (let i = 0; i < AIRN; i++) if (airLife[i] <= 0) { idx = i; break; }
      if (idx < 0) break;
      const a = (Math.random() - 0.5) * 2 * Math.acos(SUCK_COS) * 0.9, r = SUCK_R * (0.55 + Math.random() * 0.45), life = 0.3 + Math.random() * 0.1;
      const cx = fx * Math.cos(a) - fz * Math.sin(a), cz = fx * Math.sin(a) + fz * Math.cos(a);
      const sx = nx + cx * r, sz = nz + cz * r, sy = GROUND_Y + 0.1 + Math.random() * 0.5;
      airPos[idx * 3] = sx; airPos[idx * 3 + 1] = sy; airPos[idx * 3 + 2] = sz;
      airVel[idx * 3] = (nx - sx) / life; airVel[idx * 3 + 1] = (ny - sy) / life; airVel[idx * 3 + 2] = (nz - sz) / life; airLife[idx] = life;
    }
  } else if (blowing) {
    airNext += dt * (turbo ? 90 : 45);
    while (airNext >= 1) {
      airNext--;
      let idx = -1; for (let i = 0; i < AIRN; i++) if (airLife[i] <= 0) { idx = i; break; }
      if (idx < 0) break;
      const a = (Math.random() - 0.5) * 0.5;
      const cx = fx * Math.cos(a) - fz * Math.sin(a), cz = fx * Math.sin(a) + fz * Math.cos(a), sp = 12 + Math.random() * 6;
      airPos[idx * 3] = nx; airPos[idx * 3 + 1] = ny; airPos[idx * 3 + 2] = nz;
      airVel[idx * 3] = cx * sp; airVel[idx * 3 + 1] = -1.2 + Math.random() * 1.8; airVel[idx * 3 + 2] = cz * sp; airLife[idx] = 0.28 + Math.random() * 0.15;
    }
  }
  for (let i = 0; i < AIRN; i++) {
    if (airLife[i] > 0) {
      airLife[i] -= dt;
      airPos[i * 3] += airVel[i * 3] * dt; airPos[i * 3 + 1] = Math.max(GROUND_Y + 0.05, airPos[i * 3 + 1] + airVel[i * 3 + 1] * dt); airPos[i * 3 + 2] += airVel[i * 3 + 2] * dt;
      if (airLife[i] <= 0) airPos[i * 3 + 1] = -50;
    }
  }
  airGeo.attributes.position.needsUpdate = true;
}

// ---------- feel: faint air streaks and grass that bends ----------
const STREAK = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.04), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }), AIRN);
STREAK.frustumCulled = false; STREAK.renderOrder = 3; STREAK.userData.noOutline = true; scene.add(STREAK);
for (let i = 0; i < AIRN; i++) STREAK.setMatrixAt(i, ZERO);
const _se = new THREE.Euler(0, 0, 0, 'YXZ');
function updateStreaks() {
  for (let i = 0; i < AIRN; i++) {
    if (airLife[i] <= 0) { STREAK.setMatrixAt(i, ZERO); continue; }
    const vx = airVel[i * 3], vz = airVel[i * 3 + 2], sp = Math.hypot(vx, vz) || 1, len = Math.min(0.6, sp * 0.035) * Math.min(1, airLife[i] / 0.12);
    _se.set(-Math.PI / 2, Math.atan2(-vz, vx), 0); _q.setFromEuler(_se);
    _p.set(airPos[i * 3] - vx / sp * len * 0.5, airPos[i * 3 + 1], airPos[i * 3 + 2] - vz / sp * len * 0.5); _s.set(len, 1, 1);
    _m.compose(_p, _q, _s); STREAK.setMatrixAt(i, _m);
  }
  STREAK.instanceMatrix.needsUpdate = true;
}
// grass tufts lean away from the blower, toward the vacuum, flat under the cart, and spring back with a little wobble
const _gq = new THREE.Quaternion(), _gb = new THREE.Quaternion(), _ga = new THREE.Vector3();
function updateGrass(dt, blowing, sucking, nx, nz, fx, fz, bR, bCos) {
  if (!TUFT.n || TUFT.n < 2) return;
  const B = TUFT.base, cart = RIDE.on && G.playing, cx = RIDE.x, cz = RIDE.z, cfx = Math.sin(RIDE.yaw), cfz = Math.cos(RIDE.yaw), t = G.t;
  const near = Math.max(bR, SUCK_R) + 1.5, kIn = damp(16, dt), kOut = damp(4, dt); let dirty = false;
  for (let i = 0; i < TUFT.n; i++) {
    const x = B[i * 8], z = B[i * 8 + 1]; let tx = 0, tz = 0;
    const ddx = x - nx, ddz = z - nz, pd2 = ddx * ddx + ddz * ddz;
    if (pd2 < near * near) {
      const d = Math.sqrt(pd2) + 1e-3;
      if (blowing && d < bR && (ddx * fx + ddz * fz) / d > bCos - 0.15) { const q = (1 - d / bR) * 0.55, fl = 0.9 + 0.1 * Math.sin(t * 17 + i * 1.7); tx = (fx * 0.8 + ddx / d * 0.2) * q * fl; tz = (fz * 0.8 + ddz / d * 0.2) * q * fl; }
      else if (sucking && d < SUCK_R && (d < 1.1 || -(ddx * fx + ddz * fz) / d > SUCK_COS - 0.15)) { const q = (1 - d / SUCK_R) * 0.45, fl = 0.9 + 0.1 * Math.sin(t * 15 + i); tx = -ddx / d * q * fl; tz = -ddz / d * q * fl; }
    }
    if (cart) { const ex = x - cx, ez = z - cz; if (ex * ex + ez * ez < 1.6) { tx = cfx * 1.25; tz = cfz * 1.25; } }
    { const ex = x - player.x, ez = z - player.z, e2 = ex * ex + ez * ez; if (!cart && e2 < 0.2) { const e = Math.sqrt(e2) + 1e-3; tx += ex / e * 0.5; tz += ez / e * 0.5; } }
    const bx = TUFT.bx[i], bz = TUFT.bz[i];
    if (!tx && !tz && Math.abs(bx) + Math.abs(bz) < 0.002) { if (bx || bz) { TUFT.bx[i] = TUFT.bz[i] = 0; dirty = true; _gq.set(B[i * 8 + 2], B[i * 8 + 3], B[i * 8 + 4], B[i * 8 + 5]); _p.set(x, GROUND_Y, z); _s.set(B[i * 8 + 6], B[i * 8 + 7], B[i * 8 + 6]); _m.compose(_p, _gq, _s); TUFT.mesh.setMatrixAt(i, _m); } continue; }
    const k = tx || tz ? kIn : kOut;
    let nbx = bx + (tx - bx) * k, nbz = bz + (tz - bz) * k;
    if (!tx && !tz) { const w = Math.sin(t * 12 + i) * 0.02 * Math.min(1, Math.hypot(bx, bz) * 4); nbx += w * bz; nbz -= w * bx; }
    TUFT.bx[i] = nbx; TUFT.bz[i] = nbz; dirty = true;
    const a = Math.min(1.35, Math.hypot(nbx, nbz));
    _ga.set(nbz, 0, -nbx).normalize(); _gb.setFromAxisAngle(_ga, a); _gq.set(B[i * 8 + 2], B[i * 8 + 3], B[i * 8 + 4], B[i * 8 + 5]); _gq.premultiply(_gb);
    _p.set(x, GROUND_Y, z); _s.set(B[i * 8 + 6], B[i * 8 + 7], B[i * 8 + 6]); _m.compose(_p, _gq, _s); TUFT.mesh.setMatrixAt(i, _m);
  }
  if (dirty) TUFT.mesh.instanceMatrix.needsUpdate = true;
}

// ---------- blow cone on the ground ----------
const blowCone = new THREE.Group(); scene.add(blowCone);
const SUCK_COL = new THREE.Color(0x4aa3e0);
const coneMats = [], rvCone = new THREE.Group(), rvConeMats = [], RV_SUCK_R = 3.4; scene.add(rvCone);
{
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,248,225,0.95)'); gr.addColorStop(0.7, 'rgba(255,248,225,0.45)'); gr.addColorStop(1, 'rgba(255,248,225,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  for (const [R, COS] of [[SUCK_R, SUCK_COS], [TURBO_R, TURBO_COS]]) {
    const half = Math.acos(COS);
    const geo = new THREE.CircleGeometry(R, 24, -Math.PI / 2 - half, half * 2);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false });
    const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; blowCone.add(m); coneMats.push(mat);
  }
  for (const [R, COS, col] of [[RV_SUCK_R, Math.cos(0.75), 0x4aa3e0], [6.4, Math.cos(0.58), 0xffffff]]) {
    const half = Math.acos(COS), geo = new THREE.CircleGeometry(R, 24, -Math.PI / 2 - half, half * 2);
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: 0, depthWrite: false });
    const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; rvCone.add(m); rvConeMats.push(mat);
  }
}
function updateBlowCone(dt, blowing, turbo, nx, nz, sucking) {
  if (!coneMats[0].userData.c0) coneMats[0].userData.c0 = coneMats[0].color.clone();
  coneMats[0].color.copy(SUCK_COL);
  blowCone.position.set(nx, GROUND_Y + 0.05, nz);
  blowCone.rotation.y = player.aim;
  const k = damp(12, dt);
  coneMats[0].opacity += ((sucking ? 0.38 + Math.sin(G.t * 14) * 0.06 : 0) - coneMats[0].opacity) * k;
  coneMats[1].opacity += ((turbo && !sucking ? 0.32 : 0) - coneMats[1].opacity) * k;
}

// ---------- shot aim line ----------
const aimLine = new THREE.Group(); scene.add(aimLine); aimLine.visible = false;
const aimMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false });
for (let k = 0; k < 9; k++) { const d = new THREE.Mesh(k === 8 ? new THREE.RingGeometry(0.5, 0.75, 28) : new THREE.CircleGeometry(0.2, 12), aimMat); d.rotation.x = -Math.PI / 2; d.renderOrder = 20; d.userData.noOutline = true; aimLine.add(d); }
const SHOT_LEN = 8.5;
// the direction a shot would fly: your aim, bent toward the tarp when you point roughly at it
function shotDir(fx, fz, out, want = SHOT_LEN) {
  const dx = PILE.x - player.x, dz = PILE.z - player.z, d = Math.hypot(dx, dz) || 1, c = (dx * fx + dz * fz) / d;
  out.x = fx; out.z = fz; out.d = want;
  // the landing spot snaps onto the tarp when it is close to it
  const lx = player.x + fx * want - PILE.x, lz = player.z + fz * want - PILE.z;
  out.on = Math.hypot(lx, lz) < PILE.r + 1.2 && c > 0.8;
  if (out.on) { const k = 0.6; out.x = fx + (dx / d - fx) * k; out.z = fz + (dz / d - fz) * k; const l = Math.hypot(out.x, out.z); out.x /= l; out.z /= l; out.d = want + (Math.min(d, 10) - want) * k; }
  return out;
}
const _sd = { x: 0, z: 0, on: false, d: SHOT_LEN };
function updateAimLine() {
  const on = G.playing && player.aiming && bagN() > 0; aimLine.visible = on; if (!on) return;
  shotDir(player.slingX, player.slingZ, _sd, player.slingD);
  aimMat.color.set(_sd.on ? 0x9be15d : 0xffffff);
  const H = 1.4 + 0.22 * _sd.d;
  aimLine.children.forEach((m, k) => { const t = k / 8, r = 0.6 + (_sd.d - 0.6) * t, y = k === 8 ? 0.07 : Math.max(0.07, 4 * (H - 0.55) * t * (1 - t) + (1 - t) * 1.1);   // the dots show the arc, the ring where it lands
    m.position.set(player.x + _sd.x * r, GROUND_Y + y, player.z + _sd.z * r); if (k < 8) m.scale.setScalar(0.75 + 0.25 * (1 - t)); });
}
// ---------- leaves ----------
const _nz = new THREE.Vector3(), _tc = { x: 0, z: 0 };
// a leaf tucked against a flower bed, a bench, a tree or the hedge: the blower barely moves it, the vacuum gets it out
function tuckedAt(x, z) {
  if (!LOC.edge && parkClamp(x, z, 2.15, _tc)) return true;
  const list = tuckGrid[cellOf(x, z)];
  for (let k = 0; k < list.length; k++) { const o = list[k]; const r = o.r + 0.35, dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz < r * r) return true; }
  return false;
}
const HINTS = {};   // tips shown once per visit
function updateLeaves(dt) {
  cnt.fill(0);
  for (let i = 0; i < N; i++) if (ST[i] === 2) cnt[cellOf(P[i * 3], P[i * 3 + 2])]++;
  for (let z = 0; z < GZ; z++) for (let x = 0; x < GX; x++) {
    const i = z * GX + x; let s = cnt[i] * 4;
    if (x > 0) s += cnt[i - 1]; if (x < GX - 1) s += cnt[i + 1];
    if (z > 0) s += cnt[i - GX]; if (z < GZ - 1) s += cnt[i + GX];
    blur[i] = s / 8;
  }
  const el = ROUND - G.timeLeft, rate = G.playing ? (G.timeLeft <= FINALE ? 0 : 390 * LV.drop / (ROUND - FINALE) * (el < ACT2 ? 0.8 : (el - ACT2) % 8 < 3 ? 2.2 : 0.5)) : 1.2;   // act 1 a steady fall, act 2 flurries (3 s of leaves raining down every 8 s); 390 × drop leaves fall in the first 40 seconds
  G.spawnAcc += rate * dt;
  while (G.spawnAcc >= 1) {
    G.spawnAcc--;
    if (reservePtr < N) dropFromTree(reservePtr++);
    else if (!G.playing) { const i = (Math.random() * N) | 0; if (ST[i] === 2) dropFromTree(i); }
  }
  const blowing = G.playing && player.blowing, turbo = blowing && player.turbo;
  const bR = turbo ? TURBO_R : BLOW_R, bCos = turbo ? TURBO_COS : BLOW_COS, bF = (turbo ? TURBO_F : BLOW_F) * (LOC.blowK || 1) * (RAIN ? 0.7 : 1);
  const fx = player.fx, fz = player.fz;
  _nz.copy(rig.nozzleLocal); rig.body.localToWorld(_nz);
  const nx = _nz.x, nz = _nz.z, ny = _nz.y;
  if (blowing) { for (const d of dogs) if (d.active) blowAtDog(d, player.x, player.z, fx, fz, bR, bCos); blowAtKids(player.x, player.z, fx, fz, bR, bCos); blowAtGhosts(player.x, player.z, fx, fz, bR, bCos); blowAtCritters(player.x, player.z, fx, fz, bR, bCos); }
  const sucking = G.playing && player.suck && bag.length < BAG_MAX, SR2 = SUCK_R * SUCK_R;
  suckBudget = sucking ? Math.min(4, suckBudget + SUCK_RATE * (RAIN ? 1.4 : 1) * dt) : 0;
  stealBudget = sucking ? Math.min(1.5, stealBudget + SUCK_RATE / 3 * dt) : 0;   // off Hank's tarp: a third of the speed   // the bag only swallows so many leaves per second
  updateAir(dt, blowing, nx, ny, nz, fx, fz, turbo, sucking); updateStreaks();
  setBlowSound(blowing || sucking, turbo, sucking ? 0.01 + bag.length / BAG_MAX : 0);
  updateGrass(dt, blowing, sucking, nx, nz, fx, fz, bR, bCos);
  let rustleN = RIDE.on ? (RIDE.rustle || 0) : 0, tuckN = 0;
  updateBlowCone(dt, blowing || sucking, turbo, nx, nz, sucking);
  // the leaf cannon: everything in the bag comes out in one hard burst
  if (player.shooting) {
    shotDir(player.shotX, player.shotZ, _sd, player.shotDist); const sx = _sd.x, sz = _sd.z, px_ = -sz, pz_ = sx, reach = _sd.d / SHOT_LEN;
    if (bagTrash.length) launchTrash(sx, sz, reach, nx, ny, nz);
    for (let k = Math.min(bag.length, Math.ceil(180 * dt)); k > 0; k--) {
      // short shots go slower and flatter, so the leaves land where the line points
      // a real arc: up high, over whatever is in between, down where the ring points
      const i = bag.pop(), i3 = i * 3, D = Math.max(1, _sd.d - 0.5) * (0.93 + Math.random() * 0.14), H = GROUND_Y + 1.4 + 0.22 * _sd.d, j = (Math.random() - 0.5) * 0.9;
      const vy0 = Math.sqrt(2 * SHOT_G * Math.max(0.3, H - ny)) * (0.96 + Math.random() * 0.08), tt = (vy0 + Math.sqrt(vy0 * vy0 + 2 * SHOT_G * Math.max(0, ny - GROUND_Y - 0.1))) / SHOT_G, sp = D / tt;
      P[i3] = nx + sx * 0.3; P[i3 + 1] = ny; P[i3 + 2] = nz + sz * 0.3;
      V[i3] = sx * sp + px_ * j; V[i3 + 1] = vy0; V[i3 + 2] = sz * sp + pz_ * j; FLY[i] = 1;
      ROT[i3] = Math.random() * 6; ROT[i3 + 1] = Math.random() * 6; ROT[i3 + 2] = Math.random() * 6;
      ST[i] = 1; SETTLED[i] = 0; CREDIT[i] = 1; SRC[i] = 2; if (G.shot) G.shot.ids.push(i);   // shot leaves count, but only blown leaves build the combo
    }
    if (!bag.length) player.shooting = false;
  }
  // walk up to the bin with a full bag: it empties itself, and what is in the bin is safe
  const nearBin = false;
  if (G.playing && nearBin && bagTrash.length) binTrash();
  if (G.playing && nearBin && bag.length) {
    player.shooting = false;
    for (let k = Math.min(bag.length, Math.ceil(70 * dt)); k > 0; k--) {
      const i = bag.pop(), i3 = i * 3;
      P[i3] = nx; P[i3 + 1] = ny + 0.3; P[i3 + 2] = nz; V[i3] = nx; V[i3 + 1] = ny + 0.3; V[i3 + 2] = nz;   // V holds the start point while flying in
      BINT[i] = -Math.random() * 0.15; ST[i] = 4; SETTLED[i] = 0;
    }
    G.binOpen = G.t;
  }

  const pSpeed = Math.hypot(player.vx, player.vz), kick = G.playing && pSpeed > 1.5 && !RIDE.on;
  const dogFx = [];
  for (const d of dogs) if (d.active) { const sp = Math.hypot(d.vx, d.vz), ffx = Math.sin(d.yaw), ffz = Math.cos(d.yaw); dogFx.push({ d, sp, drag: sp > 0.4, dig: d.state === 'dig', fx: ffx, fz: ffz, px: d.x + ffx * 0.3, pz: d.z + ffz * 0.3 }); }
  const kickers = [];
  for (const jg of joggers) if (jg.active) kickers.push(jg);
  if (RV.active && RV.state === 'seek' && RV.stun <= G.t) kickers.push(RV);
  updateTrash(dt, blowing, nx, ny, nz, fx, fz, bR, bCos, bF, sucking);
  const rvS = RV.active && RV.suck && G.playing && RV.bag.length < (RV.cap || 0), rsx = RV.x + RV.fx * 0.8, rsz = RV.z + RV.fz * 0.8, RS2 = RV_SUCK_R * RV_SUCK_R, RS_COS = Math.cos(0.75);
  const rvB = RV.active && RV.blowing && G.playing, rnx = RV.x + RV.fx * 0.6, rnz = RV.z + RV.fz * 0.6, rfx = RV.fx, rfz = RV.fz, big = duelK() === 'blower', RV_R = big ? 7.6 : 6.4, RV_COS = Math.cos(big ? 0.68 : 0.58), RV_F = 42 * (RV.k || 1) * (LOC.blowK || 1) * (big ? 1.3 : 1) * (RAIN ? 0.8 : 1), RR2 = RIVAL.r * RIVAL.r * 0.85, SAFE_R = (RIVAL.r + 0.3) ** 2, SAFE_P = (PILE.r + 0.3) ** 2;
  for (const c of kids) if (c.g.visible && c.jy < 0.4) kickers.push(c);
  for (const gh of ghosts) if (gh.state === 'float' || gh.state === 'boo') kickers.push(gh);
  if (BALL.on && Math.hypot(BALL.vx, BALL.vz) > 1) kickers.push(BALL);
  updateLoose(dt, blowing, nx, nz, fx, fz, bR, bCos, bF, kickers);
  const wx = G.wind.x, wz = G.wind.z, wm = Math.hypot(wx, wz);
  const hankGuards = RV.active && RV.state === 'defend' && Math.hypot(RV.x - player.x, RV.z - player.z) < 2.6;   // Hank right next to you: no stealing
  const t = G.t, R2 = bR * bR, PR2 = PILE.r * PILE.r * 0.85, expG = Math.exp(-dt * (LOC.slide ? 2.2 : 4.5)), dragK = Math.min(1, dt * 7);

  for (let i = 0; i < N; i++) {
    let st = ST[i]; if (st === 0 || st === 3 || st === 5) continue;
    if (st === 6) {   // tumbling over the edge
      const i3 = i * 3; V[i3 + 1] -= 7 * dt; P[i3] += V[i3] * dt; P[i3 + 1] += V[i3 + 1] * dt; P[i3 + 2] += V[i3 + 2] * dt;
      if (P[i3 + 1] < (LOC.around === 'roof' ? -30 : -1.2)) { ST[i] = 0; leaves.setMatrixAt(i, ZERO); continue; }
      ROT[i3] += 8 * dt; ROT[i3 + 2] += 6 * dt; _e.set(ROT[i3], ROT[i3 + 1], ROT[i3 + 2], 'YXZ'); _q.setFromEuler(_e);
      _p.set(P[i3], P[i3 + 1], P[i3 + 2]); _s.setScalar(SC[i]); _m.compose(_p, _q, _s); leaves.setMatrixAt(i, _m); continue;
    }
    if (st === 4) {   // arcing into the bin
      BINT[i] += dt; const i3 = i * 3, k = Math.max(0, Math.min(1, BINT[i] / 0.45));
      const x = V[i3] + (BIN.x - V[i3]) * k, z = V[i3 + 2] + (BIN.z - V[i3 + 2]) * k, y = V[i3 + 1] + (GROUND_Y + 1.25 - V[i3 + 1]) * k + Math.sin(k * Math.PI) * 1.1;
      if (k >= 1) { ST[i] = 5; leaves.setMatrixAt(i, ZERO); G.binned += WT[i] * BIN_MULT; G.binPop += WT[i] * BIN_MULT; G.binLeaves++; continue; }
      ROT[i3] += 9 * dt; ROT[i3 + 1] += 5 * dt; _e.set(ROT[i3], ROT[i3 + 1], ROT[i3 + 2], 'YXZ'); _q.setFromEuler(_e);
      _p.set(x, y, z); _s.setScalar(SC[i]); _m.compose(_p, _q, _s); leaves.setMatrixAt(i, _m);
      continue;
    }
    const i3 = i * 3;
    let px = P[i3], py = P[i3 + 1], pz = P[i3 + 2], vx = V[i3], vy = V[i3 + 1], vz = V[i3 + 2];
    const dens = blur[cellOf(px, pz)];
    const pdx = PILE.x - px, pdz = PILE.z - pz, pd2 = pdx * pdx + pdz * pdz, onRT = RV.active && (px - RIVAL.x) ** 2 + (pz - RIVAL.z) ** 2 < RR2, onTarp = pd2 < PR2 || onRT, rd2 = (px - RIVAL.x) ** 2 + (pz - RIVAL.z) ** 2, safe = pd2 < SAFE_P || (RV.active && rd2 < SAFE_R);   // safe: everything that counts as on a tarp, edge included
    let disturbed = false;
    const steal = RV.active && rd2 < SAFE_R;
    if (sucking && py < 2.5 && (!safe || (steal && !hankGuards))) {   // your own tarp is never sucked; Hank's slowly, unless he stands in your way   // leaves on a tarp are banked: nobody sucks them off, yours or Hank's
      const dx = nx - px, dz = nz - pz, d2 = dx * dx + dz * dz;
      if (d2 < (dens < 2.5 ? SR2 * 1.8 : SR2)) {   // lone leaves come from further away
        const d = Math.sqrt(d2) + 1e-3;
        if (d < 0.7 && bag.length < BAG_MAX && suckBudget >= 1 && (!steal || stealBudget >= 1)) {   // into the bag
          suckBudget--; if (steal) { stealBudget--; G.stolen++; } ST[i] = 3; SETTLED[i] = 0; leaves.setMatrixAt(i, ZERO); bag.push(i);
          continue;
        }
        if ((!steal || d < 1.6) && (d < 1.1 || -(dx * fx + dz * fz) / d > SUCK_COS)) {   // off Hank's tarp only right under the nozzle
          // a swirl into the nozzle: fast near it, a gentle tug at the edge of the cone
          const q = Math.max(0.12, 1 - d / SUCK_R), sp = 3 + 13 * q * q + 3 * q, sw = 0.45 * sp * (PH[i] > 3.14 ? 1 : -1);
          const tvx = dx / d * sp + (-dz / d) * sw, tvz = dz / d * sp + (dx / d) * sw, tvy = (ny - py) * 4 + 0.6;
          const k = Math.min(1, dt * (4 + 10 * q));
          vx += (tvx - vx) * k; vz += (tvz - vz) * k; vy += (tvy - vy) * k;
          if (st === 2) { st = 1; py += 0.03; }
          disturbed = true; rustleN += 0.6;
        }
      }
    }
    if (rvS && py < 2.5 && pd2 > PR2 && rd2 >= SAFE_R) {   // Hank's vacuum (never from your tarp, and never off his own)
      const dx = rsx - px, dz = rsz - pz, d2 = dx * dx + dz * dz;
      if (d2 < RS2) {
        const d = Math.sqrt(d2) + 1e-3;
        if (d < 0.7 && RV.sBudget >= 1 && RV.bag.length < RV.cap) { RV.sBudget--; ST[i] = 3; SETTLED[i] = 0; leaves.setMatrixAt(i, ZERO); RV.bag.push(i); continue; }
        if (d < 1.1 || -(dx * RV.fx + dz * RV.fz) / d > RS_COS) {
          const q = 1 - d / RV_SUCK_R, sp = 3 + 13 * q * q + 3 * q, sw = 0.45 * sp * (PH[i] > 3.14 ? 1 : -1);
          const tvx = dx / d * sp + (-dz / d) * sw, tvz = dz / d * sp + (dx / d) * sw, tvy = (0.45 - py) * 4 + 0.6;
          const k = Math.min(1, dt * (4 + 10 * q));
          vx += (tvx - vx) * k; vz += (tvz - vz) * k; vy += (tvy - vy) * k;
          if (st === 2) { st = 1; py += 0.03; }
          disturbed = true;
        }
      }
    }
    if (blowing) {
      const dx = px - nx, dz = pz - nz, d2 = dx * dx + dz * dz;
      if (d2 < R2 && d2 > 0.0004 && py < 3) {
        const d = Math.sqrt(d2), c = (dx * fx + dz * fz) / d;
        if (c > bCos) {
          const ang = (c - bCos) / (1 - bCos);
          const lone = st === 2 && dens < 2.5, tuck = false;   // (leaves by hedges and beds no longer stick)
          if (tuck) tuckN++;
          const f = bF * (1 - d / bR) * (0.4 + 0.6 * ang) * (st === 2 ? (tuck ? 0.2 : lone ? 0.7 : 1 + Math.min(0.25, dens * 0.006)) : 1) * (RV.active && rd2 < SAFE_R ? 0.05 : onTarp ? 0.25 : 1) * (WT[i] > 1 ? 1.35 : 1);   // Hank's tarp barely moves under your blower
          // push mostly straight ahead and keep leaves low: herding, not launching
          vx += (fx * 0.93 + dx / d * 0.1) * f * dt; vz += (fz * 0.93 + dz / d * 0.1) * f * dt;
          if (lone && !tuck) { const j = (Math.random() - 0.5) * f * 1.6 * dt; vx -= fz * j; vz += fx * j; vy += f * 0.05 * dt; }   // a lone leaf flutters off sideways
          vy += f * (st === 2 ? (turbo ? 0.11 : 0.07) : (turbo ? 0.16 : 0.1)) * SEAS.lift * dt;
          if (st === 2 && f > 3) st = 1;
          if (d < 2.2) { const j = (Math.random() - 0.5) * f * 0.12 * dt; vx -= fz * j; vz += fx * j; }   // close to the mouth they dance
          disturbed = true; HIT[i] = 1; SRC[i] = 1; FLY[i] = 0; if (f > 2) rustleN++;
        }
      }
    }
    if (rvB) {
      const dx = px - rnx, dz = pz - rnz, d2 = dx * dx + dz * dz;
      if (d2 < RV_R * RV_R && d2 > 0.0004 && py < 3) {
        const d = Math.sqrt(d2), c = (dx * rfx + dz * rfz) / d;
        if (c > RV_COS) {
          const ang = (c - RV_COS) / (1 - RV_COS), f = RV_F * (1 - d / RV_R) * (0.4 + 0.6 * ang) * (st === 2 ? 1 / (1 + dens * 0.012) : 1) * (pd2 < SAFE_P ? 0.05 : onTarp ? 0.25 : 1);   // and yours under his
          vx += (rfx * 0.93 + dx / d * 0.1) * f * dt; vz += (rfz * 0.93 + dz / d * 0.1) * f * dt; vy += f * (st === 2 ? 0.09 : 0.13) * dt;
          if (st === 2 && f > 3) st = 1; disturbed = true; HIT[i] = 2; SRC[i] = 0;
        }
      }
    }
    for (let k = 0; k < kickers.length; k++) {
      const jg = kickers[k]; if (py > 0.9 || (jg === RV && safe)) continue;
      const dx = px - jg.x, dz = pz - jg.z, d2 = dx * dx + dz * dz;
      if (d2 < 0.85) { const d = Math.sqrt(d2) + 0.01; vx += jg.vx * 0.7 + dx / d * 2.2; vz += jg.vz * 0.7 + dz / d * 2.2; vy += 1.6 + Math.random() * 1.6; st = 1; disturbed = true; }
    }
    if (kick && py < 0.7 && !safe) {   // walking over a tarp does not scatter it
      const dx = px - player.x, dz = pz - player.z, d2 = dx * dx + dz * dz;
      if (d2 < 0.4) { const d = Math.sqrt(d2) + 0.01; vx += player.vx * 0.4 + dx / d * 1.2; vz += player.vz * 0.4 + dz / d * 1.2; vy += 1 + Math.random(); st = 1; disturbed = true; rustleN += 3; }
    }
    for (let k = 0; k < dogFx.length; k++) {
      const D = dogFx[k], dg = D.d;
      if (D.drag && py < 0.6) {
        const dx = px - dg.x, dz = pz - dg.z, d2 = dx * dx + dz * dz;
        if (d2 < 0.6) {
          vx += (dg.vx * 1.1 - vx) * dragK; vz += (dg.vz * 1.1 - vz) * dragK;
          if (st === 2 && Math.random() < dt * (3 + D.sp)) { st = 1; vy = 0.5 + Math.random() * (0.4 + D.sp * 0.35); }
          disturbed = true;
        }
      }
      if (D.dig && py < 1) {
        const dx = px - D.px, dz = pz - D.pz, d2 = dx * dx + dz * dz;
        if (d2 < 2.2 && Math.random() < dt * 9) {
          const side = (Math.random() - 0.5) * 2.5;
          vx = -D.fx * (3.5 + Math.random() * 3.5) + D.fz * side; vz = -D.fz * (3.5 + Math.random() * 3.5) - D.fx * side; vy = 2.2 + Math.random() * 2.8;
          st = 1; disturbed = true;
        }
      }
    }
    if (st === 1 && FLY[i]) vy -= SHOT_G * dt;   // a shot leaf: like a ball, no wind, no flutter
    else if (st === 1) {
      vy -= SEAS.gravity * dt; vy -= vy * SEAS.drag * dt;
      vx += (wx - vx) * 1.3 * dt; vz += (wz - vz) * 1.3 * dt;
      vx += Math.sin(t * 3.1 + PH[i]) * SEAS.flutter * dt; vz += Math.cos(t * 2.4 + PH[i] * 1.7) * SEAS.flutter * dt;
      const hs = Math.hypot(vx, vz); if (hs > 9) { vx *= 9 / hs; vz *= 9 / hs; }
      if (onTarp && py < GROUND_Y + 1.6) { const kb = Math.exp(-dt * 3.5); vx *= kb; vz *= kb; }   // the tarp catches what lands on it
    } else {
      vx *= expG; vz *= expG;
      if (onTarp) { vx *= expG; vz *= expG; }
      if (wm > 2.6) {
        const shelter = (onTarp ? (STORM && !(BORDER.lvl && pd2 < PR2) ? 0.9 : 0.55) : 1) / (1 + dens * 0.06);
        if (Math.random() < (wm - 2.6) * 0.22 * dt * shelter) { st = 1; vy = 1 + Math.random() * 1.6; vx += wx * 0.4; vz += wz * 0.4; disturbed = true; }
        else { vx += wx * 0.25 * dt * shelter; vz += wz * 0.25 * dt * shelter; }
      }
      if (vx * vx + vz * vz < 0.0004) { vx = 0; vz = 0; }
    }
    if (pd2 < 64 && !onTarp) {
      const hs = Math.hypot(vx, vz);
      if (hs > 1) {
        const pd = Math.sqrt(pd2), dot = (vx * pdx + vz * pdz) / (hs * pd);
        if (dot > 0.5) { const k = Math.min(1, dt * 5); vx += (pdx / pd * hs - vx) * k; vz += (pdz / pd * hs - vz) * k; }
      }
    }
    px += vx * dt; py += vy * dt; pz += vz * dt;
    if (BORDER.k > 0 && py < GROUND_Y + BORDER.h && G.playing) {   // tarp border: a share of the leaves that would leave your tarp stay on it
      const ox = P[i3] - PILE.x, oz = P[i3 + 2] - PILE.z, nx2 = px - PILE.x, nz2 = pz - PILE.z, RB = PILE.r - 0.12;
      if (ox * ox + oz * oz < RB * RB && nx2 * nx2 + nz2 * nz2 >= RB * RB && ((i * 0.618034) % 1) < BORDER.k && !(player.suck && (px - player.x) ** 2 + (pz - player.z) ** 2 < (SUCK_R + 1) ** 2)) {
        const nl = Math.hypot(nx2, nz2) || 1, ux = nx2 / nl, uz = nz2 / nl; px = PILE.x + ux * (RB - 0.04); pz = PILE.z + uz * (RB - 0.04);
        const vn = vx * ux + vz * uz; if (vn > 0) { vx -= 1.5 * vn * ux; vz -= 1.5 * vn * uz; } vx *= 0.5; vz *= 0.5;
      }
    }
    if (WATER && py < GROUND_Y + 0.3 && WATER.inWater(px, pz)) {   // into the ditch or the creek: it floats away
      ST[i] = 0; SETTLED[i] = 0; leaves.setMatrixAt(i, ZERO);
      if (G.playing) { G.lost += WT[i]; if (G.t - (G.lostPop || -9) > 0.8) { G.lostPop = G.t; popText('splash!', px, pz, 'bad'); if (!G.lostHint) { G.lostHint = true; showBanner(LOC.around === 'farm' ? 'Leaves that land in the ditch float away!' : 'Leaves that land in the creek float away!', null, 2.6); } } }
      continue;
    }
    // leaves stop in front of the hedge (not under it) and bounce back a little, so you can blow them out again
    if (LOC.edge && G.playing && (!LOC.edgeBack || pz > -PB * 0.5) && parkClamp(px, pz, 0.7, _c)) {
      const ox = px - _c.x, oz = pz - _c.z, ol = Math.hypot(ox, oz) || 1;
      P[i3] = px; P[i3 + 1] = Math.max(py, GROUND_Y + 0.3); P[i3 + 2] = pz; V[i3] = vx * 0.6 + ox / ol * 2.5; V[i3 + 1] = 1.2; V[i3 + 2] = vz * 0.6 + oz / ol * 2.5;
      ST[i] = 6; SETTLED[i] = 0; G.lost += WT[i];
      if (G.t - (G.lostPop || -9) > 0.7) { G.lostPop = G.t; popText('lost!', px, pz, 'bad'); if (!G.lostHint) { G.lostHint = true; showBanner(LOC.around === 'roof' ? 'Leaves that blow off the roof are gone for good!' : 'Leaves that blow into the water are gone for good!', null, 2.6); } }
      continue;
    }
    if (parkClamp(px, pz, LOC.edge ? 0.7 : 1.95, _c)) { const ix = _c.x - px, iz = _c.z - pz, il = Math.hypot(ix, iz) || 1; px = _c.x; pz = _c.z; vx = vx * -0.3 + ix / il * 0.9; vz = vz * -0.3 + iz / il * 0.9; }
    const list = obsGrid[cellOf(px, pz)];
    for (let k = 0; k < list.length; k++) {
      const o = list[k]; if (py > o.h + GROUND_Y) continue;
      const dx = px - o.x, dz = pz - o.z, d2 = dx * dx + dz * dz;
      if (d2 < o.r * o.r) { const d = Math.sqrt(d2) + 1e-4; px = o.x + dx / d * o.r; pz = o.z + dz / d * o.r; const vn = (vx * dx + vz * dz) / d; if (vn < 0) { vx -= 1.3 * vn * dx / d; vz -= 1.3 * vn * dz / d; } }
    }
    const rest = GROUND_Y + 0.025 + Math.min(blur[cellOf(px, pz)], 160) * SEAS.pileK * (0.2 + 0.8 * OFF[i]);
    if (py <= rest) {
      if (st === 1 && vy <= 0) { st = 2; vy = 0; const k = FLY[i] ? 0.12 : 0.45; vx *= k; vz *= k; FLY[i] = 0; }
      if (st === 2) { py += (rest - py) * Math.min(1, dt * 10); vy = 0; } else py = rest;
    } else if (st === 2) {
      if (py - rest > 0.05) st = 1; else py += (rest - py) * Math.min(1, dt * 10);
    }
    if (st === 1) {
      const sp = 0.6 + Math.min(3, Math.abs(vy) + Math.hypot(vx, vz) * 0.25);
      ROT[i3] += SPIN[i * 2] * dt * sp; ROT[i3 + 2] += SPIN[i * 2 + 1] * dt * sp; ROT[i3 + 1] += SPIN[i * 2] * 0.3 * dt;
    } else {
      const k = Math.min(1, dt * 7), tx = -Math.PI / 2 + (OFF[i] - 0.5) * 0.45;
      ROT[i3] = tx + wrapAng(ROT[i3] - tx) * (1 - k);
      ROT[i3 + 2] = wrapAng(ROT[i3 + 2]) * (1 - k);
    }
    const moving = st === 1 || disturbed || vx !== 0 || vz !== 0 || Math.abs(py - rest) > 0.002 || Math.abs(ROT[i3 + 2]) > 0.01;
    P[i3] = px; P[i3 + 1] = py; P[i3 + 2] = pz; V[i3] = vx; V[i3 + 1] = vy; V[i3 + 2] = vz; ST[i] = st;
    if (moving || !SETTLED[i]) {
      _e.set(ROT[i3], ROT[i3 + 1], ROT[i3 + 2], 'YXZ'); _q.setFromEuler(_e);
      _p.set(px, py, pz); _s.setScalar(SC[i]); _m.compose(_p, _q, _s); leaves.setMatrixAt(i, _m);
      SETTLED[i] = moving ? 0 : 1;
    }
  }
  leaves.instanceMatrix.needsUpdate = true;
  if (false) { HINTS.tuck = true; showBanner('Leaves stuck by the hedge or a bed? Suck them up', null, 3.2); }
  if (false && bag.length >= BAG_MAX * 0.5 && Math.hypot(player.x - PILE.x, player.z - PILE.z) > 9) { HINTS.far = true; showBanner(isTouch ? 'Far from your tarp? Drag from suck and shoot: long shots score +50%' : 'Far from your tarp? Right mouse to shoot: long shots score +50%', null, 3.6); }
  const rk = G.playing ? Math.min(1, rustleN / 40) : 0; G.rustle = (G.rustle || 0) + (rk - (G.rustle || 0)) * damp(rk > (G.rustle || 0) ? 14 : 5, dt); setRustle(G.rustle);
}

// ---------- camera, tree fading, pile arrow ----------
const camTarget = new THREE.Vector3(0, 0, 0), camPos = new THREE.Vector3(0, 30, 40);
function updateCamera(dt) {
  const ov = window.__camOverride; if (ov) { camera.position.set(...ov.pos); camera.lookAt(...ov.look); return; }
  if (!G.playing && $('endScreen').hidden) {
    const a = G.t * 0.07;
    camera.position.set(Math.sin(a) * 24, 30, Math.cos(a) * 19); camera.lookAt(0, 4, 0); return;
  }
  const dist = (innerWidth < innerHeight ? 1.25 : 0.9) * (window.__camZoom || 1);   // __camZoom: test-only overview
  const tx = THREE.MathUtils.clamp(player.x + player.vx * 0.25, -PA + 6, PA - 6), tz = THREE.MathUtils.clamp(player.z + player.vz * 0.25, -PB + 3, PB - 2);
  const k = damp(4, dt);
  camTarget.x += (tx - camTarget.x) * k; camTarget.z += (tz - 1.5 - camTarget.z) * k;
  camPos.set(camTarget.x, 14 * dist, camTarget.z + 12.5 * dist);
  camera.position.lerp(camPos, damp(10, dt)); camera.lookAt(camTarget);
  if (G.shake > 0.002) { const a = G.shake; camera.position.x += (Math.random() - 0.5) * a; camera.position.y += (Math.random() - 0.5) * a; G.shake *= Math.exp(-dt * 9); }
}
// a small blue pointer over your head, drawn on top of everything, so you never lose yourself behind a trunk or a crowd
const meMark = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.36, 4), new THREE.MeshBasicMaterial({ color: 0x2f7fd0, depthTest: false, transparent: true }));
meMark.rotation.x = Math.PI; meMark.renderOrder = 11; meMark.visible = false; meMark.userData.noOutline = true;
const meMarkEdge = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.48, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true }));
meMarkEdge.renderOrder = 10; meMarkEdge.position.y = -0.02; meMarkEdge.userData.noOutline = true; meMark.add(meMarkEdge); scene.add(meMark);
function updateMeMark() { meMark.visible = G.playing; meMark.position.set(player.x, 2.35 + Math.sin(G.t * 4) * 0.08, player.z); meMark.rotation.y = G.t * 1.5; }
function updateTreeFade(dt) {
  for (const t of trees) {
    let target = 1;
    if (G.playing) {
      const hides = (o, far, side) => { const dz = t.z - o.z; return dz > -1.5 && dz < far && Math.abs(t.x - o.x) < side; };   // a crown between the camera and this spot
      if (hides(player, 15, 4) || hides(PILE, 11, PILE.r + 1.5) || (RV.active && hides(RIVAL, 11, RIVAL.r + 1))) target = 0.13;
    }
    t.fade += (target - t.fade) * damp(6, dt);
    for (const m of t.mats) { m.opacity = t.fade; m.depthWrite = t.fade > 0.95; const om = outlineCache.get(m); if (om) { om.opacity = t.fade; om.visible = t.fade > 0.85; } }   // no dark outline blobs while a crown is see-through
  }
}
const _pv = new THREE.Vector3();
function updatePileArrow() {
  if (!G.playing) { ui.pileArrow.hidden = true; return; }
  _pv.set(PILE.x, GROUND_Y + 0.5, PILE.z).project(camera);
  const onScreen = _pv.z < 1 && Math.abs(_pv.x) < 0.9 && Math.abs(_pv.y) < 0.85;
  if (onScreen) { ui.pileArrow.hidden = true; return; }
  let x = _pv.x, y = _pv.y; if (_pv.z > 1) { x = -x; y = -y; }
  const m = Math.max(Math.abs(x) / 0.85, Math.abs(y) / 0.72); x /= m; y /= m;
  ui.pileArrow.hidden = false;
  ui.pileArrow.style.transform = `translate(${(x + 1) / 2 * innerWidth}px, ${(1 - y) / 2 * innerHeight}px) rotate(${Math.atan2(x, y) * 180 / Math.PI}deg)`;
}

// ---------- start ----------
