// ---------- UI ----------
const $ = id => document.getElementById(id);
const ui = { time: $('time'), timeChip: $('timeChip'), score: $('score'), goal: $('goal'), goalChip: $('goalChip'), banner: $('banner'), bText: $('bannerText'), bArrow: $('bannerArrow'), pileArrow: $('pileArrow') };
if (isTouch) { $('keysDesktop').hidden = true; $('keysTouch').hidden = false; $('suckKey').textContent = 'suck button'; }
let bannerUntil = 0;
function showBanner(text, angleDeg, secs) {
  ui.bText.textContent = text;
  if (angleDeg === null) ui.bArrow.hidden = true; else { ui.bArrow.hidden = false; ui.bArrow.style.transform = `rotate(${angleDeg}deg)`; }
  ui.banner.hidden = false; bannerUntil = G.t + secs;
}
window.__pile = PILE;
function movePile(x, z) {
  const dx = x - PILE.x, dz = z - PILE.z;
  for (const o of pileObjs) { o.position.x += dx; o.position.z += dz; }
  PILE.x = x; PILE.z = z; pileSprite.position.set(x, 3.4, z);
}
const lvlName = i => `${LOCS[locOf(i)].name} ${i % 3 + 1}`;
// a mouse wheel scrolls the lane sideways
$('levels').addEventListener('wheel', e => { const b = e.currentTarget; if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && b.scrollWidth > b.clientWidth) { b.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
const LOC_ICONS = {farm: '<path d="M4 27V14l12-8 12 8v13z" fill="#c8321e"/><path d="M4 14l12-8 12 8" stroke="#f4efe4" stroke-width="2" fill="none"/><rect x="12" y="17" width="8" height="10" fill="#f4efe4"/><path d="M12 17l8 10M20 17l-8 10" stroke="#c8321e" stroke-width="1.6"/>',zoo: '<path d="M13 29V13l-2-5 3 1 1.5-3 1.5 3 3-1-2 5v16z" fill="#e8b54a"/><circle cx="14.5" cy="17" r="1.4" fill="#9a5a2a"/><circle cx="17" cy="21.5" r="1.6" fill="#9a5a2a"/><circle cx="14.5" cy="25" r="1.3" fill="#9a5a2a"/><circle cx="14.5" cy="10.5" r="0.9" fill="#1d1d1d"/>',tree: '<path d="M16 5L3 27h26z" fill="#e0702e"/><path d="M16 5l-4 22h8z" fill="#b8501a"/><path d="M14 27l2-9 2 9z" fill="#2a2a2a"/><path d="M26 8l-3 6h2l-3 5h8l-3-5h2z" fill="#3d8a4a"/>',park: '<rect x="14" y="17" width="4" height="10" rx="1" fill="#8a5a33"/><circle cx="16" cy="13" r="8" fill="#e0702e"/><circle cx="11" cy="15" r="4" fill="#f2c230"/>',market: '<path d="M5 12h22l-2-6H7z" fill="#d6402f"/><path d="M11 6l-1 6M16 6v6M21 6l1 6" stroke="#fff" stroke-width="2.4"/><rect x="7" y="15" width="18" height="10" rx="1" fill="#c9965a"/><circle cx="12" cy="15" r="2" fill="#7ab648"/><circle cx="18" cy="15" r="2" fill="#f2c230"/>',house: '<path d="M5 15L16 6l11 9v11H5z" fill="#f2c230"/><rect x="13.5" y="19" width="5" height="7" fill="#d6402f"/><rect x="8" y="16" width="3.5" height="3.5" fill="#6fa8d6"/><rect x="20.5" y="16" width="3.5" height="3.5" fill="#6fa8d6"/>',ruin: '<path d="M7 27V10h4v3h3v-3h4v3h3v-3h4v17z" fill="#c9bfae"/><path d="M13 27v-6a3 3 0 0 1 6 0v6z" fill="#3a2a1a"/><circle cx="24" cy="8" r="3" fill="#7ab648"/>',golf: '<ellipse cx="16" cy="25" rx="11" ry="4" fill="#7ab648"/><path d="M15 25V5" stroke="#3a2a1a" stroke-width="2"/><path d="M15 5l9 3-9 4z" fill="#d6402f"/><circle cx="21" cy="23" r="1.6" fill="#fff"/>',school: '<rect x="5" y="13" width="22" height="13" fill="#d6704e"/><path d="M3 14L16 5l13 9z" fill="#5a5e64"/><circle cx="16" cy="11.5" r="2.4" fill="#fff"/><rect x="14" y="19" width="4" height="7" fill="#3b5b7a"/><rect x="7.5" y="16" width="4" height="3" fill="#6fa8d6"/><rect x="20.5" y="16" width="4" height="3" fill="#6fa8d6"/>',roof: '<rect x="9" y="11" width="14" height="17" fill="#6fa8d6"/><path d="M12 14h2M18 14h2M12 18h2M18 18h2M12 22h2M18 22h2" stroke="#fff" stroke-width="2"/><rect x="15" y="6" width="2" height="5" fill="#8a5a33"/><circle cx="16" cy="6" r="4" fill="#e0702e"/>',anchor: '<circle cx="16" cy="7" r="2.6" fill="none" stroke="#3a2a1a" stroke-width="2.4"/><path d="M16 10v16M10 13h12M7 19c1 5 5 7 9 7s8-2 9-7" fill="none" stroke="#3a6f9a" stroke-width="3" stroke-linecap="round"/>',pumpkin: '<ellipse cx="16" cy="18" rx="11" ry="9" fill="#e8731f"/><path d="M16 9v18M10 10c-2 5-2 11 0 16M22 10c2 5 2 11 0 16" stroke="#b8501a" stroke-width="1.6" fill="none"/><path d="M16 9c0-3 2-4 4-4" stroke="#4a6a2a" stroke-width="2.4" fill="none"/><path d="M11 16l2 2-2 0zM21 16l-2 2 2 0z" fill="#ffd34a"/>',snow: '<path d="M16 4v24M5.6 10l20.8 12M5.6 22l20.8-12" stroke="#5aa0d6" stroke-width="2.6" stroke-linecap="round"/><path d="M13 6l3 3 3-3M13 26l3-3 3 3" stroke="#5aa0d6" stroke-width="2" fill="none"/><circle cx="16" cy="16" r="3" fill="#fff" stroke="#5aa0d6" stroke-width="2"/>'};
function renderMenu() {
  applyMood(); levelVariant();
  const li = locOf(levelIdx);
  // the map: every place you have reached, joined by a winding trail
  const map = $('map'), mapIn = $('mapIn'), prevScroll = map.scrollLeft; mapIn.innerHTML = '';
  const open = LOCS.map((_, l) => l).filter(l => unlocked(season, l * 3)), STEP = 88, X0 = 44;
  const pts = open.map((l, k) => [X0 + k * STEP, k % 2 ? 60 : 30]);
  const more = open.length < LOCS.length, W = X0 * 2 + (open.length - 1) * STEP + (more ? 34 : 0);
  mapIn.style.width = W + 'px';
  let d = pts.length ? `M${pts[0][0]} ${pts[0][1]}` : '';
  for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], mx = (x0 + x1) / 2; d += ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`; }
  const last = pts[pts.length - 1];
  mapIn.innerHTML = `<svg class="trail" width="${W}" height="112" aria-hidden="true"><path d="${d}" /><path class="tail" d="M${last[0]} ${last[1]} q 30 ${open.length % 2 ? -14 : 14} 60 0" /></svg>`;
  if (!more) mapIn.querySelector('.tail').remove();
  open.forEach((l, k) => {
    const lo = LOCS[l]; let st = 0;
    for (let j = 0; j < 3; j++) { st += progress[season].stars[l * 3 + j] || 0; }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'node' + (l === li ? ' here' : '') + (l === LOCI ? ' at' : '');
    b.style.left = pts[k][0] + 'px'; b.style.top = pts[k][1] + 'px'; b.setAttribute('role', 'listitem');
    b.innerHTML = `<span class="ico"><svg viewBox="0 0 32 32" aria-hidden="true">${LOC_ICONS[lo.icon] || ''}</svg></span><span class="nm">${lo.name}</span><span class="st">★ ${st}/9</span>`;
    b.setAttribute('aria-label', `${lo.name}, ${st} of 9 stars${l === li ? ', selected' : ''}`);
    b.addEventListener('click', () => { if (l === li) return; dailyEnd(false); let best = l * 3; for (let j = 0; j < 3; j++) if (unlocked(season, l * 3 + j)) best = l * 3 + j; levelIdx = best; renderMenu(); });
    mapIn.appendChild(b);
  });
  map.scrollLeft = prevScroll;
  requestAnimationFrame(() => { const here = mapIn.querySelector('.node.here'); if (!here) return; const to = here.offsetLeft - map.clientWidth / 2;
    try { map.scrollTo({ left: Math.max(0, to), behavior: prevScroll ? 'smooth' : 'auto' }); } catch (e) { map.scrollLeft = to; } });
  // the three challenges of the chosen place
  const box = $('levels'); box.innerHTML = '';
  for (let k = 0; k < 3; k++) {
    const i = li * 3 + k; if (!unlocked(season, i)) continue;   // no hints about what is still to come
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lvl' + (i === levelIdx ? ' on' : '');
    const st = progress[season].stars[i] || 0;
    b.innerHTML = `<span class="n">${k + 1}</span><span class="s">${'★'.repeat(st) + '☆'.repeat(3 - st)}</span>`;
    b.setAttribute('aria-label', `${LOCS[li].name}, challenge ${k + 1}, ${st} stars`);
    b.addEventListener('click', () => { dailyEnd(false); levelIdx = i; renderMenu(); });
    box.appendChild(b);
  }
  // arriving somewhere new
  const fresh = levelIdx % 3 === 0 && !(progress[season].stars[levelIdx] > 0) && levelIdx > 0;
  $('newLoc').hidden = !fresh; if (fresh) $('newLoc').textContent = `New place: ${LOCS[li].name}`;
  $('intro').hidden = true; $('intro').textContent = '';   // the level's own explanation takes this room now
  const L = LEVELS[levelIdx], [name, desc0] = L.a, desc = levelText(desc0), bestS = progress[season].best[levelIdx] || 0;
  $('lvlInfo').innerHTML = `<b>${lvlName(levelIdx)}: ${name}</b><span>${desc}</span>${L.rival && ruleLine(levelIdx) ? `<span class="rule">${ruleLine(levelIdx)}</span>` : ''}<span class="goal">${goalLine(L)}${bestS ? ` · best ${fmt(bestS)}` : ''}</span>`;
  { const pr = progress[season], c = pr.coins || 0, any = Object.values(UP()).some(v => v > 0);
    $('shopBtn').hidden = false; $('coinN').innerHTML = c + (shopNew().length ? '<span class="newtag">New</span>' : ''); $('shopBtn').setAttribute('aria-label', `Upgrades, ${c} coins`); }
  dailyMenu(); if (dailyOn()) $('lvlInfo').querySelector('span').textContent = dailyLine();
  $('startBtn').textContent = li !== LOCI ? `Go to ${LOCS[li].name}` : levelIdx === highestUnlocked(season) && levelIdx > 0 ? 'Continue' : 'Start';
}
// every upgrade has three small steps: you feel each one, none of them breaks the game.
// each step opens in its own world (open: levels finished in a row), so every new place brings something new to buy
const UPG = [
  { k: 'blower', open: [1, 5, 10], name: 'Blower power', costs: [40, 120, 200], next: l => `Blows ${[10, 20, 30][l]}% harder (now ${[0, 10, 20][l]}%)`, now: l => `Blows ${l * 10}% harder` },
  { k: 'bag', open: [2, 6, 11], name: 'Bigger bag', costs: [40, 120, 200], next: l => `Holds ${[50, 60, 75][l]} leaves (now ${[40, 50, 60][l]})`, now: l => `Holds ${[40, 50, 60, 75][l]} leaves` },
  { k: 'ride', open: [7, 10, 14], name: 'Bigger cart tank', costs: [50, 130, 220], next: l => `Tank holds ${[30, 35, 45][l]} (now ${[25, 30, 35][l]})`, now: l => `Tank holds ${[25, 30, 35, 45][l]}` },
  { k: 'border', open: [6, 11, 15], name: 'Tarp border', costs: [60, 140, 240], next: l => ['Low edge: a third of the leaves stay on your tarp', 'Net: half stay on, the ball bounces off', 'High net: three quarters stay on'][l], now: l => ['', 'A third of the leaves stay on your tarp', 'Net: half stay on, the ball bounces off', 'High net: three quarters stay on'][l] },
  { k: 'buggy', open: [9, 13, 16], name: 'Leaf buggy', costs: [120, 180, 260], next: l => ['Robot cart: collects stray leaves', 'Faster, carries 10 (now 8)', 'Carries 12, golden leaves too'][l], now: l => ['', 'Robot cart, carries 8', 'Buggy carries 10', 'Buggy carries 12, golden too'][l] },
];
// how far you have come: the number of levels finished in a row from the start
const levelsDone = () => { const st = progress[season].stars; let n = 0; while (n < LEVELS.length && (st[n] || 0) > 0) n++; return n; };
const tiersOpen = d => Math.max(UP()[d.k] || 0, d.open.filter(n => levelsDone() >= n).length);   // how many steps you may buy by now
const shopOpen = () => UPG.filter(d => tiersOpen(d) > 0);
const shopSeen = () => { try { return JSON.parse(localStorage.getItem('leafstorm-shopseen') || '[]').map(k => /\d$/.test(k) ? k : k + 1); } catch (e) { return []; } };
const seenKey = d => d.k + tiersOpen(d);
// new: an upgrade or a next step that opened since you last looked (and that you have not bought yet)
const shopNew = () => { const seen = shopSeen(); return shopOpen().filter(d => (UP()[d.k] || 0) < tiersOpen(d) && !seen.includes(seenKey(d))); };
const LOCK_SVG = '<svg class="lock" viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="6" width="10" height="7.5" rx="2" fill="currentColor"/><path d="M3.3 6.2V4.4a2.7 2.7 0 0 1 5.4 0v1.8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
// the next thing that opens, for the end screen: "Leaf buggy after 2 more levels"
function nextUnlock() {
  const done = levelsDone(); let best = null;
  for (const d of UPG) { const l = Math.max(UP()[d.k] || 0, tiersOpen(d)); if (l >= d.costs.length) continue; const need = d.open[l]; if (need > done && (!best || need < best.need)) best = { d, need, tier: l + 1 }; }
  return best;
}
function renderShop() {
  const pr = progress[season], u = UP(), fresh = shopNew().map(d => d.k);
  try { localStorage.setItem('leafstorm-shopseen', JSON.stringify([...new Set([...shopSeen(), ...shopOpen().map(seenKey)])])); } catch (e) { }
  $('shopCoins').textContent = pr.coins || 0; const box = $('ups'); box.innerHTML = '';
  // cheapest next step first; fully upgraded items go to the end
  const price = d => { const l = u[d.k] || 0; return l >= tiersOpen(d) ? Infinity : d.costs[l]; };
  // what you can buy first (cheapest first), then what is bought out for now, then what is still locked (soonest first)
  const rank = d => { const l = u[d.k] || 0, o = tiersOpen(d); return l < o ? d.costs[l] : l >= d.costs.length ? 1e6 : 1e4 + d.open[l] * 10 + (o ? 0 : 5000); };
  for (const d of [...UPG].sort((a, b) => rank(a) - rank(b))) {
    const l = u[d.k] || 0, max = l >= d.costs.length, open = tiersOpen(d), locked = !max && l >= open, done = max || locked, cost = d.costs[l], need = d.open[l];
    const row = document.createElement('div'); row.className = 'up' + (open ? '' : ' locked');
    const pips = '●'.repeat(l) + '○'.repeat(Math.max(0, open - l)) + `<span class="lk">${'○'.repeat(d.costs.length - Math.max(open, l))}</span>`;
    const line = locked ? (open ? `${d.now(l)} · next after ${need} levels` : `${d.next(0)} · after ${need} levels`) : max ? d.now(l) : d.next(l);
    row.innerHTML = `<div><b>${d.name}</b>${fresh.includes(d.k) ? '<span class="newtag">New</span>' : ''}<small><span class="pips" aria-hidden="true">${pips}</span> ${line}</small></div>`;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn buy' + (max ? ' max' : locked ? ' lock' : '');
    b.innerHTML = max ? 'Max' : locked ? `${LOCK_SVG}${need}` : `<span class="coin"></span>${cost}`; b.disabled = done || (pr.coins || 0) < cost;
    b.setAttribute('aria-label', max ? `${d.name}: fully upgraded` : locked ? `${d.name}: unlocks after ${need} levels` : `Buy ${d.name} for ${cost} coins`);
    b.addEventListener('click', () => {
      if ((pr.coins || 0) < cost || done) return;
      pr.coins -= cost; u[d.k] = l + 1; applyUpgrades(); saveProgress();
      initAudio(); jingle([0, 4, 7, 12], 0.08, 0.07); renderShop();
    });
    row.appendChild(b); box.appendChild(row);
  }
}
$('shopBtn').addEventListener('click', () => { renderShop(); $('startScreen').hidden = true; $('shopScreen').hidden = false; });
$('shopBack').addEventListener('click', () => { $('shopScreen').hidden = true; renderMenu(); $('startScreen').hidden = false; $('shopBtn').focus(); });
// another location means another world: remember where to go and rebuild the page
function travel(i) {
  const l = locOf(i); saveProgress();
  try { localStorage.setItem(LOC_KEY, JSON.stringify({ loc: l, lvl: i })); } catch (e) { }
  let p = ''; try { p = '&p=' + encodeURIComponent(btoa(JSON.stringify(progress))); } catch (e) { }
  $('travel').hidden = false; $('travelTo').textContent = LOCS[l].name;
  setTimeout(() => { try { location.hash = `loc=${l}&lvl=${i}${p}`; } catch (e) { } location.reload(); }, 60);
}
const playOrTravel = i => { levelIdx = i; if (locOf(i) === LOCI) startGame(); else travel(i); };
function startGame() {
  applyMood(); levelVariant();
  initAudio(); if (audio && audio.ctx.state === 'suspended') audio.ctx.resume();
  LV = LEVELS[levelIdx];
  movePile(PILE_HOME.x, PILE_HOME.z);
  resetLeaves(); resetLoose(); G.propHits = 0;
  Object.assign(player, { x: LOC.start[0], z: LOC.start[1], vx: 0, vz: 0, fx: 0, fz: -1, aim: Math.PI, yaw: Math.PI, amp: 0, coast: 0 });
  $('hud').classList.remove('showdown'); Object.assign(G, { act2: false, finale: false, spotless: false, spotPts: 0, spotEnd: 0, loose: 0, beatBest: false, playing: true, timeLeft: ROUND, spawnAcc: 0, gusts: 0, dogsChased: 0, score: 0, banked: 0, moved: false, countT: 0, bonus: 0, streak: 0, lastGain: -9, lastN: 0, mult: 1, shown: 0, hornReady: 0, horns: HORN_MAX, binned: 0, binPop: 0, binOpen: -9, binHinted: false, lastBag: 0, shake: 0, maxMult: 1, binLeaves: 0, digs: 0, kidJumps: 0, hornsUsed: 0, shots: 0, trashBinned: 0, trashOnTarp: 0, trashOn: 0, stolen: 0, hankFrozen: 0, raided: 0, lost: 0, eaten: 0, critScared: 0, raidN: 0, bullN: 0, bullPts: 0, tankN: 0, tankPts: 0, tBlow: 0, tSuck: 0, tCart: 0, src: [0, 0, 0, 0], ghostsScared: 0, ballHits: 0, lead: false, leadT: -9 });
  bag.length = 0; CREDIT.fill(0); SRC.fill(0); HIT.fill(0); RCRED.fill(0); SW.fill(0); player.shooting = false; player.suck = false; player.fullHinted = false; setCombo(1);
  $('tools').hidden = !(LV.suck || LV.horn || hasCart()); $('cartTool').hidden = !hasCart(); $('hornBtn').hidden = !LV.horn; $('suckBtn').hidden = !LV.suck;
  $('hintRt').innerHTML = LV.horn ? 'Hold: blow<br>Tap: honk' : 'Hold: blow';
  requestAnimationFrame(() => { $('banner').style.top = ($('hud').getBoundingClientRect().bottom + 8) + 'px'; });
  G.gust = { next: LV.gust ? G.t + ACT2 + 1 + Math.random() * 3 : 1e9, warn: false, active: false, t: 0, dur: 3.5, dx: 1, dz: 0, peak: LV.gust > 1 ? 5.8 : 4.8 };
  dogs.forEach((d, k) => { d.active = k < LV.dogs; Object.assign(d, { x: 7 - k * 5, z: 5 - k * 3, vx: 0, vz: 0, state: 'walk', speed: 1.4, tx: 4 - k * 3, tz: 7 - k * 2, lastPile: G.t + k * 6 }); });
  resetRivalTarp(); $('vsHank').hidden = !LV.rival; $('hankN').textContent = '0'; G.raceTxt = ''; $('raceTxt').textContent = 'Beat Hank!'; $('raceStat').className = 'rstat'; $('raceMe').style.width = $('raceHank').style.width = '50%';
  G.daily = dailyOn(); if (G.daily && daily.twist === 'quiet') G.horns = 0; if (G.daily && daily.twist === 'gusty') G.gust.next = G.t + 6; navReset(); resetBigPile(); G.duelSaid = false; G.loadSaid = false; player.dizzy = 0; RV.honkT = 0; RV.rush = 0; RV.active = !!LV.rival; rivalGroup.visible = RV.active; for (const i of RV.bag) { ST[i] = 1; P[i * 3 + 1] = 1; } RV.bag.length = 0; Object.assign(RV, { banked: 0, nextRaid: G.t + (duelK() === 'raider' || duelK() === 'night' ? 8 : 12), skill: 1, k: 1, goal: hankGoal(LV), tactic: 'own', plan: 'own', replan: 0, planT: {}, switches: 0, binPts: 0, blocks: 0, raids: 0, said: {}, saidT: 0, away: 0, stolenSeen: 0, lastStolenT: -99, haulTo: '', snatchSaid: 0, bonus: 0, streak: 0, lastGain: -9, mult: 1, lastRn: 0, rest: 0, det: null, ban: null, chkT: 0, chkX: 0, chkZ: 0, empty: 0, carry: 0, seekStuck: 0, homeNear: 0, raidStuck: 0, hops: 0, late: false, raidD: undefined, haulD: undefined, haulStuck: 0, x: RIVAL.x + 3, z: RIVAL.z - 2, vx: 0, vz: 0, state: 'seek', stun: 0, score: 0, retarget: 0, blowing: false }); if (RV.active) drawRivalLabel(0);
  placeTrash();
  G.lastRaid = -99; placeKids(); for (const j of joggers) j.stun = 0; for (const pg of pigeons) pg.stun = 0;
  placeJoggers(); BALL.started = false; for (const gh of ghosts) { gh.state = 'off'; gh.next = 0; gh.y = 0; } for (const c of critters) { c.state = 'off'; c.next = 0; c.g.visible = false; } G.lostHint = false;
  if (LV.wind && LOC.windDir !== undefined) setTimeout(() => { if (G.playing) showBanner('Strong wind! Stay away from the edge', Math.atan2(Math.cos(LOC.windDir), -Math.sin(LOC.windDir)) * 180 / Math.PI, 3); }, 3200);
  // Hank buys a buggy too once he has seen yours work: from the fourth place on, a better one later
  { const oi = LEVELS[levelIdx].oi, hl = RV.active ? (oi >= 27 ? 3 : oi >= 18 ? 2 : oi >= 12 ? 1 : 0) : 0; Object.assign(HBUG, { active: hl > 0, lvl: hl, state: 'seek', retarget: 0, v: 0, stuck: 0, dumped: false, detour: null, acc: 0 }); HBUG.load.length = 0; dressBuggy(HBUG);
    if (HBUG.active) { pushCart(RIVAL.x + 2.6, RIVAL.z + 2.6, 0, 1, 0.8, 0.7, _bg); HBUG.x = _bg.x; HBUG.z = _bg.z; HBUG.yaw = Math.atan2(-RIVAL.x, -RIVAL.z); HBUG.g.position.set(HBUG.x, GROUND_Y, HBUG.z);
      if (!G.hbugHi) { G.hbugHi = true; setTimeout(() => { if (G.playing) showBanner('Hank has a leaf buggy now too!', null, 2.6); }, 5200); } } }
  { const bl = UP().buggy || 0; Object.assign(BUG, { active: bl > 0, lvl: bl, state: 'seek', retarget: 0, v: 0, stuck: 0, dumped: false, detour: null, acc: 0 }); BUG.load.length = 0; dressBuggy(BUG);
    if (BUG.active) { pushCart(PILE.x - 2.6, PILE.z + 2.6, 0, 1, 0.8, 0.7, _bg); BUG.x = _bg.x; BUG.z = _bg.z; BUG.yaw = Math.atan2(-PILE.x, -PILE.z); BUG.g.position.set(BUG.x, GROUND_Y, BUG.z); } }
  if (blowCone.children[1]) blowCone.children[1].scale.setScalar(TURBO_R / BASE.TURBO_R);
  { RIDE.owned = hasCart(); RIDE.on = false; RIDE.v = 0; RIDE.load.length = 0; RIDE.hinted = false; RIDE.g.visible = RIDE.owned;
    if (RIDE.owned) { const c = cartSpot({}), yaw = Math.atan2(PILE_HOME.x - c.x, PILE_HOME.z - c.z) + Math.PI / 2; pushCart(c.x, c.z, Math.sin(yaw), Math.cos(yaw), 1.0, 0.95, _tmp); RIDE.x = _tmp.x; RIDE.z = _tmp.z; RIDE.yaw = yaw; } }
  $('startScreen').hidden = true; $('endScreen').hidden = true; $('hud').hidden = false;
  if (isTouch) for (const id of ['zoneL', 'zoneR', 'hintL', 'hintR', ...(LV.suck ? ['hintS'] : [])]) $(id).hidden = false;
  ui.timeChip.classList.remove('low', 'finale'); ui.goalChip.classList.remove('reached'); $('leftN').hidden = true; $('leftN').textContent = '';
  ui.goal.textContent = fmt(goalOf()); ui.goalChip.hidden = vsHank(); ui.score.textContent = fmt(0); $('scoreLbl').textContent = 'On the pile';
  showBanner(`${lvlName(levelIdx)}: ${LV.a[0]}`, null, 2.2);
  G.tier = 0; G.noteI = 0; G.lastTick = 99; G.pulse = 0; setTimeout(() => jingle([0, 2, 4, 7]), 150);
  G.tipDelay = 0; let tip = levelIdx === 2 ? 'Get more leaves on your tarp than Hank' : levelIdx === 6 ? 'The cart is next to you: hop in' : levelIdx === 4 ? `Bobby coming? Honk: ${KEY_HORN()}` : levelIdx === 1 ? isTouch ? 'Hold suck = suck. Drag from it, let go = shoot' : 'Hold E = suck. Right mouse, let go = shoot' : null;
  if (BUG.active && !G.buggyHi) { G.buggyHi = true; setTimeout(() => { if (G.playing) showBanner('Your leaf buggy is collecting leaves for you!', null, 3); }, G.tipDelay + (tip ? 7500 : 2800)); }
  { let seen = {}; try { seen = JSON.parse(localStorage.getItem('leafstorm-upseen') || '{}'); } catch (e) { }
    const u = UP(), news = UPG.filter(d => (u[d.k] || 0) > (seen[d.k] || 0));
    if (news.length) { try { localStorage.setItem('leafstorm-upseen', JSON.stringify(Object.assign({}, u))); } catch (e) { }
      const txt = 'Upgraded: ' + news.map(d => d.name + ' ' + '●'.repeat(u[d.k])).join(', ');
      setTimeout(() => { if (G.playing) { showBanner(txt, null, 2.4); jingle([4, 7, 9], 0.08, 0.06); } }, G.tipDelay + 2700); G.tipDelay += 2600; } }
  if (!tip && LOC.tip && levelIdx % 3 === 0) tip = LOC.tip;
  if (tip && (levelIdx <= 2 || levelIdx === 4 || levelIdx === 6)) { const lvAt = levelIdx; setTimeout(() => { if (G.playing && levelIdx === lvAt) { showBanner(tip, null, 4.5); if (levelIdx === 1) nudge('suckBtn'); if (levelIdx === 6) nudge('cartTool'); } }, 2700 + G.tipDelay); }
}
const LOG_V = 104;
let lastLog = null;
async function logRound(row) {
  try {
    if (!(window.claude && window.claude.use)) return;
    const db = await window.claude.use('db'); if (!db) return;
    lastLog = await db.collection('rounds').add(row);
    $('noteBtn').hidden = false;
  } catch (e) { console.warn('log', e); }
}
$('noteBtn').addEventListener('click', () => { $('noteBtn').hidden = true; $('noteForm').hidden = false; $('noteIn').focus(); });
$('noteForm').addEventListener('submit', async e => { e.preventDefault(); const t = $('noteIn').value.trim(); if (!t || !lastLog) return;
  try { await lastLog.update({ note: t }); $('noteForm').hidden = true; $('noteBtn').hidden = false; $('noteBtn').textContent = '✓ Note saved'; $('noteBtn').disabled = true; }
  catch (err) { $('noteIn').value = ''; $('noteIn').placeholder = 'Could not save, try again'; } });
function endGame() {
  aimLine.visible = false; hornRange.visible = false;
  G.playing = false; setBlowSound(false); player.blowing = false; player.turbo = false;
  countPile(); placeJoggers();
  const sc = G.score, L = LV, sg = starGoals(L), stars = starsOf(sc, RV.score, L);
  const pr = progress[season];
  const prevBest = pr.best[levelIdx] || 0, prevStars = pr.stars[levelIdx] || 0;
  const openBefore = shopOpen().map(seenKey);
  pr.stars[levelIdx] = Math.max(pr.stars[levelIdx] || 0, stars); pr.best[levelIdx] = Math.max(pr.best[levelIdx] || 0, sc);
  // coins: your score, your stars, and a bonus for every star you get here for the first time
  const bestBonus = prevBest > 0 && sc > prevBest ? Math.min(25, 5 + Math.floor((sc - prevBest) / 20)) : 0, spotBonus = 0;   // better than last time on this level pays
  const earned = Math.max(0, Math.floor(sc / 11)) + stars * 4 + Math.max(0, stars - prevStars) * 10 + bestBonus + spotBonus;
  pr.coins = (pr.coins || 0) + earned;
  const dayLine = dailyResult(sc, stars > 0);
  { const can = shopOpen().some(d => { const l = UP()[d.k] || 0; return l < d.costs.length && pr.coins >= d.costs[l]; });
    $('endCoins').hidden = !pr.coins; $('endCoins').innerHTML = `<span class="coin"></span>+${earned} coins · ${pr.coins} total${can ? ' · upgrade in the menu' : ''}`; }
  const nu = nextUnlock(), left = nu ? nu.need - levelsDone() : 0;
  $('endChal').innerHTML = (dayLine ? `<span class="done">${dayLine}</span>` : '')
    + (vsHank(L) && !stars ? `<span class="why">${whyLost(sc)}</span>` : vsHank(L) && stars < 3 ? `<span class="done">${'★'.repeat(stars + 1)} at ${fmt(Math.ceil(Math.max(1, RV.score) * MARGIN[stars]) + 1)}</span>` : '')
    + (bestBonus ? `<span class="done">Beat your best by ${fmt(sc - prevBest)}: +${bestBonus} coins</span>` : prevBest > 0 ? `<span>Your best here: ${fmt(prevBest)}</span>` : '') + (shopOpen().some(d => !openBefore.includes(seenKey(d))) ? `<span class="done">New in the shop: ${shopOpen().filter(d => !openBefore.includes(seenKey(d))).map(d => d.name + (tiersOpen(d) > 1 ? ' ' + tiersOpen(d) : '')).join(', ')}</span>` : nu ? `<span>Next in the shop: ${nu.d.name}${nu.tier > 1 ? ' ' + nu.tier : ''} after ${left} more level${left > 1 ? 's' : ''}</span>` : '') + (stars > prevStars ? `<span class="done">${'★'.repeat(stars - prevStars)} new: +${(stars - prevStars) * 10} coins</span>` : '')
    + (LOC.edge || LOC.water ? `<span>Lost in the water: ${G.lost}</span>` : '') + (G.eaten ? `<span>Eaten by animals: ${G.eaten}</span>` : '') + (LV.ghosts ? `<span>Ghosts scared off: ${G.ghostsScared}</span>` : '');
  saveProgress();
  { const r = x => Math.round(x * 10) / 10;
    lastLog = null; $('noteBtn').hidden = true; $('noteBtn').disabled = false; $('noteBtn').textContent = '✎ Add a note about this round'; $('noteForm').hidden = true; $('noteIn').value = '';
    logRound({ v: LOG_V, at: new Date().toISOString(), lvl: levelIdx, name: `${lvlName(levelIdx)}: ${L.a[0]}`, touch: isTouch ? 1 : 0,
      score: sc, prevBest, spotless: G.spotless ? 1 : 0, spotPts: G.spotPts, looseEnd: G.loose, hank: RV.active ? RV.score : null, hankAim: vsHank(L) ? hankGoal(L) : null, goals: sg, stars, prevStars, coins: earned,
      blown: G.src[1], shot: G.src[2], cart: G.src[3], other: G.src[0], banked: G.banked, bin: G.binned, binLeaves: G.binLeaves,
      bonus: Math.floor(G.bonus), bullN: G.bullN, bullPts: G.bullPts, tankN: G.tankN, tankPts: G.tankPts, maxMult: G.maxMult,
      shots: G.shots, tBlow: r(G.tBlow), tSuck: r(G.tSuck), tCart: r(G.tCart),
      dogRuns: G.raidN, digs: G.digs, dogsChased: G.dogsChased, kidJumps: G.kidJumps, honks: G.hornsUsed,
      hankStole: G.raided, stolen: G.stolen, hankPlans: RV.active ? Object.fromEntries(Object.entries(RV.planT || {}).map(([k, v]) => [k, Math.round(v)])) : null, hankSwitches: RV.active ? RV.switches || 0 : null, hankBin: RV.active ? RV.binPts || 0 : null, hankBlocks: RV.active ? RV.blocks || 0 : null, hankRaids: RV.active ? RV.raids || 0 : null, weather: levelIdx >= 3 ? ['calm', 'breeze', 'storm'][levelIdx % 3] : 'calm', lost: G.lost, eaten: G.eaten, animalsScared: G.critScared, props: G.propHits || 0, litterBinned: G.trashBinned, litterOnTarp: G.trashOnTarp,
      daily: G.daily ? daily.twist : null, up: Object.assign({}, UP()) }); }
  $('endLevel').textContent = `${lvlName(levelIdx)}: ${L.a[0]}`;
  $('endTitle').textContent = vsHank(L) ? (stars ? (stars === 3 ? 'Crushed Hank!' : 'You beat Hank!') : 'Hank wins') : stars ? (stars === 3 ? 'Perfect!' : 'Done!') : 'So close';
  $('endTitle').classList.toggle('fail', !stars);
  whistle();
  $('endStars').innerHTML = '<span>★</span><span>★</span><span>★</span>';
  $('endRecord').hidden = true;
  $('finalScore').textContent = '0';
  // the score counts up; every star lights up with a chime as it is passed
  { const t0 = performance.now() + 450, dur = 900 + Math.min(900, sc * 4), lit = [false, false, false], run = G.runId = (G.runId || 0) + 1;
    const stepEnd = now => {
      if (run !== G.runId) return;
      const k = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3), v = Math.round(sc * e);
      $('finalScore').textContent = fmt(v);
      for (let j = 0; j < 3; j++) if (!lit[j] && j < stars && v >= sg[j]) { lit[j] = true; $('endStars').children[j].classList.add('on'); if (audio) bell(noteF(5 + j * 2), audio.ctx.currentTime, 0.09, 0.7); }
      if (k < 1) requestAnimationFrame(stepEnd);
      else if (sc > prevBest && prevBest > 0) { $('endRecord').hidden = false; jingle([7, 9, 12, 14], 0.08, 0.06); }
      else if (stars === 3) jingle([10, 12, 14], 0.09, 0.06);
    };
    requestAnimationFrame(stepEnd); } $('finalTarget').textContent = vsHank(L) ? 'Hank ' + fmt(RV.score) : fmt(sg[0]); $('finalBest').textContent = fmt(pr.best[levelIdx]);
  $('finalDogs').textContent = G.dogsChased; $('finalDogs').parentElement.hidden = !G.dogsChased; $('finalTargetL').textContent = vsHank(L) ? 'vs' : 'Goal';
  const hasNext = stars > 0 && levelIdx < LEVELS.length - 1;
  $('nextBtn').hidden = !hasNext;
  if (hasNext) $('nextBtn').textContent = locOf(levelIdx + 1) === LOCI ? 'Next level' : (progress[season].stars[levelIdx + 1] > 0 ? `Go to ${LOCS[locOf(levelIdx + 1)].name}` : 'On to a new place');
  BIN.marker.visible = false;
  $('endScreen').hidden = false; ui.pileArrow.hidden = true; $('tools').hidden = true; setCombo(1);
  for (const t of bagTrash) { t.st = 'ground'; t.x = player.x; t.z = player.z; t.y = 0; t.g.visible = true; t.g.position.set(t.x, GROUND_Y + 0.12, t.z); } bagTrash.length = 0;
  if (RIDE.on) toggleRide(true);
  for (const i of RV.bag) { ST[i] = 1; P[i * 3] = RV.x; P[i * 3 + 1] = 1; P[i * 3 + 2] = RV.z; V[i * 3] = V[i * 3 + 1] = V[i * 3 + 2] = 0; } RV.bag.length = 0;
  for (const i of RIDE.load) { ST[i] = 1; P[i * 3] = RIDE.x; P[i * 3 + 1] = 1; P[i * 3 + 2] = RIDE.z; V[i * 3] = V[i * 3 + 1] = V[i * 3 + 2] = 0; } RIDE.load.length = 0; $('rideBtn').hidden = true;
  for (const B of [BUG, HBUG]) { for (const i of B.load) { ST[i] = 1; P[i * 3] = B.x; P[i * 3 + 1] = 1; P[i * 3 + 2] = B.z; V[i * 3] = V[i * 3 + 1] = V[i * 3 + 2] = 0; } B.load.length = 0; B.state = 'seek'; }
  for (const i of bag) { ST[i] = 1; P[i * 3] = player.x; P[i * 3 + 1] = 1; P[i * 3 + 2] = player.z; V[i * 3] = V[i * 3 + 1] = V[i * 3 + 2] = 0; } bag.length = 0;
  for (const id of ['zoneL', 'zoneR', 'hintL', 'hintR', 'hintS', 'baseL', 'baseR', 'baseS']) $(id).hidden = true;
  sticks.L.id = sticks.R.id = sticks.S.id = null;
  $('againBtn').textContent = !stars && vsHank(L) ? 'Try again' : 'Retry'; $('againBtn').classList.toggle('ghost', hasNext);
  (hasNext ? $('nextBtn') : $('againBtn')).focus();
}
$('startBtn').addEventListener('click', () => playOrTravel(levelIdx));
$('againBtn').addEventListener('click', startGame);
// pause: everything stands still until you resume; leaving the tab or app pauses by itself
function setPause(on) {
  if (on && (!G.playing || G.paused)) return;
  G.paused = on; $('pauseScreen').hidden = !on; keys.clear(); spaceDown = false;
  if (audio && audio.ctx) { if (on) audio.ctx.suspend(); else audio.ctx.resume(); }
  if (on) $('resumeBtn').focus(); else lastT = performance.now();
}
$('pauseBtn').addEventListener('click', e => { e.stopPropagation(); setPause(true); });
$('pauseBtn').addEventListener('pointerdown', e => e.stopPropagation());
$('resumeBtn').addEventListener('click', () => setPause(false));
$('restartBtn').addEventListener('click', () => { setPause(false); startGame(); });
$('quitBtn').addEventListener('click', () => { setPause(false); G.playing = false; setBlowSound(false); $('rideBtn').hidden = true; ui.banner.hidden = true; $('hud').hidden = true; $('tools').hidden = true; renderMenu(); $('startScreen').hidden = false; });
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if ((k === 'escape' || k === 'p') && !e.repeat && !e.target.matches('input')) setPause(!G.paused); });
document.addEventListener('visibilitychange', () => { if (document.hidden) setPause(true); });
$('nextBtn').addEventListener('click', () => (dailyEnd(false), playOrTravel(Math.min(LEVELS.length - 1, levelIdx + 1))));
$('menuBtn').addEventListener('click', () => { dailyEnd(false); if (!$('nextBtn').hidden && locOf(levelIdx + 1) === LOCI) levelIdx++; $('endScreen').hidden = true; $('hud').hidden = true; $('tools').hidden = true; renderMenu(); $('startScreen').hidden = false; });

const FLY = new Uint8Array(N), SHOT_G = 9;   // FLY: a shot leaf on its way up and over, flying like a ball until it lands
const SRC = new Uint8Array(N), CREDIT = new Uint8Array(N), BINT = new Float32Array(N), HIT = new Uint8Array(N), RCRED = new Uint8Array(N), SW = new Uint8Array(N);   // SW: was on a tarp when the tarps were swapped   // HIT: 1 = you blew it last, 2 = Hank did   // a leaf only feeds the combo the first time it reaches the tarp
// leaves still lying about the park: not on your tarp or Hank's, not in a bag or tank, not gone
function looseLeaves() {
  let n = 0; const a2 = (PILE.r + 0.1) ** 2, b2 = (RIVAL.r + 0.1) ** 2;
  for (let i = 0; i < N; i++) {
    const st = ST[i]; if (st !== 1 && st !== 2) continue;
    const x = P[i * 3], z = P[i * 3 + 2];
    if ((x - PILE.x) ** 2 + (z - PILE.z) ** 2 < a2 || (RV.active && (x - RIVAL.x) ** 2 + (z - RIVAL.z) ** 2 < b2)) continue;
    n++;
  }
  return n;
}
// the whole park clean before the bell: a bonus for the seconds left, a party, and the round ends
function spotless() {
  const secs = Math.ceil(Math.max(0, G.timeLeft)), pts = 50 + 5 * secs;
  G.spotless = true; G.spotPts = pts; G.bonus += pts; G.spotEnd = G.t + 2.2; countPile();
  popText(`SPOTLESS! +${pts}`, PILE.x, PILE.z, 'combo'); showBanner(`Spotless park! +${pts} (${secs} s to spare)`, null, 2.2);
  puff(player.x, GROUND_Y + 1.2, player.z, 18, { conf: true, spd: 3, up: 4 }); puff(PILE.x, GROUND_Y + 1.2, PILE.z, 24, { conf: true, spd: 3.5, up: 4.5 });
  if (audio) jingle([0, 4, 7, 12, 16], 0.09, 0.07); buzz(60); G.shake = Math.max(G.shake || 0, 0.15);
  $('leftN').textContent = 'Spotless!';
}
function countPile() {
  const r2 = PILE.r * PILE.r; let n = 0, fresh = 0; const src = G.src = [0, 0, 0, 0];
  for (let i = 0; i < N; i++) {
    if (ST[i] === 0 || ST[i] >= 3 || P[i * 3 + 1] > 2.5) continue;
    const dx = P[i * 3] - PILE.x, dz = P[i * 3 + 2] - PILE.z;
    if (SW[i]) { if (dx * dx + dz * dz > r2 * 1.4 && (P[i * 3] - RIVAL.x) ** 2 + (P[i * 3 + 2] - RIVAL.z) ** 2 > RIVAL.r * RIVAL.r * 1.4) SW[i] = 0; else continue; }
    if (dx * dx + dz * dz < r2) { n += WT[i]; src[SRC[i]] += WT[i]; if (!CREDIT[i] && ST[i] === 2) { CREDIT[i] = 1; if (HIT[i] === 1) fresh += WT[i]; } }
  }
  if (G.playing) {
    const delta = n - G.lastN;
    if (G.t - G.lastGain > COMBO_GAP && G.streak) { G.streak = 0; G.noteI = 0; setCombo(1); }
    if (fresh > 0) { G.streak += fresh; G.lastGain = G.t; }
    const mult = G.streak >= COMBO_B ? 2 : G.streak >= COMBO_A ? 1.5 : 1;
    if (mult !== G.mult) setCombo(mult);
    const b0 = Math.floor(G.bonus); G.bonus += fresh * (mult - 1); const extra = Math.floor(G.bonus) - b0;
    if (delta > 0 || extra > 0) {
      popText('+' + (delta + extra), PILE.x + (Math.random() - 0.5) * 2, PILE.z + (Math.random() - 0.5) * 1.5, delta + extra >= 6 ? 'big' : '');
      plink(delta + extra); bigDelivery(delta + extra); G.pulse = Math.min(1, (G.pulse || 0) + 0.25 + (delta + extra) * 0.04);
    }
    G.lastN = n;
    // reaching the goal, two stars and three stars are real moments
    const sg = starGoals(), H = vsHank();
    if (H && G.playing && (G.score > 0 || RV.score > 0)) {
      const lead = G.score > RV.score;
      if (lead !== !!G.lead && G.t - (G.leadT || -9) > 2.5) { G.lead = lead; G.leadT = G.t; if (lead) { showBanner('You\'re ahead of Hank!', null, 1.8); jingle([5, 7, 10], 0.08, 0.07); } else { showBanner('Hank is ahead!', null, 1.8); thunk(); } }
    }
    const tier = H ? 0 : G.score >= sg[0] ? 1 : 0, tierFix = H ? 0 : (G.score >= sg[2] ? 3 : G.score >= sg[1] ? 2 : tier);
    if (tierFix > (G.tier || 0)) {
      const tier = tierFix; G.tier = tier; jingle(tier === 3 ? [5, 7, 9, 10, 12] : [5, 7, 10], 0.09, 0.08); buzz(60);
      puff(PILE.x, GROUND_Y + 0.6, PILE.z, 18 + tier * 6, { conf: true, spd: 3, up: 5 + tier });
      showBanner(H ? (tier === 2 ? '★★ score! Stay ahead of Hank' : '★★★ score! Just stay ahead of Hank') : tier === 1 ? 'Goal reached! Keep going for ★★' : tier === 2 ? '★★! A little more for ★★★' : '★★★ Perfect! Everything from here is a record', null, 2.4);
      G.shake = Math.max(G.shake || 0, 0.12);
    }
  }
  if (G.binPop > 0) { popText('+' + G.binPop, BIN.x, BIN.z, 'bonus'); plink(G.binPop); G.binPop = 0; }
  // rommel on your tarp costs points
  const tOn = LV.trash ? trashOnTarp() : 0;
  if (G.playing && tOn > (G.trashOn || 0)) { popText('−5 litter on your tarp!', PILE.x, PILE.z, 'bad'); thunk(); G.shake = Math.max(G.shake, 0.1); }
  G.trashOn = tOn; G.trashOnTarp = tOn;
  if (RV.active) { const r2b = RIVAL.r * RIVAL.r; let rn = 0, rfresh = 0; for (let i = 0; i < N; i++) { if (ST[i] !== 1 && ST[i] !== 2) continue; if (P[i * 3 + 1] > 2.5 || SW[i]) continue; const dx = P[i * 3] - RIVAL.x, dz = P[i * 3 + 2] - RIVAL.z; if (dx * dx + dz * dz < r2b) { rn += WT[i]; if (!RCRED[i] && ST[i] === 2) { RCRED[i] = 1; if (HIT[i] === 2) rfresh += WT[i]; } } }
    // Hank plays by the same rules: leaves he blows in quickly one after another build his own combo
    if (G.playing) {
      if (G.t - RV.lastGain > COMBO_GAP) RV.streak = 0;
      if (rfresh) { RV.streak += rfresh; RV.lastGain = G.t; }
      const m = RV.streak >= COMBO_B ? 2 : RV.streak >= COMBO_A ? 1.5 : 1; RV.bonus += rfresh * (m - 1);
      if (m > RV.mult) popText(`Hank ×${m}`, RIVAL.x, RIVAL.z, 'bad'); RV.mult = m;
    }
    RV.lastRn = rn; RV.score = (RV.banked || 0) + rn + Math.floor(RV.bonus); drawRivalLabel(RV.score); const hn = $('hankN'); if (hn) hn.textContent = RV.score; }
  G.score = G.banked + n + Math.floor(G.bonus) + G.binned - 5 * tOn; drawPileLabel(G.score);
}
function nudge(id) { const el = $(id); el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); }
function threatBanner(text) {
  if (LV.horn && G.horns > 0) showBanner(`${text} Honk!`, null, 2.2);
  else showBanner(text, null, 2.4);
}
function setCombo(m) {
  G.mult = m; G.maxMult = Math.max(G.maxMult || 1, m); const chip = ui.score.closest('.chip');
  chip.classList.toggle('combo', m > 1); $('scoreLbl').textContent = m > 1 ? `Combo ×${m}` : 'On the pile';
  if (m > 1) { G.shake = Math.max(G.shake || 0, 0.1); jingle(m < 2 ? [7, 9, 12] : [9, 12, 14], 0.07, 0.06); popText(`COMBO ×${m}!`, PILE.x, PILE.z, 'big'); showBanner(m < 2 ? 'Combo! Every leaf ×1.5' : 'Super combo! Every leaf ×2', null, 2.4); }
}
const _pp = new THREE.Vector3();
function popText(text, x, z, cls) {
  _pp.set(x, GROUND_Y + 1.2, z).project(camera); if (_pp.z > 1) return;
  const el = document.createElement('span'); el.className = 'pop' + (cls ? ' ' + cls : ''); el.textContent = text;
  el.style.left = ((_pp.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - _pp.y) / 2 * innerHeight) + 'px';
  $('pops').appendChild(el); setTimeout(() => el.remove(), 1000);
}
function award(pts, x, z) { G.bonus += pts; popText('+' + pts, x, z, 'bonus'); plink(pts); }

// ---------- puffs: little clouds of dust and bursts of leaf confetti ----------
const puffs = [];
{
  const geo = new THREE.IcosahedronGeometry(0.22, 0), cgeo = new THREE.PlaneGeometry(0.22, 0.14);
  for (let k = 0; k < 70; k++) {
    const conf = k >= 30, m = new THREE.Mesh(conf ? cgeo : geo, new THREE.MeshBasicMaterial({ color: 0xe9dcc0, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.visible = false; m.renderOrder = 6; scene.add(m); puffs.push({ m, conf, life: 0, max: 1, vx: 0, vy: 0, vz: 0, spin: 0 });
  }
}
const CONF_COLS = [0xe0702e, 0xc74a2c, 0xeab040, 0xffd21f, 0xa3ab42, 0xf4efe4];
function puff(x, y, z, n, opt = {}) {
  const { conf = false, col = 0xe9dcc0, spd = 2, up = 1.2, dirx = 0, dirz = 0 } = opt;
  for (const p of puffs) {
    if (n <= 0) break; if (p.life > 0 || p.conf !== conf) continue; n--;
    const a = Math.random() * Math.PI * 2, s = spd * (0.4 + Math.random() * 0.8);
    p.vx = Math.cos(a) * s + dirx; p.vz = Math.sin(a) * s + dirz; p.vy = up * (0.6 + Math.random() * 0.8);
    p.max = p.life = conf ? 1.4 + Math.random() * 0.6 : 0.55 + Math.random() * 0.3; p.spin = (Math.random() - 0.5) * 12;
    p.m.material.color.set(conf ? CONF_COLS[(Math.random() * CONF_COLS.length) | 0] : col); p.m.position.set(x, y, z); p.m.visible = true;
  }
}
function updatePuffs(dt) {
  for (const p of puffs) {
    if (p.life <= 0) continue;
    p.life -= dt; if (p.life <= 0) { p.m.visible = false; continue; }
    const k = p.life / p.max;
    if (p.conf) { p.vy -= 6 * dt; p.vx *= Math.exp(-dt * 1.5); p.vz *= Math.exp(-dt * 1.5); if (p.vy < -1.2) p.vy = -1.2; p.m.rotation.x += p.spin * dt; p.m.rotation.y += p.spin * 0.7 * dt; }
    else { p.vx *= Math.exp(-dt * 4); p.vz *= Math.exp(-dt * 4); p.vy *= Math.exp(-dt * 3); p.m.scale.setScalar(1 + (1 - k) * 2.2); }
    p.m.position.x += p.vx * dt; p.m.position.y = Math.max(GROUND_Y + 0.05, p.m.position.y + p.vy * dt); p.m.position.z += p.vz * dt;
    p.m.material.opacity = p.conf ? Math.min(1, k * 3) : 0.75 * k;
  }
}

