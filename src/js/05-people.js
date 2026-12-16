// ---------- the groundskeeper: a round toy figure ----------
const player = { x: LOC.start[0], z: LOC.start[1], vx: 0, vz: 0, fx: 0, fz: -1, aim: Math.PI, phase: 0, amp: 0, turn: 0, yaw: Math.PI, blowAmt: 0, blowing: false, turbo: false, coast: 0 };
const rig = {};
{
  const skin = toon(0xf2c29b, 0.6), jacket = toon(0xf47a20, 0.6), pants = toon(0x34558a, 0.65), boot = toon(0x6b4226, 0.6);
  const cap = toon(0x3d8a4a, 0.6), muff = toon(0xf5c842, 0.5), black = toon(0x1d1d1d, 0.3), white = toon(0xffffff, 0.3);
  const cheek = toon(0xf09a8e, 0.7), stripe = toon(0xf1f1e8, 0.4), pack = toon(0xd64532, 0.5), packDark = toon(0x5a3a32, 0.6), tubeMat = toon(0x4a4d50, 0.5), nozzleMat = toon(0xf5c842, 0.5);

  const root = new THREE.Group(); scene.add(root); rig.root = root;
  const hips = new THREE.Group(); hips.position.y = 0.48; root.add(hips); rig.hips = hips;
  const pelvis = mesh(new THREE.CapsuleGeometry(0.17, 0.12, 6, 14), pants, 0, 0, 0, hips); pelvis.rotation.z = Math.PI / 2; pelvis.scale.set(1, 1, 0.85);

  const makeLeg = (side) => {
    const hip = new THREE.Group(); hip.position.set(side * 0.11, -0.02, 0); hips.add(hip);
    limb(0.2, 0.1, pants, hip);
    const foot = mesh(new THREE.SphereGeometry(0.12, 16, 12), boot, 0, -0.38, 0.05, hip); foot.scale.set(0.95, 0.62, 1.35);
    return hip;
  };
  rig.legL = makeLeg(-1); rig.legR = makeLeg(1);

  const body = new THREE.Group(); body.position.y = 0.1; hips.add(body); rig.body = body;
  const torso = mesh(new THREE.CapsuleGeometry(0.25, 0.16, 8, 18), jacket, 0, 0.2, 0, body); torso.scale.set(1, 1, 0.85);
  const st = mesh(new THREE.CylinderGeometry(0.257, 0.257, 0.06, 24, 1, true), stripe, 0, 0.12, 0, body, false); st.scale.set(1, 1, 0.85);
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.03, 8, 6), stripe, s * 0.08, 0.27, 0.205, body, false);
  // blower on the back
  const bp = mesh(new THREE.CapsuleGeometry(0.15, 0.12, 6, 14), pack, 0, 0.26, -0.3, body); bp.scale.set(1.15, 1, 0.8); rig.pack = bp;
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), nozzleMat, 0.08, 0.48, -0.3, body);
  mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 18), packDark, 0, 0.2, -0.43, body);
  for (const s of [-1, 1]) { const strap = mesh(new THREE.TorusGeometry(0.16, 0.022, 6, 16, Math.PI), packDark, s * 0.13, 0.22, -0.06, body, false); strap.rotation.y = Math.PI / 2; strap.scale.set(1, 1.2, 1.3); }

  // big round head
  const head = new THREE.Group(); head.position.y = 0.66; body.add(head); rig.head = head;
  mesh(new THREE.SphereGeometry(0.27, 24, 18), skin, 0, 0, 0, head).scale.set(1, 0.95, 0.95);
  for (const s of [-1, 1]) {
    const eye = mesh(new THREE.SphereGeometry(0.036, 12, 10), black, s * 0.09, 0.03, 0.235, head, false); eye.scale.set(0.85, 1.25, 0.6);
    mesh(new THREE.SphereGeometry(0.011, 6, 4), white, s * 0.09 + 0.01, 0.055, 0.258, head, false);
    const ck = mesh(new THREE.SphereGeometry(0.045, 10, 8), cheek, s * 0.16, -0.05, 0.19, head, false); ck.scale.set(1, 0.7, 0.4);
  }
  mesh(new THREE.SphereGeometry(0.042, 12, 10), skin, 0, -0.01, 0.262, head, false);
  const smile = mesh(new THREE.TorusGeometry(0.06, 0.013, 6, 16, Math.PI), black, 0, -0.075, 0.232, head, false); smile.rotation.z = Math.PI;
  // cap with brim
  mesh(new THREE.SphereGeometry(0.275, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), cap, 0, 0.03, 0, head);
  const brim = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 20), cap, 0, 0.1, 0.24, head); brim.scale.set(1.05, 1, 0.75); brim.rotation.x = 0.15;
  mesh(new THREE.SphereGeometry(0.035, 10, 8), cap, 0, 0.3, 0, head);
  // ear muffs
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 16), muff, s * 0.265, -0.01, 0, head).rotation.z = Math.PI / 2;

  // arms with mitten hands
  const makeArm = (side) => {
    const sh = new THREE.Group(); sh.position.set(side * 0.29, 0.34, 0); body.add(sh);
    limb(0.2, 0.075, jacket, sh);
    mesh(new THREE.SphereGeometry(0.09, 14, 12), skin, 0, -0.33, 0, sh);
    return sh;
  };
  rig.armL = makeArm(-1); rig.armR = makeArm(1);
  rig.armR.rotation.set(-1.05, 0, 0.1);
  root.updateMatrixWorld(true);
  const handW = new THREE.Vector3(0, -0.33, 0); rig.armR.localToWorld(handW);
  const handB = body.worldToLocal(handW.clone());
  const dir = new THREE.Vector3(0, -0.3, 1).normalize();
  const tube = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.8, 14), tubeMat, 0, 0, 0, body);
  tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); tube.position.copy(handB).addScaledVector(dir, 0.3);
  const nozzle = mesh(new THREE.CylinderGeometry(0.1, 0.065, 0.14, 16), nozzleMat, 0, 0, 0, body);
  nozzle.quaternion.copy(tube.quaternion); nozzle.position.copy(handB).addScaledVector(dir, 0.72);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.14, 0.12, -0.42), new THREE.Vector3(0.36, 0.02, -0.25), new THREE.Vector3(0.36, -0.02, 0.05), handB.clone().addScaledVector(dir, -0.1)]);
  mesh(new THREE.TubeGeometry(curve, 24, 0.045, 8), toon(0x2b2b2b, 0.7), 0, 0, 0, body);
  rig.nozzleLocal = nozzle.position.clone().addScaledVector(dir, 0.1);
  // the blower grows a step at a time, same red pack and yellow mouth: 1 a wider mouth with a chrome ring, 2 a bigger pack with cooling fins and a fuel tank, 3 the same, a size bigger, with a cream stripe
  const bx = new THREE.Group(); body.add(bx); const chrome = toon(0xdfe4ea), gold = toon(0xf2b51f), noz0 = nozzle.position.clone();
  const packCols = [0xd64532, 0xd64532, 0xd64532, 0xd64532], nozCols = [0xf5c842, 0xf5c842, 0xf5c842, 0xf5c842];
  const dressBlower = () => {
    const l = Math.min(3, (progress.autumn.up || {}).blower || 0);
    while (bx.children.length) bx.remove(bx.children[0]);
    pack.color.set(packCols[l]); nozzleMat.color.set(nozCols[l]);
    const ns = [1, 1.12, 1.2, 1.28][l]; nozzle.scale.set(ns, 1 + 0.08 * l, ns); nozzle.position.copy(noz0).addScaledVector(dir, 0.02 * l);
    const ps = [1, 1.08, 1.12, 1.18][l]; bp.scale.set(1.15 * ps, ps, 0.8 * ps);
    if (l >= 1) { const ring = mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 18), chrome, 0, 0, 0, bx); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir); ring.position.copy(noz0).addScaledVector(dir, -0.1); }
    if (l >= 2) {
      for (const y of [0.16, 0.26, 0.36]) { const fin = mesh(new THREE.TorusGeometry(0.15 * ps, 0.014, 6, 20), toon(l === 3 && y === 0.26 ? 0xf4efe4 : 0x8a2a1e), 0, y, -0.3, bx, false); fin.rotation.x = Math.PI / 2; fin.scale.set(1.15, 0.8, 1); }
      const tank = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 10), toon(0xf5c842), -0.2, 0.22, -0.32, bx); tank.rotation.z = 0.1;
    }
    if (l === 3) {
      mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.04, 10), chrome, -0.21, 0.34, -0.32, bx, false);
    }
  };
  rig.dress = dressBlower;   // run from applyUpgrades
  // the leaf sack hanging on the blower: it swells as you suck
  const sack = new THREE.Group(); sack.position.set(-0.05, 0.3, -0.52); body.add(sack); rig.sack = sack;
  mesh(new THREE.SphereGeometry(0.26, 16, 12), toon(0xc9a36a, 0.8), 0, 0, 0, sack).scale.set(1, 1.1, 0.9);
  const lf = toon(0xd2691e, 0.5);
  for (let k = 0; k < 5; k++) { const a = k * 1.26; const l = mesh(new THREE.SphereGeometry(0.07, 8, 6), k % 2 ? lf : toon(0xc0392b, 0.5), Math.cos(a) * 0.12, 0.25, Math.sin(a) * 0.1, sack, false); l.scale.set(1.2, 0.35, 0.8); }
  sack.scale.setScalar(0.001); rig.sackPop = 0;
}


// blower air
const AIRN = 100;
const airGeo = new THREE.BufferGeometry();
const airPos = new Float32Array(AIRN * 3), airVel = new Float32Array(AIRN * 3), airLife = new Float32Array(AIRN);
for (let i = 0; i < AIRN; i++) airPos[i * 3 + 1] = -50;
airGeo.setAttribute('position', new THREE.BufferAttribute(airPos, 3));
const air = new THREE.Points(airGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.2, transparent: true, opacity: 0.45, depthWrite: false }));
air.frustumCulled = false; scene.add(air);
let airNext = 0;

// ---------- dogs: round cartoon dogs (Bobby, Max, Luna) ----------
const DOG_LOOKS = [
  { name: 'Bobby', fur: 0xd9a066, white: 0xfaf3e6, patch: 0x7a4a26, collar: 0xd8342a },
  { name: 'Max', fur: 0x3d3632, white: 0xf3ede2, patch: 0x1e1a17, collar: 0x2f7ae0 },
  { name: 'Luna', fur: 0xd7d2cb, white: 0xffffff, patch: 0x8d8780, collar: 0x9b4fd6 },
];
function makeDogRig(look) {
  const drig = {};
  const fur = toon(look.fur), white = toon(look.white), brown = toon(look.patch), black = toon(0x1a1a1a), shine = toon(0xffffff);
  const collarMat = toon(look.collar), tagMat = toon(0xf5c842, 0.3, 0.6), tongue = toon(0xef7d8e, 0.5);
  const root = new THREE.Group(); scene.add(root); drig.root = root;
  const body = new THREE.Group(); body.position.y = 0.34; root.add(body); drig.body = body;
  mesh(new THREE.SphereGeometry(0.3, 22, 16), fur, 0, 0, 0, body).scale.set(0.82, 0.78, 1.2);
  mesh(new THREE.SphereGeometry(0.24, 18, 12), white, 0, -0.07, 0.06, body).scale.set(0.85, 0.7, 1.15);
  mesh(new THREE.SphereGeometry(0.15, 14, 10), brown, 0.06, 0.15, -0.08, body).scale.set(1.1, 0.5, 1.3);
  // head
  const head = new THREE.Group(); head.position.set(0, 0.22, 0.32); body.add(head); drig.head = head;
  mesh(new THREE.SphereGeometry(0.24, 22, 16), fur, 0, 0, 0, head).scale.set(1, 0.93, 0.95);
  mesh(new THREE.SphereGeometry(0.13, 16, 12), white, 0, -0.07, 0.17, head).scale.set(1.05, 0.8, 1.05);
  mesh(new THREE.SphereGeometry(0.055, 12, 10), black, 0, -0.02, 0.3, head).scale.set(1.2, 0.9, 1);
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.048, 12, 10), black, s * 0.095, 0.06, 0.19, head, false).scale.set(0.9, 1.15, 0.7);
    mesh(new THREE.SphereGeometry(0.014, 6, 4), shine, s * 0.095 + 0.012, 0.085, 0.222, head, false);
    const ear = new THREE.Group(); ear.position.set(s * 0.17, 0.1, -0.03); head.add(ear);
    mesh(new THREE.SphereGeometry(0.11, 14, 10), brown, s * 0.03, -0.11, 0, ear).scale.set(0.42, 1.25, 0.85);
    if (s < 0) drig.earL = ear; else drig.earR = ear;
  }
  drig.tongue = mesh(new THREE.CapsuleGeometry(0.035, 0.05, 4, 8), tongue, 0, -0.16, 0.22, head, false); drig.tongue.rotation.x = 0.4;
  const collar = mesh(new THREE.TorusGeometry(0.16, 0.03, 10, 24), collarMat, 0, 0.1, 0.26, body); collar.rotation.x = 1.15;
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 14), tagMat, 0, 0.0, 0.38, body).rotation.x = 1.4;
  // stubby legs
  const makeLeg = (x, z, front) => {
    const hip = new THREE.Group(); hip.position.set(x, -0.1, z); body.add(hip);
    limb(0.09, 0.065, fur, hip);
    mesh(new THREE.SphereGeometry(0.08, 12, 10), white, 0, -0.2, 0.02, hip).scale.set(1, 0.65, 1.25);
    return { hip, front };
  };
  drig.legs = [makeLeg(-0.14, 0.2, true), makeLeg(0.14, 0.2, true), makeLeg(-0.14, -0.2, false), makeLeg(0.14, -0.2, false)];
  // tail: wag group, then a tilted capsule
  const wag = new THREE.Group(); wag.position.set(0, 0.1, -0.33); body.add(wag); drig.tail = wag;
  const tilt = new THREE.Group(); tilt.rotation.x = -0.75; wag.add(tilt);
  mesh(new THREE.CapsuleGeometry(0.045, 0.16, 4, 10), fur, 0, 0.1, 0, tilt);
  mesh(new THREE.SphereGeometry(0.05, 10, 8), white, 0, 0.21, 0, tilt);
  return drig;
}
const dogs = DOG_LOOKS.map((look, k) => ({ name: look.name, rig: makeDogRig(look), active: k === 0, x: 6 - k * 4, z: 5 - k * 3, vx: 0, vz: 0, yaw: 0, state: 'walk', tx: 4, tz: 7, timer: 0, stuck: 0, speed: 1.4, phase: 0, amp: 0, lastPile: -99, waypoints: 0, sniff: 0, dig: 0 }));
const dog = dogs[0];
const dogDist = (x, z) => { let m = 99; for (const d of dogs) if (d.active) m = Math.min(m, Math.hypot(x - d.x, z - d.z)); return m; };


function buildTrain(g, k) {   // the little zoo train: an engine and an open carriage
  const body = toon(k ? 0x1f5d8a : 0x2f7a3c), red = toon(0xc8321e), dark = toon(0x2f2d2a), gold = toon(0xf2c230), seat = toon(0xf4efe4);
  mesh(new THREE.BoxGeometry(1.0, 0.7, 1.6), body, 0, 0.6, 0.55, g); mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.0, 14), body, 0, 1.05, 0.85, g).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.5, 10), dark, 0, 1.6, 1.15, g); mesh(new THREE.TorusGeometry(0.16, 0.04, 6, 12), gold, 0, 1.85, 1.15, g, false).rotation.x = Math.PI / 2;
  mesh(new THREE.BoxGeometry(1.0, 0.9, 0.7), body, 0, 1.35, 0.0, g); mesh(new THREE.BoxGeometry(1.2, 0.1, 0.9), red, 0, 1.85, 0.0, g);
  mesh(new THREE.SphereGeometry(0.2, 12, 10), toon(0xf0c29b), 0, 1.55, 0.05, g); mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.12, 12), toon(0x34558a), 0, 1.72, 0.05, g);
  mesh(new THREE.BoxGeometry(1.0, 0.5, 1.4), red, 0, 0.55, -1.4, g); for (const z of [-1.0, -1.7]) mesh(new THREE.BoxGeometry(0.9, 0.12, 0.3), seat, 0, 0.85, z, g);
  for (const x of [-0.45, 0.45]) for (const z of [-0.8, -2.0]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5), gold, x, 1.25, z, g, false);
  mesh(new THREE.BoxGeometry(1.1, 0.08, 1.5), toon(0xf2c230), 0, 1.72, -1.4, g);
  for (const x of [-0.52, 0.52]) for (const z of [0.9, 0.1, -1.0, -1.8]) mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 12), dark, x, 0.22, z, g).rotation.z = Math.PI / 2;
}
// ---------- joggers ----------
const joggers = [];
for (let k = 0; k < (pathCurves.length ? 2 : 0); k++) {
  const g = new THREE.Group(); scene.add(g); g.visible = false;
  if (LOC.forklift) {   // a little forklift with a driver and a pallet of crates
    if (LOC.train) buildTrain(g, k); else {
    const body = toon(k ? 0xf2c230 : 0xe0702e), dark = toon(0x2f2d2a), wood = toon(0x9a6a3a);
    mesh(new THREE.BoxGeometry(1.1, 0.6, 1.5), body, 0, 0.55, 0, g); mesh(new THREE.BoxGeometry(1.0, 0.5, 0.5), dark, 0, 0.6, -0.55, g);
    for (const x of [-0.5, 0.5]) mesh(new THREE.BoxGeometry(0.06, 1.8, 0.06), dark, x, 1.1, 0.1, g, false);
    mesh(new THREE.BoxGeometry(1.1, 0.06, 1.1), dark, 0, 2.0, -0.15, g);
    for (const x of [-0.42, 0.42]) mesh(new THREE.BoxGeometry(0.06, 1.4, 0.06), dark, x, 1.3, -0.65, g, false);
    mesh(new THREE.BoxGeometry(0.9, 0.08, 0.9), wood, 0, 0.35, 1.25, g); mesh(new THREE.BoxGeometry(0.8, 0.6, 0.8), wood, 0, 0.72, 1.25, g);
    mesh(new THREE.SphereGeometry(0.2, 12, 10), toon(0xf0c29b), 0, 1.3, -0.1, g); mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.12, 12), toon(0xf2c230), 0, 1.45, -0.1, g);
    for (const x of [-0.56, 0.56]) for (const z of [-0.5, 0.5]) mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 12), dark, x, 0.22, z, g).rotation.z = Math.PI / 2; }
    const dummy = () => { const d = new THREE.Group(); g.add(d); return d; };
    joggers.push({ g, legs: [dummy(), dummy()], arms: [dummy(), dummy()], fork: true, x: 0, z: 0, vx: 0, vz: 0, u: 0.5, dir: k ? -1 : 1, curve: pathCurves[k % pathCurves.length], len: pathCurves[k % pathCurves.length].getLength(), active: false, phase: 0 });
    continue;
  }
  const suit = toon(k ? 0x2a9d8f : 0xe84a8a), skin = toon(k ? 0x8d5a3b : 0xf0c29b), shoe = toon(0xf4f4f0), band = toon(0xffd21f);
  const hips = new THREE.Group(); hips.position.y = 0.5; g.add(hips);
  const legs = [], arms = [];
  for (const sd of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(sd * 0.1, 0, 0); hips.add(hip); limb(0.24, 0.08, suit, hip);
    mesh(new THREE.SphereGeometry(0.09, 10, 8), shoe, 0, -0.4, 0.04, hip).scale.set(0.9, 0.6, 1.4); legs.push(hip);
  }
  mesh(new THREE.CapsuleGeometry(0.2, 0.2, 6, 12), suit, 0, 0.32, 0, hips);
  mesh(new THREE.SphereGeometry(0.21, 16, 12), skin, 0, 0.78, 0, hips);
  for (const sd of [-1, 1]) mesh(new THREE.SphereGeometry(0.03, 8, 6), toon(0x1d1d1d), sd * 0.07, 0.8, 0.19, hips, false);
  const hb = mesh(new THREE.TorusGeometry(0.205, 0.035, 6, 18), band, 0, 0.84, 0, hips); hb.rotation.x = Math.PI / 2;
  for (const sd of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(sd * 0.25, 0.45, 0); hips.add(sh); limb(0.16, 0.06, suit, sh);
    mesh(new THREE.SphereGeometry(0.07, 8, 6), skin, 0, -0.27, 0, sh); arms.push(sh);
  }
  joggers.push({ g, legs, arms, x: 0, z: 0, vx: 0, vz: 0, u: 0.5, dir: k ? -1 : 1, curve: pathCurves[k % pathCurves.length], len: pathCurves[k % pathCurves.length].getLength(), active: false, phase: 0 });
}
function cartSpot(out) {
  let best = null, bs = -1e9;
  for (let k = 0; k < 32; k++) {
    const a = k / 32 * 6.283, x = PILE_HOME.x + Math.cos(a) * (PILE.r + 2.2), z = PILE_HOME.z + Math.sin(a) * (PILE.r + 2.2);
    if (!insidePark(x, z, 1.4) || obstacles.some(o => o !== BIN.obs && Math.hypot(x - o.x, z - o.z) < o.r + 1.3) || Math.hypot(x - BIN.x, z - BIN.z) < 2.5) continue;
    const sc = Math.hypot(x - RIVAL_HOME.x, z - RIVAL_HOME.z) - Math.hypot(x - LOC.start[0], z - LOC.start[1]) * 0.3 - (distToPath(x, z) < 1.4 ? 2 : 0);
    if (sc > bs) { bs = sc; best = [x, z]; }
  }
  if (!best) best = [LOC.start[0] + 2.2, LOC.start[1] + 1.2];
  out.x = best[0]; out.z = best[1]; return out;
}
function placeJoggers() {
  joggers.forEach((j, k) => {
    j.active = G.playing && k < LV.joggers; j.g.visible = j.active;
    j.u = k ? 0.15 : 0.85; j.dir = k ? 1 : -1;
    if (j.active || !j.route) { const cs = hasCart() ? cartSpot({}) : null, tmp = cs && { x: cs.x, z: cs.z, r: 1.2, h: 1 }; if (tmp) obstacles.push(tmp); j.route = jogRoute(j.curve); j.len = j.route.getLength(); if (tmp) obstacles.pop(); }
    const p = j.route.getPointAt(j.u); j.x = p.x; j.z = p.z; j.vx = j.vz = 0;
  });
}
const _jt = { x: 0, z: 0 };
// a jogging route: the path, kept inside the park, bent in a smooth arc around the fountain and anything else in the way
function jogRoute(curve) {
  const M = 400, pts = [];
  for (let i = 0; i <= M; i++) { const q = curve.getPointAt(i / M); parkClamp(q.x, q.z, 1.0, _jt); pts.push({ x: _jt.x, z: _jt.z }); }
  // every stretch that comes too close to an obstacle is replaced by an arc around it (round a playground they take the walkway)
  for (const o of LOC.centre === 'playground' && !LOC.pathStyle ? [{ x: 0, z: 0, r: 3.85 }, ...obstacles] : obstacles) {
    if (o.wall) continue;
    const need = o.r + 0.55, R = need + 1.5;
    let i = 0;
    while (i <= M) {
      if (Math.hypot(pts[i].x - o.x, pts[i].z - o.z) >= R) { i++; continue; }
      let a = i; while (i <= M && Math.hypot(pts[i].x - o.x, pts[i].z - o.z) < R) i++;
      let b = i - 1;
      let minD = 99; for (let k = a; k <= b; k++) minD = Math.min(minD, Math.hypot(pts[k].x - o.x, pts[k].z - o.z));
      if (minD >= need) continue;
      a = Math.max(0, a - 1); b = Math.min(M, b + 1);
      const ra = Math.hypot(pts[a].x - o.x, pts[a].z - o.z), rb = Math.hypot(pts[b].x - o.x, pts[b].z - o.z);
      const ta = Math.atan2(pts[a].z - o.z, pts[a].x - o.x);
      let sweep = wrapAng(Math.atan2(pts[b].z - o.z, pts[b].x - o.x) - ta);
      // go round on the side where the middle of the stretch already leans
      const m = pts[(a + b) >> 1], cross = (pts[b].x - pts[a].x) * (m.z - o.z) - (pts[b].z - pts[a].z) * (m.x - o.x);
      const wantPos = cross < 0;
      if (Math.abs(Math.abs(sweep) - Math.PI) < 0.35) sweep = wantPos ? Math.abs(sweep) : -Math.abs(sweep);
      for (let k = a; k <= b; k++) {
        const t = b > a ? (k - a) / (b - a) : 0, th = ta + sweep * t;
        const rr = Math.max(need, (ra * (1 - t) + rb * t) - (R - need) * Math.sin(Math.PI * t) * 0.9);
        pts[k].x = o.x + Math.cos(th) * rr; pts[k].z = o.z + Math.sin(th) * rr;
      }
    }
  }
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 1; i < M; i++) { pts[i].x = (pts[i - 1].x + pts[i].x * 2 + pts[i + 1].x) / 4; pts[i].z = (pts[i - 1].z + pts[i].z * 2 + pts[i + 1].z) / 4; }
    for (const o of obstacles) for (const p of pts) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), need = o.r + 0.45; if (d < need && d > 1e-3) { p.x = o.x + dx / d * need; p.z = o.z + dz / d * need; } }
  }
  return new THREE.CatmullRomCurve3(pts.filter((_, i) => i % 4 === 0 || i === M).map(p => new THREE.Vector3(p.x, 0, p.z)));
}
function updateJoggers(dt) {
  for (const j of joggers) {
    if (!j.active) continue;
    if (!j.route) { j.route = jogRoute(j.curve); j.len = j.route.getLength(); }
    if (!j.daze) j.daze = addDaze(j.g, 1.6, 0.9);
    showDaze(j.daze, j.stun || 0);
    if ((j.stun || 0) > G.t) { j.vx = j.vz = 0; j.legs[0].rotation.x = j.legs[1].rotation.x = 0; j.arms[0].rotation.x = j.arms[1].rotation.x = 0; j.g.position.y = GROUND_Y; continue; }
    j.u += j.dir * (j.fork ? 3.4 : 4.8) * dt / j.len;
    if (j.u > 0.95) { j.u = 0.95; j.dir = -1; } else if (j.u < 0.05) { j.u = 0.05; j.dir = 1; }
    { const q = j.route.getPointAt(Math.min(0.95, Math.max(0.05, j.u + j.dir * 1.2 / j.len)));   // something parked in the way (the cart): turn round
      if (RIDE.owned && !RIDE.on && Math.hypot(q.x - RIDE.x, q.z - RIDE.z) < 1.4) j.dir = -j.dir; }
    const p = j.route.getPointAt(j.u), tan = j.route.getTangentAt(j.u);
    j.vx = (p.x - j.x) / Math.max(dt, 1e-3); j.vz = (p.z - j.z) / Math.max(dt, 1e-3);
    j.x = p.x; j.z = p.z;
    j.phase += dt * 11;
    j.g.position.set(j.x, GROUND_Y + (j.fork ? Math.abs(Math.sin(j.phase * 2)) * 0.015 : Math.abs(Math.sin(j.phase)) * 0.08), j.z);
    j.yaw = (j.yaw ?? 0) + wrapAng(Math.atan2(tan.x * j.dir, tan.z * j.dir) - (j.yaw ?? 0)) * damp(12, dt);
    j.g.rotation.y = j.yaw;
    j.legs[0].rotation.x = Math.sin(j.phase) * 0.9; j.legs[1].rotation.x = -Math.sin(j.phase) * 0.9;
    j.arms[0].rotation.x = -Math.sin(j.phase) * 0.9; j.arms[1].rotation.x = Math.sin(j.phase) * 0.6;
    // bump the player aside
    const dx = player.x - j.x, dz = player.z - j.z, d = Math.hypot(dx, dz);
    const jr = j.fork ? 1.1 : 0.65; if (d < jr && d > 1e-3 && !RIDE.on) { player.x = j.x + dx / d * jr; player.z = j.z + dz / d * jr; }
  }
}
// ---------- dazed: spinning stars above whoever the horn hit ----------
const dazeTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const star = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); x.stroke(); };
  x.fillStyle = '#ffd21f'; x.strokeStyle = '#2b2418'; x.lineWidth = 4; x.lineJoin = 'round';
  star(30, 70, 22); star(64, 38, 26); star(98, 70, 22);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
function addDaze(parent, y, size) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dazeTex, transparent: true, depthWrite: false }));
  sp.scale.setScalar(size); sp.position.y = y; sp.visible = false; sp.userData.noOutline = true; sp.userData.y = y; parent.add(sp); return sp;
}
function showDaze(sp, until) {
  const on = G.playing && until > G.t; sp.visible = on;
  if (on) { sp.material.rotation = Math.sin(G.t * 4) * 0.35; sp.position.y = sp.userData.y + Math.sin(G.t * 6) * 0.05; sp.material.opacity = Math.min(1, (until - G.t) * 2); }
}
