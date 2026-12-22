// ---------- every level in a world looks and plays a little different ----------
// level 2: you and Hank start on each other's side and more stuff lies around; bunting only where the story fits (market day, last hole, last bell, open day, trick or treat)
// level 3: the tarps move to a new spot where there is room, and the storm has blown branches onto the lawn
const LOOSE_EXTRA = {
  park: [['chair'], []], market: [['chair'], []], house: [['gnome'], []], ruin: [['chair'], []], golf: [['chair'], []],
  school: [['ball'], []], farm: [['chair'], []], zoo: [['ball'], []], tree: [['box'], []], pumpkin: [['pumpkin'], []],
};
LOOSE.forEach(p => { p.lv = [1, 1, 1]; });
{ const ex = LOOSE_EXTRA[LOC.icon] || [[], []]; let k = LOOSE.length;
  for (const [j, set] of ex.entries()) for (const kind of [...set, ...(j ? ['branch'] : [])]) { const p = buildLoose(kind, k++); p.lv = [0, j ? 0 : 1, j ? 1 : 0]; LOOSE.push(p); } }
const BUNT = new THREE.Group(); BUNT.visible = false; scene.add(BUNT);
if (LOC.around !== 'forest' || LOC.night) {
  const ring = loopPath(rrect(INNER.hx + 1.0, INNER.hz + 1.0, INNER.r + 1.0, 0.5)), n = Math.max(10, Math.round(ring.len / 8.5)), poleM = lam({ color: 0xf4efe4 }), ropeM = lam({ color: 0x5a4a42 });
  const cols = LOC.night ? [0xf06a1e, 0x2a2236, 0x8a4ad6, 0xf5c842] : [0xe0483a, 0xf5c842, 0x3b7bd6, 0x4aa85a, 0xd65ab8, 0xf4efe4];
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.2, 0, 0, 0.2, 0, 0, 0, -0.42, 0], 3)); tri.computeVertexNormals();
  const pts = []; for (let i = 0; i < n; i++) pts.push(ring.at(i / n * ring.len));
  const flags = new THREE.InstancedMesh(tri, tm({ color: 0xffffff, side: THREE.DoubleSide }), n * 14), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); let f = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n]; mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.3, 6), poleM, a.x, 1.65, a.z, BUNT, false);
    const L = Math.hypot(b.x - a.x, b.z - a.z), ang = Math.atan2(b.x - a.x, b.z - a.z), sag = (t) => 3.2 - Math.sin(t * Math.PI) * 0.55;
    for (const [t0, t1] of [[0, 0.5], [0.5, 1]]) { const x0 = a.x + (b.x - a.x) * t0, z0 = a.z + (b.z - a.z) * t0, x1 = a.x + (b.x - a.x) * t1, z1 = a.z + (b.z - a.z) * t1, y0 = sag(t0), y1 = sag(t1), l = Math.hypot(L / 2, y1 - y0);
      const r = mesh(new THREE.CylinderGeometry(0.015, 0.015, l, 3), ropeM, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, BUNT, false); r.rotation.order = 'YXZ'; r.rotation.y = ang; r.rotation.x = Math.PI / 2 - Math.atan2(y1 - y0, L / 2); }
    const nf = Math.min(14, Math.floor(L / 0.6)); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang + Math.PI / 2);
    for (let k = 1; k < nf; k++) { const t = k / nf; m4.compose(new THREE.Vector3(a.x + (b.x - a.x) * t, sag(t), a.z + (b.z - a.z) * t), q, new THREE.Vector3(1, 1, 1)); flags.setMatrixAt(f, m4); flags.setColorAt(f++, c.set(cols[(k + i) % cols.length])); }
  }
  flags.count = f; flags.userData.noOutline = true; BUNT.add(flags);
}
function tarpSpotOK(x, z, ox, oz) {
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; if (!insidePark(x + Math.cos(a) * PILE.r, z + Math.sin(a) * PILE.r, 0.7)) return false; }
  if (obstacles.some(o => o !== BIN.obs && Math.hypot(x - o.x, z - o.z) < o.r * 0.8 + PILE.r + 0.3)) return false;
  if (WATER && WATER.dist(x, z) < WATER.w / 2 + PILE.r + 0.7) return false;
  if (LOC.pen && Math.hypot(x - LOC.pen[0], z - LOC.pen[1]) < PILE.r + 4) return false;
  if (Math.hypot(x - LOC.start[0], z - LOC.start[1]) < PILE.r + 0.8) return false;
  return ox === undefined || Math.hypot(x - ox, z - oz) > PILE.r * 2 + 6;
}
const TARP_SETS = (() => {
  const [px, pz] = LOC.pile, [ax, az] = LOC.alt, ok = [];
  for (let x = -PA; x <= PA; x += 0.5) for (let z = -PB; z <= PB; z += 0.5) if (tarpSpotOK(x, z)) ok.push([x, z]);
  // level 3: a new spot for each tarp, as far as possible from where they were in levels 1 and 2
  const far = (q, list) => Math.min(...list.map(([x, z]) => Math.hypot(q[0] - x, q[1] - z)));
  let best = null, bs = 3.5;
  for (const m of ok) { const fm = far(m, [[px, pz], [ax, az]]); if (fm < bs) continue;
    for (const h of ok) { if (Math.hypot(m[0] - h[0], m[1] - h[1]) < PILE.r * 2 + 6) continue; const sc = Math.min(fm, far(h, [[px, pz], [ax, az]])); if (sc > bs) { bs = sc; best = [m[0], m[1], h[0], h[1]]; } } }
    return [[px, pz, ax, az], [ax, az, px, pz], best || [ax, az, px, pz]];
})();
let variantNow = -1;
function levelVariant() {
  const v = levelIdx % 3, t = TARP_SETS[v];
  BUNT.visible = [3, 14, 17, 19, 28].includes(levelIdx);
  PILE_HOME.x = t[0]; PILE_HOME.z = t[1]; PILE_ALT.x = t[2]; PILE_ALT.z = t[3]; RIVAL_HOME.x = t[2]; RIVAL_HOME.z = t[3];
  if (!G.playing && variantNow !== levelIdx) { variantNow = levelIdx; movePile(PILE_HOME.x, PILE_HOME.z); resetRivalTarp(); placeBin(); regridBin(); resetLoose(); }
}

// ---------- snowfall (winter) ----------
let snow = null;
if (LOC.snow) {
  const n = 900, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 60; pos[i * 3 + 1] = Math.random() * 20; pos[i * 3 + 2] = (Math.random() - 0.5) * 50; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.9, depthWrite: false })); scene.add(snow);
}
function updateSnow(dt) {
  if (!snow) return; const a = snow.geometry.attributes.position, p = a.array;
  for (let i = 0; i < p.length; i += 3) { p[i + 1] -= dt * (1.2 + (i % 7) * 0.12); p[i] += (G.wind.x * 0.3 + Math.sin(G.t + i) * 0.3) * dt; p[i + 2] += G.wind.z * 0.3 * dt; if (p[i + 1] < 0) { p[i + 1] = 20; p[i] = camTarget.x + (Math.random() - 0.5) * 60; p[i + 2] = camTarget.z + (Math.random() - 0.5) * 50; } }
  a.needsUpdate = true;
}

// ---------- night: a head torch for you, and glowing pumpkins ----------
let headLamp = null;
if (LOC.night) {
  headLamp = new THREE.PointLight(0xffe2b0, 30, 13, 1.6); scene.add(headLamp);
  scene.fog.near = 26; scene.fog.far = 95;
}
addOutlines(scene);
applySeason(season);
levelIdx = BOOT_LVL != null && LEVELS[BOOT_LVL] && locOf(BOOT_LVL) === LOCI && unlocked(season, BOOT_LVL) ? BOOT_LVL : locOf(highestUnlocked(season)) === LOCI ? highestUnlocked(season) : LOCI * 3; LV = LEVELS[levelIdx];
try { localStorage.setItem(LOC_KEY, JSON.stringify({ loc: LOCI, lvl: levelIdx })); } catch (e) { }
renderMenu();
resetLeaves();
drawPileLabel(0);
let lastT = performance.now();
const PERF = { t: 0, n: 0, pr: renderer.getPixelRatio() };
function frame(now) {
  const dt = Math.max(0, Math.min(0.033, (now - lastT) / 1000)); lastT = now;
  if (G.paused) { renderer.render(scene, camera); requestAnimationFrame(frame); return; }
  G.t += dt;
  if (G.playing) { G.timeLeft -= dt; readInput(); updatePlayer(dt); if (RIDE.on) G.tCart += dt; else if (input.suck && LV.suck) G.tSuck += dt; else if (player.blowing) G.tBlow += dt; }
  animatePlayer(dt, G.t);
  updateWind(dt);
  for (const d of dogs) { updateDog(d, dt); animateDog(d, dt, G.t); }
  updateKids(dt);
  updatePigeons(dt, G.t);
  updateCars(dt);
  updateLeaves(dt);
  if (fountain.ready) updateFountain(G.t);
  updateJoggers(dt);
  updateRival(dt);
  updateBuggy(dt, BUG); updateBuggy(dt, HBUG);
  updateRide(dt);
  updateBigPile(); updateHankHorn(); updateRain(dt); updateMusic();
  if (G.playing && !G.duelSaid && ROUND - G.timeLeft > 2.6) { G.duelSaid = true; const d = duelOf(levelIdx); if (d && RV.active) showBanner(d.say, null, 2.8); }
  updateGhosts(dt); updateCritters(dt); updateWater(dt); updateBall(dt); updateSnow(dt);
  if (BORDER.lvl) { BORDER.g.position.set(PILE.x, GROUND_Y, PILE.z); if (BORDER.wob > 0) { BORDER.wob = Math.max(0, BORDER.wob - dt * 3); if (BORDER.net) BORDER.net.scale.set(1 + Math.sin(G.t * 40) * 0.03 * BORDER.wob, 1, 1 + Math.cos(G.t * 40) * 0.03 * BORDER.wob); } }
  if (headLamp) headLamp.position.set(player.x + player.fx * 1.2, 2.6, player.z + player.fz * 1.2);
  if (fountain.foam) for (const f of fountain.foam) { const k = Math.sin(G.t * 0.7 + f.userData.p); f.material.opacity = 0.5; f.scale.x = 1 + k * 0.25; }
  if (fountain.steam) for (const st of fountain.steam) { const k = ((G.t * 0.35 + st.userData.p) % 2) / 2; st.position.y = GROUND_Y + 1 + k * 2; st.scale.setScalar(0.6 + k * 1.4); st.material.opacity = 0.28 * (1 - k); }
  if (fountain.flag) fountain.flag.rotation.y = Math.sin(G.t * 2.3) * 0.3 + Math.sin(G.t * 5.1) * 0.08;
  if (G.playing && LV.move && !G.moved && G.timeLeft <= ROUND / 2) {
    G.moved = true;
    countPile(); G.banked = G.score - Math.floor(G.bonus) - G.binned;
    if (RV.active) {   // swap tarps with Hank: both keep their points, both piles go flying
      RV.banked = RV.score - Math.floor(RV.bonus); const ox = PILE.x, oz = PILE.z;
      // every leaf on either tarp right now is already scored: it only counts again once it has been blown off and back on
      { const a2 = (PILE.r * 1.15) ** 2, b2 = (RIVAL.r * 1.15) ** 2; for (let i = 0; i < N; i++) { const x = P[i * 3], z = P[i * 3 + 2]; if ((x - PILE.x) ** 2 + (z - PILE.z) ** 2 < a2 || (x - RIVAL.x) ** 2 + (z - RIVAL.z) ** 2 < b2) SW[i] = 1; } }
      scatterLeaves(PILE.x, PILE.z, PILE.r * 1.1, 4); scatterLeaves(RIVAL.x, RIVAL.z, RIVAL.r * 1.1, 4);
      movePile(RIVAL.x, RIVAL.z); moveRivalTarp(ox, oz); G.lastN = 0; countPile();
      showBanner('Swap! You and Hank trade tarps', null, 3);
    } else { movePile(PILE_ALT.x, PILE_ALT.z); G.lastN = 0; CREDIT.fill(0); showBanner('The tarp moves! Points kept', null, 3); }
  }
  if (false && G.shot && !player.shooting && G.t - G.shot.t > 2.4) {   // (bullseye and long-shot bonuses retired: a shot simply counts)
    const sh = G.shot; G.shot = null; let on = 0, w = 0; const r2 = PILE.r * PILE.r;
    for (const i of sh.ids) if ((ST[i] === 1 || ST[i] === 2) && P[i * 3 + 1] < 1.5 && (P[i * 3] - PILE.x) ** 2 + (P[i * 3 + 2] - PILE.z) ** 2 < r2) { on++; w += WT[i]; }
    if (G.playing && sh.ids.length >= 12 && on >= sh.ids.length * 0.8) { award(Math.round(w * 0.5), PILE.x, PILE.z); G.bullN++; G.bullPts += Math.round(w * 0.5); popText('Bullseye! +50%', PILE.x, PILE.z, 'big'); jingle([7, 11, 14], 0.07, 0.06); }
    if (G.playing && sh.d >= 8 && sh.ids.length >= 8 && on >= sh.ids.length * 0.5) { award(Math.round(w * 0.5), PILE.x, PILE.z + 1.2); G.longN = (G.longN || 0) + 1; popText('Long shot! +50%', PILE.x, PILE.z + 1.5, 'big'); jingle([9, 12, 16], 0.07, 0.06); }   // from far away, over everything in between
  }
  pileRing.children.forEach((m, i) => { if (i < 14) m.rotation.z = G.t * 0.35; });
  G.pulse = (G.pulse || 0) * Math.exp(-dt * 5);
  { const k = 1 + Math.sin(G.t * 3) * 0.025 + G.pulse * 0.12; pileRing.scale.set(k, 1, k); }
  updatePuffs(dt); updateAmbience(G.t);
  updateCamera(dt);
  updateTreeFade(dt);
  updateMeMark();
  updatePileArrow();
  G.countT -= dt;
  if (G.countT <= 0) {
    G.countT = 0.2;
    countPile();
    if (G.playing) {
      ui.goalChip.classList.toggle('reached', G.score >= goalOf());
      if (RV.active) {   // the race with Hank: a tug-of-war bar plus who leads and by how much
        const me = Math.max(0, G.score), h = Math.max(0, RV.score), tot = me + h, d = me - h, close = tot > 0 && Math.abs(d) <= Math.max(15, 0.08 * Math.max(me, h));
        const share = tot > 0 ? me / tot * 100 : 50; $('raceMe').style.width = share + '%'; $('raceHank').style.width = (100 - share) + '%';
        const st = tot === 0 ? 'Beat Hank!' : close ? 'Neck and neck!' : d > 0 ? `You lead by ${fmt(d)}` : `Hank leads by ${fmt(-d)}`, cls = tot === 0 ? '' : close ? 'tie' : d > 0 ? 'me' : '';
        if (st !== G.raceTxt) { G.raceTxt = st; $('raceTxt').textContent = st; $('raceStat').className = 'rstat ' + cls; }
      }
      if (ROUND - G.timeLeft >= ACT2 && !G.act2) { G.act2 = true; if (LV.gust || LV.dogs > 1) { showBanner('The wind picks up!', null, 2); if (audio) jingle([2, 5, 9], 0.08, 0.05); } }
      if (G.timeLeft <= FINALE && !G.finale) { G.finale = true; ui.timeChip.classList.add('finale'); $('hud').classList.add('showdown'); showBanner(vsHank() ? (G.score > RV.score ? 'Final 15 seconds! Hold your lead' : 'Final 15 seconds! Catch Hank') : 'Final 15 seconds!', null, 2.4); if (audio) jingle([4, 7, 9], 0.1, 0.05); }
      const s = Math.max(0, Math.ceil(G.timeLeft));
      ui.time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      ui.timeChip.classList.toggle('low', G.timeLeft <= 10);
      if (s <= 5 && s > 0 && s !== G.lastTick) { G.lastTick = s; tick(s <= 3); }
    }
  }
  if (G.playing) {
    // the score runs up one by one instead of jumping
    if (G.shown > G.score) G.shown = G.score;
    else if (G.shown < G.score) { G.shown = Math.min(G.score, G.shown + Math.max(1, Math.round((G.score - G.shown) * dt * 6))); const c = ui.score.closest('.chip'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
    ui.score.textContent = fmt(G.shown);
    { const pb = progress[season].best[levelIdx] || 0; if (pb > 0 && !G.beatBest && G.score > pb) { G.beatBest = true; popText('New best!', player.x, player.z, 'combo'); if (audio) jingle([7, 9, 12], 0.07, 0.05); } }
    const bf = bag.length / BAG_MAX, sb = $('suckBtn');
    // feedback for every leaf that goes in: a pop, a tiny buzz, the sack swells
    const got = bag.length - (G.lastBag ?? 0); G.lastBag = bag.length;
    if (got > 0 && player.suck) { suckTick -= dt; if (suckTick <= 0) { slurp(bf); suckTick = 0.09; } rig.sackPop = Math.min(0.25, rig.sackPop + got * 0.04); buzz(6); }
    if (got > 0 && bag.length >= BAG_MAX) { thunk(); buzz(35); G.shake = Math.max(G.shake || 0, 0.08); }
    rig.sackPop *= Math.exp(-dt * 10);
    const sk = bag.length ? 0.45 + 0.75 * bf + rig.sackPop : 0.001; rig.sack.scale.x += (sk - rig.sack.scale.x) * damp(14, dt);
    rig.sack.scale.y = rig.sack.scale.z = rig.sack.scale.x; rig.sack.rotation.z = Math.sin(G.t * 7) * 0.08 * player.amp;
    updateAimLine();
    
    BIN.marker.visible = false; BIN.arrow.position.y = 2.1 + Math.sin(G.t * 5) * 0.18;
    BIN.lid.rotation.x += ((G.t - G.binOpen < 0.6 ? -1.6 : 0) - BIN.lid.rotation.x) * damp(12, dt);
    if (bf >= 1 && player.suck && !player.fullHinted) { player.fullHinted = true; showBanner(isTouch ? 'Bag full! Drag from suck, let go = shoot' : 'Bag full! Right mouse, let go = shoot', null, 3.2); }
    if (!bag.length) player.fullHinted = false;
    // the combo: blown leaves landing on the tarp one after another (see COMBO_A, COMBO_B, COMBO_GAP)
    { const live = G.streak > 0 && G.t - G.lastGain < COMBO_GAP, chip = ui.score.closest('.chip');
      chip.classList.toggle('building', live && G.mult === 1);
      if (G.mult > 1) $('comboFill').style.width = Math.max(0, 100 - (G.t - G.lastGain) / COMBO_GAP * 100) + '%';
      else if (live) $('comboFill').style.width = Math.min(100, G.streak / COMBO_A * 100) + '%';
      const lbl = G.mult === 1 ? (live ? `Combo ${G.streak}/${COMBO_A}` : 'On the pile') : G.mult < 2 ? `Combo ×1.5 · ${Math.min(G.streak, COMBO_B)}/${COMBO_B}` : 'Combo ×2!';
      if (lbl !== G.lblTxt) { G.lblTxt = lbl; $('scoreLbl').textContent = lbl; } }
    $('bagFill').style.width = (bf * 100) + '%'; sb.classList.toggle('on', player.suck); sb.classList.toggle('full', bf >= 1);
    const hb = $('hornBtn'), th = LV.horn ? threatInfo() : 0;
    hb.classList.toggle('cool', G.horns <= 0); $('hornKey').textContent = '●'.repeat(G.horns) + '○'.repeat(HORN_MAX - G.horns);
    hb.classList.toggle('on', th === 2 && G.horns > 0);
    hornRange.visible = th > 0 && G.horns > 0; hornRange.position.set(player.x, GROUND_Y + 0.07, player.z); hrMat.color.set(th === 2 ? 0x9be15d : 0xffd21f); hrMat.opacity = th === 2 ? 0.6 + Math.sin(G.t * 10) * 0.2 : 0.4;
    if (hornRing.visible) { const k = (G.t - hornRing.userData.t0) / 0.9; if (k >= 1) hornRing.visible = false; else { hornRing.scale.setScalar(0.5 + Math.min(1, k * 2.2) * 9.5); hornRing.material.opacity = 0.85 * (1 - k * k); } }
  }
  if (!ui.banner.hidden && G.t > bannerUntil) ui.banner.hidden = true;
  if (G.playing && G.timeLeft <= 0) endGame();
  // slower phone? render at a lower resolution, and drop the shadows if that is not enough
  if (G.playing) {
    PERF.t += dt; PERF.n++;
    if (PERF.t > 3) {
      const avg = PERF.t / PERF.n; PERF.t = 0; PERF.n = 0;
      if (avg > 0.026 && PERF.pr > 1) { PERF.pr = Math.max(1, PERF.pr - 0.5); renderer.setPixelRatio(PERF.pr); renderer.setSize(innerWidth, innerHeight); }
      else if (avg > 0.028 && sun.castShadow) sun.castShadow = false;
    }
  }
  if (window.__simLeft > 0) { window.__simLeft--; const nt = lastT + 33; setTimeout(() => frame(nt), 0); return; }   // test-only fast forward
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__leafstorm = { tuckedAt, TUFT, LOOSE, TARP_SETS, blur, GX, GZ, insidePark, parkClamp, obstacles, RIVAL, LOC, CREDIT, get levelIdx() { return levelIdx; }, ghosts, BALL, WT, BUG, RIDE, toggleRide, get progress() { return progress; }, applyUpgrades, renderShop, UP, RV, RIVAL, trash, bagTrash, G, player, dog, dogs, kids, bag, horn, input, BIN, ST, P, PILE, joggers, scatterLeaves, get LV() { return LV; }, setLevel(i) { levelIdx = i; } };

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
