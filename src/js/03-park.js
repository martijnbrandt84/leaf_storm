// ---------- ground: pavement, road ring, inner sidewalk ----------
if (!LOC.edge) {
  const LINKS = LOC.around === 'links';
  const pave = LOC.around === 'farm' ? noiseTex('#7d9a48', ['#728f40', '#88a552', '#6e8a3c', '#93ad5c'], 256, 2) : LOC.around === 'zoo' ? noiseTex('#6e9a42', ['#64903a', '#78a44a', '#5e8836', '#82aa52'], 256, 2) : LOC.snow ? noiseTex('#e9eef2', ['#dfe6ec', '#f6f8fa', '#d3dce4'], 256, 2) : LINKS ? noiseTex('#5d7a33', ['#52702c', '#6a873b', '#58752f', '#7a8f45'], 256, 2) : LOC.around === 'city' ? tileTex('#bdb4a6', 'rgba(90,80,70,0.18)') : LOC.around === 'houses' ? noiseTex('#7f9a48', ['#718c3e', '#8ca552', '#768f42'], 256, 2) : noiseTex('#5a5a2e', ['#4e4f28', '#6a6233', '#7a5a2a', '#4a5228'], 256, 2);
  pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(60, 60);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), tm({ map: pave }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const asphalt = LOC.around === 'zoo' ? noiseTex('#cbbd9c', ['#c0b190', '#d6c8a8', '#bfae8c'], 256, 2) : (LOC.around === 'forest' || LOC.around === 'farm') ? noiseTex('#5a5a2e', ['#4e4f28', '#6a6233', '#7a5a2a', '#4a5228'], 256, 2) : noiseTex('#4f4c49', ['#45423f', '#5a5754', '#3f3d3a'], 256, 2); asphalt.wrapS = asphalt.wrapT = THREE.RepeatWrapping; asphalt.repeat.set(0.12, 0.12);
  const RW = LOC.around === 'zoo' ? 4.5 : ROAD_W, rs = shapeFrom(rrect(INNER.hx + RW, INNER.hz + RW, INNER.r + RW, 1));
  rs.holes.push(new THREE.Path(rrect(INNER.hx, INNER.hz, INNER.r, 1).map(([x, z]) => new THREE.Vector2(x, -z))));
  const road = new THREE.Mesh(new THREE.ShapeGeometry(rs), tm({ map: asphalt }));
  road.rotation.x = -Math.PI / 2; road.position.y = 0.02; road.receiveShadow = true; if (!LINKS && !LOC.ring) scene.add(road);   // no road around a golf course

  const inner = LINKS ? noiseTex('#6f8f3e', ['#668637', '#789946', '#6a8a3a'], 256, 2) : (LOC.around === 'forest' || LOC.around === 'farm') ? noiseTex('#c8b48c', ['#b8a47c', '#d6c49e'], 256, 2) : tileTex('#cfc6b6', 'rgba(90,80,70,0.16)'); inner.wrapS = inner.wrapT = THREE.RepeatWrapping; inner.repeat.set(0.5, 0.5);
  const ground2 = LOC.ring === 'none' ? (() => { const t = pave.clone(); t.needsUpdate = true; t.repeat.set(0.25, 0.25); return t; })() : inner;   // no path round the field: just the ground
  const side = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom(rrect(INNER.hx, INNER.hz, INNER.r, 1)), { depth: LOC.ring === 'none' ? 0.01 : 0.08, bevelEnabled: false }), tm({ map: ground2 }));
  side.rotation.x = -Math.PI / 2; side.position.y = 0.0; side.receiveShadow = true; scene.add(side);

  // curbs
  const curbMat = lam({ color: 0xa8a294 });
  for (const [hx, hz, r] of [[INNER.hx, INNER.hz, INNER.r], [INNER.hx + ROAD_W, INNER.hz + ROAD_W, INNER.r + ROAD_W]].slice(0, LINKS || LOC.ring === 'none' ? 0 : (LOC.around === 'forest' || LOC.around === 'farm' || LOC.around === 'zoo') ? 1 : 2)) {
    const pts = rrect(hx, hz, r, 1).map(([x, z]) => new THREE.Vector3(x, 0.08, z));
    const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), pts.length * 2, 0.1, 5, true), curbMat);
    c.receiveShadow = true; scene.add(c);
  }
}

// ---------- the park: organic lawn, curb, hedge ----------
const edgePts = [];
for (let i = 0; i < 180; i++) edgePts.push(parkEdge(i / 180 * Math.PI * 2));
function stripeTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#78a443' : '#689537'; g.fillRect(0, k * 64, 256, 64); }
  const sp = ['#5f8a32', '#82ad4c', '#6e9a3c', '#8ab554'];
  for (let i = 0; i < 4200; i++) { g.fillStyle = sp[(Math.random() * sp.length) | 0]; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function courtTex() {   // school asphalt with painted lines
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#5b5955'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { g.fillStyle = ['#53514d', '#65635f', '#4d4b48'][i % 3]; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function deckTex() {   // wooden decking
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let k = 0; k < 16; k++) { g.fillStyle = ['#a8794c', '#9c6f44', '#b38452', '#a07248'][k % 4]; g.fillRect(0, k * 16, 256, 15); g.fillStyle = '#6e4c2e'; g.fillRect(0, k * 16 + 15, 256, 1); g.fillRect((k * 97) % 256, k * 16, 1, 15); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = 'rgba(60,40,20,0.12)'; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 1); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const grassTex = LOC.lawn === 'moss' ? noiseTex('#5d6e34', ['#52632e', '#6a7a3c', '#4c5a2a', '#76804a', '#6b5a36'], 256, 2) : LOC.lawn === 'court' ? courtTex() : LOC.lawn === 'deck' ? deckTex() : LOC.lawn === 'snow' ? noiseTex('#eef2f5', ['#e2e8ee', '#f8fafc', '#d6dee6', '#c9d6c0'], 256, 2) : LOC.night ? noiseTex('#3f5a34', ['#36502c', '#4a6640', '#3a5230'], 256, 2) : LOC.lawn === 'fairway' ? stripeTex() : LOC.lawn === 'cobbles' ? tileTex('#b3a794', 'rgba(70,58,44,0.32)', 128, 8) : LOC.around === 'forest' ? noiseTex('#62803a', ['#56722f', '#6f8c42', '#5c7632', '#7a8a40'], 256, 2) : noiseTex('#6f8c3a', ['#5f7c30', '#7e9b45', '#688536', '#8a9f4a'], 256, 2);
grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; { const k = LOC.lawn === 'cobbles' ? 0.28 : LOC.lawn === 'deck' ? 0.35 : 0.14; grassTex.repeat.set(k, k); }
{
  const lawn = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom(edgePts), { depth: GROUND_Y, bevelEnabled: false, curveSegments: 1 }), [tm({ map: grassTex }), lam({ color: 0x5a4a36 })]);
  lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; scene.add(lawn);
  const rim = edgePts.map(([x, z]) => new THREE.Vector3(x * 1.005, GROUND_Y, z * 1.005));
  const curb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 360, 0.14, 6, true), lam({ color: 0xb3ab9c }));
  curb.receiveShadow = true; scene.add(curb);
  if (LOC.lawn === 'court') {   // painted pitch lines
    const lineM = new THREE.MeshBasicMaterial({ color: 0xf4efe4, transparent: true, opacity: 0.85 }), W = PA - 1.2, H = PB - 1.6, y = GROUND_Y + 0.006;
    const strip = (x, z, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineM); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); };
    strip(0, -H, W * 2, 0.12); strip(0, H, W * 2, 0.12); strip(-W, 0, 0.12, H * 2); strip(W, 0, 0.12, H * 2); strip(5.5, 0, 0.12, H * 2);
    for (const sx of [-1, 1]) { strip(sx * (W - 2.5), -1.5, 0.12, 6); strip(sx * (W - 1.25), -4.5, 2.5, 0.12); strip(sx * (W - 1.25), 1.5, 2.5, 0.12); }
  }
  if (LOC.edge) {   // the park stands on something: a tall building or a stone quay
    const ROOF = LOC.around === 'roof', depth = ROOF ? 40 : 1.6;
    const fc = document.createElement('canvas'); fc.width = 128; fc.height = 128; const fg = fc.getContext('2d');
    fg.fillStyle = ROOF ? '#c9c0b0' : '#8a8478'; fg.fillRect(0, 0, 128, 128);
    if (ROOF) for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { fg.fillStyle = (x + y) % 3 ? '#5f7f99' : '#ffe3a3'; fg.fillRect(x * 32 + 6, y * 32 + 8, 20, 18); }
    else for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { fg.fillStyle = (x + y) % 2 ? '#7c766a' : '#948e82'; fg.fillRect(x * 32 + (y % 2) * 16, y * 16, 31, 15); }
    const ft = new THREE.CanvasTexture(fc); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.colorSpace = THREE.SRGBColorSpace; ft.repeat.set(ROOF ? 0.25 : 0.4, ROOF ? 0.1 : 0.4);
    const base = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom(edgePts), { depth, bevelEnabled: false, curveSegments: 1 }), [lam({ color: ROOF ? 0xb9b2a4 : 0x8a8478 }), tm({ map: ft })]);
    base.rotation.x = -Math.PI / 2; base.position.y = -depth + 0.001; base.receiveShadow = true; scene.add(base);
  }
}

// winding paths
const pathCurves = LOC.paths.map(pts => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))));
const pathSamples = [], _pc = { x: 0, z: 0 };
const entrances = [...(LOC.doors || [])];
{
  const gravelTex = noiseTex(LOC.pathCol[0], LOC.pathCol.slice(1), 256, 2); gravelTex.wrapS = gravelTex.wrapT = THREE.RepeatWrapping; gravelTex.repeat.set(1, 1);
  const swept = noiseTex('#c9d1d8', ['#bcc5cd', '#d6dde3', '#aeb8c1'], 256, 2);
  const gravel = LOC.pathStyle === 'paint' ? new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.clearRect(0, 0, 64, 64); g.fillStyle = '#f2c230'; g.fillRect(0, 0, 5, 64); g.fillRect(59, 0, 5, 64); g.fillRect(29, 0, 6, 30); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })(), transparent: true, side: THREE.DoubleSide }) : tm({ map: gravelTex, side: THREE.DoubleSide });
  gravel.side = THREE.DoubleSide;
  for (const curve of pathCurves) {
    const n = 140, w = 2.2, pos = [], uv = [], idx = []; let len = 0, prev = null, wasIn = null;
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = curve.getPointAt(t), tan = curve.getTangentAt(t);
      const nx = -tan.z, nz = tan.x, nl = Math.hypot(nx, nz) || 1;
      if (prev) len += p.distanceTo(prev); prev = p.clone();
      // the gravel stops at the curb: points past the lawn edge are pulled back onto it
      for (const sd of [1, -1]) { parkClamp(p.x + sd * nx / nl * w / 2, p.z + sd * nz / nl * w / 2, 0.02, _pc); pos.push(_pc.x, GROUND_Y + 0.008, _pc.z); }
      uv.push(0, len / 3, 0.7, len / 3);
      if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      pathSamples.push([p.x, p.z]);
      const inn = insidePark(p.x, p.z, 0);
      if (wasIn !== null && inn !== wasIn) entrances.push([p.x, p.z]);
      wasIn = inn;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, gravel); m.receiveShadow = true; if (LOC.pathStyle !== 'none') scene.add(m);
  }
  // a playground in the middle gets a walkway around it, so the paths run round it instead of across it
  if (LOC.centre === 'playground' && !LOC.pathStyle) {
    const rt = gravelTex.clone(); rt.needsUpdate = true; rt.repeat.set(3.5, 3.5);
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.75, 5.0, 64), tm({ map: rt })); ring.rotation.x = -Math.PI / 2; ring.position.y = GROUND_Y + 0.01; ring.receiveShadow = true; scene.add(ring);
    for (let k = 0; k < 48; k++) { const a = k / 48 * 6.283; pathSamples.push([Math.cos(a) * 4.4, Math.sin(a) * 4.4]); }
  }
}
const distToPath = (x, z) => { let d = 1e9; for (const [px, pz] of pathSamples) d = Math.min(d, Math.hypot(x - px, z - pz)); return d; };

// the edge of the play area: hedge, bollards, picket fence or stone wall, open at the path entrances
{
  const B = LOC.border, gap = { hedge: 0.75, bollards: 1.7, fence: 0.3, wall: 0.95, rail: 1.2, iron: 0.32, rustic: 1.5, lowrail: 1.3, shrub: 0.8, rough: 0.6 }[B], inset = B === 'hedge' || B === 'shrub' ? 0.55 : 0.35;
  const spots = []; let acc = 0;
  for (let i = 0; i < 1440; i++) {
    const th = i / 1440 * Math.PI * 2, [ex, ez] = parkEdge(th);
    const k = (parkR(th) - inset / edgeReff(th)) / parkR(th), x = ex * k, z = ez * k;
    if (i > 0) { const [px, pz] = parkEdge((i - 1) / 1440 * Math.PI * 2); acc += Math.hypot(ex - px, ez - pz); }
    if (acc < gap) continue; acc = 0;
    if (!LOC.edge && entrances.some(([qx, qz]) => Math.hypot(x - qx, z - qz) < 1.9)) continue;
    const [nx, nz] = parkEdge(th + 0.01); spots.push({ x, z, ang: Math.atan2(nx - ex, nz - ez) });
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), c = new THREE.Color();
  const inst = (geo, mat, list, fn) => { const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((sp, i) => { fn(sp, i); m.compose(pv, q, sv); im.setMatrixAt(i, m); if (im.instanceColor !== undefined) { } }); im.castShadow = true; im.receiveShadow = true; scene.add(im); return im; };
  if (B === 'hedge') {
    const hedge = inst(new THREE.SphereGeometry(0.62, 14, 10), lam({ color: 0xffffff }), spots, sp => { const s = 0.85 + srand() * 0.35; q.identity(); sv.set(s, s * 0.85, s); pv.set(sp.x, GROUND_Y + 0.35 * s, sp.z); });
    spots.forEach((_, i) => { c.setHSL(0.25 + srand() * 0.05, 0.42, 0.24 + srand() * 0.06); hedge.setColorAt(i, c); });
  } else if (B === 'rustic') {   // a farm fence: rough posts and two rails
    const wood = lam({ color: 0x8a5e38 });
    inst(new THREE.BoxGeometry(0.16, 1.1, 0.16), wood, spots, sp => { q.setFromEuler(e.set(0, sp.ang + (srand() - 0.5) * 0.15, (srand() - 0.5) * 0.08)); sv.set(1, 0.9 + srand() * 0.2, 1); pv.set(sp.x, GROUND_Y + 0.5, sp.z); });
    for (const y of [0.42, 0.85]) inst(new THREE.BoxGeometry(0.07, 0.12, 1.58), wood, spots, sp => { q.setFromEuler(e.set(0, sp.ang, (srand() - 0.5) * 0.06)); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + y, sp.z); });
  } else if (B === 'lowrail') {   // the zoo: a low green railing with bushes here and there
    const green = lam({ color: 0x2f5a3a });
    inst(new THREE.CylinderGeometry(0.04, 0.05, 0.8, 6), green, spots, sp => { q.identity(); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + 0.4, sp.z); });
    for (const y of [0.78, 0.4]) inst(new THREE.BoxGeometry(0.05, 0.06, 1.34), green, spots, sp => { q.setFromEuler(e.set(0, sp.ang, 0)); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + y, sp.z); });
    const few = spots.filter((_, i) => i % 5 === 2); const b = inst(new THREE.SphereGeometry(0.6, 12, 9), lam({ color: 0xffffff }), few, sp => { const k = 0.8 + srand() * 0.5; q.identity(); sv.set(k * 1.3, k * 0.75, k); pv.set(sp.x, GROUND_Y + 0.35 * k, sp.z); });
    few.forEach((_, i) => { c.setHSL(0.26 + srand() * 0.05, 0.4, 0.26 + srand() * 0.07); b.setColorAt(i, c); });
  } else if (B === 'shrub') {   // the edge of the wood: mixed bushes, ferns, rocks and the odd log, not a neat hedge
    const bushes = spots.filter(() => srand() < 0.8), rocks = spots.filter(() => srand() < 0.12), logsE = spots.filter(() => srand() < 0.05);
    const b = inst(new THREE.SphereGeometry(0.62, 12, 9), lam({ color: 0xffffff }), bushes, sp => { const k = 0.6 + srand() * 0.9; q.setFromEuler(e.set(0, srand() * 6, 0)); sv.set(k * (1 + srand() * 0.5), k * (0.6 + srand() * 0.5), k); pv.set(sp.x + (srand() - 0.5) * 0.5, GROUND_Y + 0.3 * k, sp.z + (srand() - 0.5) * 0.5); });
    bushes.forEach((_, i) => { const r = srand(); c.setHSL(r < 0.25 ? 0.08 + srand() * 0.04 : 0.22 + srand() * 0.08, r < 0.25 ? 0.5 : 0.35, 0.22 + srand() * 0.1); b.setColorAt(i, c); });
    inst(new THREE.DodecahedronGeometry(0.45, 0), lam({ color: 0x8a867e }), rocks, sp => { const k = 0.7 + srand() * 0.8; q.setFromEuler(e.set(srand() * 3, srand() * 3, 0)); sv.set(k, k * 0.7, k); pv.set(sp.x, GROUND_Y + 0.15 * k, sp.z); });
    inst(new THREE.CylinderGeometry(0.22, 0.25, 2.2, 8), lam({ color: 0x6a4a34 }), logsE, sp => { q.setFromEuler(e.set(0, sp.ang, Math.PI / 2)); q.setFromEuler(e.set(Math.PI / 2, sp.ang + Math.PI / 2, 0, 'YXZ')); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + 0.2, sp.z); });
  } else if (B === 'rough') {   // the golf course: a band of long rough grass instead of a hedge
    const r = inst(new THREE.ConeGeometry(0.35, 0.7, 6), lam({ color: 0xffffff }), spots, sp => { const k = 0.6 + srand() * 0.8; q.setFromEuler(e.set((srand() - 0.5) * 0.3, srand() * 6, (srand() - 0.5) * 0.3)); sv.set(k * 1.4, k, k * 1.4); pv.set(sp.x + (srand() - 0.5) * 0.4, GROUND_Y + 0.3 * k, sp.z + (srand() - 0.5) * 0.4); });
    spots.forEach((_, i) => { c.setHSL(0.15 + srand() * 0.06, 0.4, 0.38 + srand() * 0.12); r.setColorAt(i, c); });
  } else if (B === 'bollards') {
    inst(new THREE.CylinderGeometry(0.13, 0.15, 0.8, 10), lam({ color: 0x3a3d40 }), spots, sp => { q.identity(); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + 0.4, sp.z); });
    inst(new THREE.SphereGeometry(0.15, 10, 8), lam({ color: 0xc9a54a }), spots, sp => { q.identity(); sv.set(1, 0.7, 1); pv.set(sp.x, GROUND_Y + 0.82, sp.z); });
  } else if (B === 'rail') {
    const steel = lam({ color: 0x8a9098 }), glassM = tm({ color: 0xbfe0f0, transparent: true, opacity: 0.28, depthWrite: false });
    inst(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6), steel, spots, sp => { q.identity(); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + 0.5, sp.z); });
    inst(new THREE.BoxGeometry(0.03, 0.75, 1.15), glassM, spots, sp => { q.setFromEuler(e.set(0, sp.ang, 0)); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + 0.6, sp.z); }).userData.noOutline = true;
    inst(new THREE.BoxGeometry(0.08, 0.05, 1.22), steel, spots, sp => { q.setFromEuler(e.set(0, sp.ang, 0)); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + 1.0, sp.z); });
  } else if (B === 'iron') {
    const black = lam({ color: 0x1f1f24 });
    inst(new THREE.BoxGeometry(0.04, 1.3, 0.04), black, spots, sp => { q.identity(); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + 0.65, sp.z); });
    inst(new THREE.ConeGeometry(0.05, 0.16, 4), black, spots, sp => { q.identity(); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + 1.36, sp.z); });
    for (const y of [0.25, 1.1]) inst(new THREE.BoxGeometry(0.03, 0.04, 0.36), black, spots, sp => { q.setFromEuler(e.set(0, sp.ang, 0)); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + y, sp.z); });
  } else if (B === 'fence') {
    const white = lam({ color: 0xf4efe6 });
    inst(new THREE.BoxGeometry(0.1, 0.95, 0.05), white, spots, sp => { q.setFromEuler(e.set(0, sp.ang, 0)); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + 0.47, sp.z); });
    inst(new THREE.ConeGeometry(0.07, 0.14, 4), white, spots, sp => { q.setFromEuler(e.set(0, sp.ang + Math.PI / 4, 0)); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + 1.0, sp.z); });
    for (const y of [0.3, 0.72]) inst(new THREE.BoxGeometry(0.04, 0.09, 0.34), white, spots, sp => { q.setFromEuler(e.set(0, sp.ang, 0)); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + y, sp.z); });
  } else {
    const wall = inst(new THREE.BoxGeometry(0.55, 0.6, 1.0), lam({ color: 0xffffff }), spots, sp => { q.setFromEuler(e.set(0, sp.ang, 0)); const s = 0.9 + srand() * 0.2; sv.set(1, s, 1); pv.set(sp.x, GROUND_Y + 0.3 * s, sp.z); });
    spots.forEach((_, i) => { c.setHSL(0.08 + srand() * 0.05, 0.08, 0.5 + srand() * 0.12); wall.setColorAt(i, c); });
    inst(new THREE.BoxGeometry(0.62, 0.08, 1.02), lam({ color: 0x7c8a4a }), spots, sp => { q.setFromEuler(e.set(0, sp.ang, 0)); sv.set(1, 1, 1); pv.set(sp.x, GROUND_Y + 0.64, sp.z); });
  }
}

// grass tufts (they bend under the blower, the vacuum and the cart: see updateGrass)
const TUFT = { n: 0 };
{
  const tuftGeo = new THREE.ConeGeometry(0.03, 0.16, 3); tuftGeo.translate(0, 0.08, 0);
  const COUNT = ['cobbles', 'court', 'deck', 'snow'].includes(LOC.lawn) ? 1 : 700;
  const tufts = new THREE.InstancedMesh(tuftGeo, lam({ color: 0xffffff }), COUNT);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
  let n = 0, guard = 0; const base = [];
  while (n < COUNT && guard++ < 20000) {
    const x = (srand() * 2 - 1) * PA, z = (srand() * 2 - 1) * PB;
    if (!insidePark(x, z, 1.3) || distToPath(x, z) < 1.4) continue;
    q.setFromEuler(new THREE.Euler((srand() - 0.5) * 0.4, srand() * 6, (srand() - 0.5) * 0.4));
    const k = 0.7 + srand() * 0.9; s.set(k, k * (0.8 + srand() * 0.6), k); p.set(x, GROUND_Y, z);
    m.compose(p, q, s); tufts.setMatrixAt(n, m); base.push(x, z, q.x, q.y, q.z, q.w, s.x, s.y);
    c.setHSL(0.2 + srand() * 0.06, 0.45, 0.28 + srand() * 0.12); tufts.setColorAt(n, c); n++;
  }
  tufts.count = n; tufts.receiveShadow = true; scene.add(tufts);
  Object.assign(TUFT, { mesh: tufts, n, base: Float32Array.from(base), bx: new Float32Array(n), bz: new Float32Array(n) });
}

// ---------- fountain on the little plaza ----------
const fountain = {};
if (LOC.centre === 'fountain') {
  const gravelTex = noiseTex('#d6c09a', ['#c4ad85', '#e1cfab'], 128, 2); gravelTex.repeat.set(2, 2);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), tm({ map: gravelTex }));
  plaza.rotation.x = -Math.PI / 2; plaza.position.y = GROUND_Y + 0.012; plaza.receiveShadow = true; scene.add(plaza);
  keepOut.push({ x: 0, z: 0, r: 6 });
  const stone = lam({ color: 0xc9bfae, side: THREE.DoubleSide }), stoneDark = lam({ color: 0xa89e8c });
  mesh(new THREE.CylinderGeometry(1.7, 1.8, 0.45, 32, 1, true), stone, 0, GROUND_Y + 0.22, 0);
  mesh(new THREE.TorusGeometry(1.72, 0.13, 10, 40), stone, 0, GROUND_Y + 0.45, 0).rotation.x = Math.PI / 2;
  const waterGeo = new THREE.CircleGeometry(1.62, 36);
  const water = new THREE.Mesh(waterGeo, tm({ color: 0x5d97b3, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.88 }));
  water.rotation.x = -Math.PI / 2; water.position.y = GROUND_Y + 0.34; scene.add(water);
  mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.9, 14), stoneDark, 0, GROUND_Y + 0.7, 0);
  mesh(new THREE.CylinderGeometry(0.7, 0.45, 0.16, 22), stone, 0, GROUND_Y + 1.15, 0);
  mesh(new THREE.SphereGeometry(0.17, 12, 10), stone, 0, GROUND_Y + 1.35, 0);
  const SN = 110, pos = new Float32Array(SN * 3), seed = new Float32Array(SN);
  for (let i = 0; i < SN; i++) seed[i] = Math.random();
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const spray = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xdff3ff, size: 0.1, transparent: true, opacity: 0.8, depthWrite: false }));
  spray.frustumCulled = false; scene.add(spray);
  Object.assign(fountain, { waterGeo, spray, pos, seed, SN });
  fountain.ready = true;
  obstacles.push({ x: 0, z: 0, r: 1.95, h: 0.6 });
} else if (LOC.centre === 'statue') {
  // a bronze statue on a plinth, with a ring of darker stones around it
  const ring = new THREE.Mesh(new THREE.CircleGeometry(3.4, 40), tm({ map: tileTex('#8e8474', 'rgba(40,32,24,0.3)', 128, 6) }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = GROUND_Y + 0.012; ring.receiveShadow = true; scene.add(ring);
  keepOut.push({ x: 0, z: 0, r: 6 });
  const stone = lam({ color: 0xc9bfae }), bronze = tm({ color: 0x5f7a5a });
  mesh(new THREE.BoxGeometry(2.6, 0.35, 2.6), stone, 0, GROUND_Y + 0.17, 0);
  mesh(new THREE.BoxGeometry(1.7, 1.3, 1.7), stone, 0, GROUND_Y + 1.0, 0);
  mesh(new THREE.BoxGeometry(1.9, 0.18, 1.9), stone, 0, GROUND_Y + 1.72, 0);
  const g = new THREE.Group(); g.position.set(0, GROUND_Y + 1.8, 0); g.rotation.y = 0.6; scene.add(g);
  mesh(new THREE.CapsuleGeometry(0.42, 0.9, 6, 12), bronze, 0, 0.95, 0, g);
  mesh(new THREE.SphereGeometry(0.34, 14, 10), bronze, 0, 1.95, 0, g);
  mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 14), bronze, 0, 2.22, 0, g);
  const arm = mesh(new THREE.CapsuleGeometry(0.12, 0.8, 4, 8), bronze, 0.45, 1.75, 0.1, g); arm.rotation.z = -2.4;
  mesh(new THREE.SphereGeometry(0.16, 10, 8), lam({ color: 0x8a8a8a }), 0.1, 2.38, 0, g);   // a pigeon on its hat
  obstacles.push({ x: 0, z: 0, r: 1.6, h: 3.5 });
} else if (LOC.centre === 'playground') {
  // sandbox and a swing on rubber tiles
  const tiles = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), tm({ map: tileTex('#4f8f9a', 'rgba(10,40,50,0.25)', 128, 4) }));
  tiles.rotation.x = -Math.PI / 2; tiles.position.y = GROUND_Y + 0.012; tiles.receiveShadow = true; scene.add(tiles);
  if (!LOC.pathStyle) { const edge = mesh(new THREE.TorusGeometry(3.68, 0.1, 6, 64), lam({ color: 0x9a6a3e }), 0, GROUND_Y + 0.05, 0); edge.rotation.x = Math.PI / 2; edge.scale.z = 0.6; }   // a low wooden edge round the tiles
  keepOut.push({ x: 0, z: 0, r: 6 });
  const wood = lam({ color: 0x9a6a3e }), sand = tm({ color: 0xe8d29a }), red = lam({ color: 0xd6402f }), steel = lam({ color: 0x3b6fd6 });
  mesh(new THREE.BoxGeometry(2.4, 0.16, 2.4), sand, 0.9, GROUND_Y + 0.08, 0.6);
  for (const [x, z, w, d] of [[0.9, -0.6, 2.6, 0.2], [0.9, 1.8, 2.6, 0.2], [-0.4, 0.6, 0.2, 2.6], [2.2, 0.6, 0.2, 2.6]]) mesh(new THREE.BoxGeometry(w, 0.3, d), wood, x, GROUND_Y + 0.15, z);
  mesh(new THREE.ConeGeometry(0.3, 0.4, 12), red, 1.3, GROUND_Y + 0.3, 0.9);   // a bucket
  const sw = new THREE.Group(); sw.position.set(-1.2, GROUND_Y, -1); sw.rotation.y = 0.5; scene.add(sw);
  for (const sx of [-1.1, 1.1]) for (const sz of [-0.5, 0.5]) { const leg = mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.35, 8), steel, sx, 1.08, sz * 0.52, sw); leg.rotation.x = -sz * 0.45; }
  mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 8), steel, 0, 2.15, 0, sw).rotation.z = Math.PI / 2;
  for (const x of [-0.42, 0.42]) { mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 4), lam({ color: 0x6a6d76 }), x, 1.4, 0, sw, false); }
  mesh(new THREE.BoxGeometry(0.95, 0.07, 0.36), red, 0, 0.62, 0, sw);
  // a small slide
  const sl = new THREE.Group(); sl.position.set(2.4, GROUND_Y, -1.6); sl.rotation.y = -0.9; scene.add(sl);
  const yel = lam({ color: 0xf2c230 });
  for (const sx of [-0.35, 0.35]) mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8), steel, sx, 0.75, -0.9, sl);
  mesh(new THREE.BoxGeometry(0.8, 0.08, 0.6), wood, 0, 1.5, -0.9, sl);
  const ramp = mesh(new THREE.BoxGeometry(0.6, 0.06, 2.0), yel, 0, 0.82, 0.25, sl); ramp.rotation.x = 0.72;
  for (const sx of [-0.32, 0.32]) { const rl = mesh(new THREE.BoxGeometry(0.05, 0.16, 2.0), yel, sx, 0.9, 0.25, sl); rl.rotation.x = 0.72; }
  for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.7, 0.04, 0.06), steel, 0, 0.3 + k * 0.33, -1.25, sl, false);
  obstacles.push({ x: 2.4 + Math.sin(-0.9) * -0.3, z: -1.6, r: 0.9, h: 1.5 });
  obstacles.push({ x: 0.9, z: 0.6, r: 1.6, h: 0.3 }, { x: -1.2, z: -1, r: 1.0, h: 2.2 });
} else if (LOC.centre === 'pond') {
  // a pond with stones and reeds
  keepOut.push({ x: 0, z: 0, r: 6 });
  const water = new THREE.Mesh(new THREE.CircleGeometry(2.7, 40), LOC.ice ? tm({ color: 0xcfe6f0 }) : LOC.around === 'roof' ? tm({ color: 0x4fb0d0, transparent: true, opacity: 0.9 }) : tm({ color: 0x4f86a0, transparent: true, opacity: 0.9 }));
  water.rotation.x = -Math.PI / 2; water.position.y = GROUND_Y + 0.03; scene.add(water);
  const st = lam({ color: 0x9a948a });
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = 2.8 + srand() * 0.2, s = 0.25 + srand() * 0.2; mesh(new THREE.SphereGeometry(s, 8, 6), st, Math.cos(a) * r, GROUND_Y + s * 0.3, Math.sin(a) * r).scale.set(1.3, 0.6, 1.1); }
  const reed = lam({ color: 0x5a6e2c }), cat = lam({ color: 0x6a4a2a });
  for (let i = 0; i < 16; i++) { const a = 2.2 + srand() * 1.6, r = 2.2 + srand() * 0.5, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.8 + srand() * 0.6; mesh(new THREE.CylinderGeometry(0.02, 0.03, h, 4), reed, x, GROUND_Y + h / 2, z, scene, false); if (i % 3 === 0) mesh(new THREE.CapsuleGeometry(0.05, 0.16, 4, 6), cat, x, GROUND_Y + h, z, scene, false); }
  for (const [x, z] of [[1.2, 0.6], [-0.6, -1.1]]) mesh(new THREE.CircleGeometry(0.35, 12), lam({ color: 0x5c8a3a }), x, GROUND_Y + 0.05, z, scene, false).rotation.x = -Math.PI / 2;   // lily pads
  obstacles.push({ x: 0, z: 0, r: 2.75, h: 0.3 });
} else if (LOC.centre === 'tub') {
  // a round wooden hot tub with steam
  keepOut.push({ x: 0, z: 0, r: 5 });
  const wood = lam({ color: 0x8a5a33 }), band = lam({ color: 0x3a3a3a });
  mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.95, 28, 1, true), wood, 0, GROUND_Y + 0.47, 0);
  mesh(new THREE.TorusGeometry(1.9, 0.08, 6, 32), wood, 0, GROUND_Y + 0.95, 0).rotation.x = Math.PI / 2;
  for (const y of [0.25, 0.7]) mesh(new THREE.TorusGeometry(1.92, 0.03, 4, 32), band, 0, GROUND_Y + y, 0, scene, false).rotation.x = Math.PI / 2;
  const water = mesh(new THREE.CircleGeometry(1.85, 28), tm({ color: 0x5ec4dc, emissive: 0x0a3040 }), 0, GROUND_Y + 0.82, 0, scene, false); water.rotation.x = -Math.PI / 2;
  for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.7, 0.18, 0.5), wood, Math.cos(k * 1.6 + 0.4) * 2.3, GROUND_Y + 0.09, Math.sin(k * 1.6 + 0.4) * 2.3).rotation.y = -(k * 1.6 + 0.4);
  const steamM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false });
  fountain.steam = []; for (let k = 0; k < 5; k++) { const st = mesh(new THREE.SphereGeometry(0.45, 10, 8), steamM.clone(), (Math.random() - 0.5) * 2, GROUND_Y + 1.2, (Math.random() - 0.5) * 2, scene, false); st.userData.noOutline = true; st.userData.p = k * 1.3; fountain.steam.push(st); }
  obstacles.push({ x: 0, z: 0, r: 2.3, h: 1 });
} else if (LOC.centre === 'anchor') {
  // an old ship's anchor on a stone block, with a coil of rope
  keepOut.push({ x: 0, z: 0, r: 5 });
  const stone = lam({ color: 0x7c766a }), iron = lam({ color: 0x2f3236 }), rope = lam({ color: 0xc9a86a });
  mesh(new THREE.BoxGeometry(2.4, 0.6, 1.6), stone, 0, GROUND_Y + 0.3, 0);
  const g = new THREE.Group(); g.position.set(0, GROUND_Y + 0.6, 0); g.rotation.y = 0.4; scene.add(g);
  mesh(new THREE.CylinderGeometry(0.13, 0.13, 2.6, 10), iron, 0, 1.3, 0, g); mesh(new THREE.TorusGeometry(0.3, 0.07, 8, 16), iron, 0, 2.75, 0, g);
  mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.4, 8), iron, 0, 2.2, 0, g).rotation.z = Math.PI / 2;
  const arc = mesh(new THREE.TorusGeometry(0.9, 0.11, 8, 20, Math.PI), iron, 0, 0.55, 0, g); arc.rotation.z = Math.PI;
  for (const sx of [-1, 1]) mesh(new THREE.ConeGeometry(0.2, 0.45, 4), iron, sx * 0.9, 0.75, 0, g).rotation.z = sx * 0.5;
  for (let k = 0; k < 4; k++) mesh(new THREE.TorusGeometry(0.55 - k * 0.04, 0.07, 6, 18), rope, 1.9, GROUND_Y + 0.07 + k * 0.12, 1.4, scene, false).rotation.x = Math.PI / 2;
  obstacles.push({ x: 0, z: 0, r: 1.5, h: 3.2 }, { x: 1.9, z: 1.4, r: 0.7, h: 0.5 });
} else if (LOC.centre === 'green') {
  // a putting green with a flag
  keepOut.push({ x: 0, z: 0, r: 5.5 });
  const fringe = new THREE.Mesh(new THREE.CircleGeometry(3.6, 48), tm({ color: 0x8fbf55 })); fringe.rotation.x = -Math.PI / 2; fringe.position.y = GROUND_Y + 0.012; fringe.scale.set(1.15, 1, 1); fringe.receiveShadow = true; scene.add(fringe);
  const green = new THREE.Mesh(new THREE.CircleGeometry(3.1, 48), tm({ color: 0xa5d466 })); green.rotation.x = -Math.PI / 2; green.position.y = GROUND_Y + 0.02; green.scale.set(1.15, 1, 1); green.receiveShadow = true; scene.add(green);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), tm({ color: 0x2a2a22 })); hole.rotation.x = -Math.PI / 2; hole.position.set(0.8, GROUND_Y + 0.03, -0.5); scene.add(hole);
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 8), toon(0xf4efe4), 0.8, GROUND_Y + 1.15, -0.5);
  const flag = new THREE.Group(); flag.position.set(0.8, GROUND_Y + 2.0, -0.5); scene.add(flag); fountain.flag = flag;
  const fl = mesh(new THREE.BoxGeometry(0.02, 0.42, 0.7), toon(0xd6402f), 0, 0, 0.36, flag); fl.userData.flag = true;
  obstacles.push({ x: 0.8, z: -0.5, r: 0.3, h: 2.3 });
}
for (const [x, z, rx, rz, rot] of LOC.bunkers || []) {   // sand bunkers: leaves are easy to spot on the sand
  const lip = new THREE.Mesh(new THREE.CircleGeometry(1, 36), tm({ color: 0x8fb257 })); lip.rotation.x = -Math.PI / 2; lip.rotation.z = rot; lip.scale.set(rx + 0.25, rz + 0.25, 1); lip.position.set(x, GROUND_Y + 0.01, z); scene.add(lip);
  const sand = new THREE.Mesh(new THREE.CircleGeometry(1, 36), tm({ color: 0xe8d6a2 })); sand.rotation.x = -Math.PI / 2; sand.rotation.z = rot; sand.scale.set(rx, rz, 1); sand.position.set(x, GROUND_Y + 0.02, z); sand.receiveShadow = true; scene.add(sand);
  keepOut.push({ x, z, r: Math.max(rx, rz) + 1.5 });
}
for (const [x, z, r] of LOC.ponds || []) {   // the water hazard
  const bank = new THREE.Mesh(new THREE.CircleGeometry(r + 0.35, 36), tm({ color: 0x8a9a5a })); bank.rotation.x = -Math.PI / 2; bank.scale.set(1.3, 1, 1); bank.position.set(x, GROUND_Y + 0.012, z); scene.add(bank);
  const water = new THREE.Mesh(new THREE.CircleGeometry(r, 36), tm({ color: 0x4f8fb0, transparent: true, opacity: 0.92 })); water.rotation.x = -Math.PI / 2; water.scale.set(1.3, 1, 1); water.position.set(x, GROUND_Y + 0.03, z); scene.add(water);
  const reed = lam({ color: 0x5a6e2c });
  for (let i = 0; i < 10; i++) { const a = -0.6 + srand() * 1.4, rr = r * 0.95, h = 0.6 + srand() * 0.5; mesh(new THREE.CylinderGeometry(0.02, 0.03, h, 4), reed, x + Math.cos(a) * rr * 1.3, GROUND_Y + h / 2, z + Math.sin(a) * rr, scene, false); }
  obstacles.push({ x: x - r * 0.5, z, r: r * 0.95, h: 0.2 }, { x: x + r * 0.5, z, r: r * 0.95, h: 0.2 });
  keepOut.push({ x, z, r: r * 1.3 + 1.5 });
}
function updateFountain(t) {
  const { pos, seed, SN, spray, waterGeo } = fountain;
  for (let i = 0; i < SN; i++) {
    const life = (t * 0.8 + seed[i]) % 1, a = seed[i] * 40, r = life * (0.6 + seed[i] * 0.7);
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 2] = Math.sin(a) * r;
    pos[i * 3 + 1] = Math.max(GROUND_Y + 0.36, GROUND_Y + 1.45 + life * 1.2 - life * life * 2.1);
  }
  spray.geometry.attributes.position.needsUpdate = true;
  const p = waterGeo.attributes.position;
  for (let i = 1; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(Math.hypot(x, y) * 6 - t * 4) * 0.02); }
  p.needsUpdate = true;
}

// ---------- flower beds ----------
{
  const soil = tm({ color: 0x4a3324 });
  const flowerGeo = new THREE.SphereGeometry(0.09, 8, 6);
  const stemGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.3, 4); stemGeo.translate(0, 0.15, 0);
  const cols = [0xd8342a, 0xf0c33c, 0x9b4fc4, 0xf4efe4, 0xe86a9a].map(c => new THREE.Color(c));
  const beds = LOC.beds;
  const PER = 55;
  const flowers = new THREE.InstancedMesh(flowerGeo, lam({ color: 0xffffff }), Math.max(1, beds.length * PER));
  const stems = new THREE.InstancedMesh(stemGeo, lam({ color: 0x3f6a2c }), Math.max(1, beds.length * PER));
  const m = new THREE.Matrix4(), sv = new THREE.Vector3(); let n = 0;
  for (const [bx, bz] of beds) {
    mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.2, 28), soil, bx, GROUND_Y + 0.08, bz).castShadow = false;
    mesh(new THREE.TorusGeometry(1.42, 0.08, 8, 32), lam({ color: 0xb9ae9c }), bx, GROUND_Y + 0.18, bz).rotation.x = Math.PI / 2;
    for (let i = 0; i < PER; i++) {
      const a = srand() * Math.PI * 2, r = Math.sqrt(srand()) * 1.2, h = 0.18 + srand() * 0.15;
      const x = bx + Math.cos(a) * r, z = bz + Math.sin(a) * r;
      m.makeTranslation(x, GROUND_Y + 0.18, z); m.scale(sv.set(1, h / 0.3, 1)); stems.setMatrixAt(n, m);
      m.makeTranslation(x, GROUND_Y + 0.2 + h, z); flowers.setMatrixAt(n, m);
      flowers.setColorAt(n, cols[(srand() * cols.length) | 0]); n++;
    }
    obstacles.push({ x: bx, z: bz, r: 1.5, h: 0.4 });
    keepOut.push({ x: bx, z: bz, r: 3.4 });
  }
  flowers.castShadow = true; scene.add(flowers, stems);
}

// ---------- inner layout per location: market stalls, garden hedges, logs, rocks and ruins ----------
// pieces that would land on a path, the tarps, the centre piece or the edge are left out, so there are always openings
// ---------- water inside the play area: the ditch at the farm, the creek in the forest ----------
const WATER = (() => {
  if (!LOC.water) return null;
  const W = LOC.water.w, curve = new THREE.CatmullRomCurve3(LOC.water.pts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const all = curve.getSpacedPoints(180);
  const CELL = 0.25, X0 = -PA - 4, Z0 = -PB - 4, NX = Math.ceil((PA * 2 + 8) / CELL), NZ = Math.ceil((PB * 2 + 8) / CELL), grid = new Uint8Array(NX * NZ);
  const dist = (x, z) => { let d = 1e9; for (const p of all) { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) d = q; } return Math.sqrt(d); };
  for (let gz = 0; gz < NZ; gz++) for (let gx = 0; gx < NX; gx++) if (dist(X0 + (gx + 0.5) * CELL, Z0 + (gz + 0.5) * CELL) < W / 2) grid[gz * NX + gx] = 1;
  const inWater = (x, z) => { const gx = Math.floor((x - X0) / CELL), gz = Math.floor((z - Z0) / CELL); return gx >= 0 && gz >= 0 && gx < NX && gz < NZ && grid[gz * NX + gx] === 1; };
  // a ribbon of water with muddy banks, cut off where the lawn ends
  const runs = []; let run = [];
  for (const p of all) { if (insidePark(p.x, p.z, 0.15)) run.push(p); else if (run.length) { runs.push(run); run = []; } }
  if (run.length) runs.push(run);
  const ribbon = (pts, half, y, mat) => {
    const pos = [], idx = [];
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
      pos.push(p.x + nx * half, y, p.z + nz * half, p.x - nx * half, y, p.z - nz * half); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.userData.noOutline = true; scene.add(m); return m;
  };
  const bankM = tm({ color: 0x7a6a42, side: THREE.DoubleSide }), waterM = tm({ color: 0x4a8cae, transparent: true, opacity: 0.93, side: THREE.DoubleSide }), glintM = new THREE.MeshBasicMaterial({ color: 0xcfe8f4, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  for (const r of runs) { ribbon(r, W / 2 + 0.38, GROUND_Y + 0.014, bankM); ribbon(r, W / 2, GROUND_Y + 0.024, waterM); }
  // little streaks that drift downstream
  const glints = [];
  for (let k = 0; k < 18; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.6), glintM); m.rotation.x = -Math.PI / 2; m.userData.noOutline = true; scene.add(m); glints.push({ m, u: Math.random(), off: (Math.random() - 0.5) * W * 0.6 }); }
  const reed = lam({ color: 0x5a6e2c }), cat = lam({ color: 0x6a4a2a });
  for (let k = 0; k < all.length; k += 9) { const p = all[k]; if (!insidePark(p.x, p.z, 0.5) || srand() < 0.35) continue; const s = srand() < 0.5 ? -1 : 1, a = all[Math.min(all.length - 1, k + 1)], tx = a.x - p.x, tz = a.z - p.z, l = Math.hypot(tx, tz) || 1;
    for (let j = 0; j < 4; j++) { const x = p.x - tz / l * s * (W / 2 + 0.15) + (srand() - 0.5) * 0.5, z = p.z + tx / l * s * (W / 2 + 0.15) + (srand() - 0.5) * 0.5, h = 0.6 + srand() * 0.5; mesh(new THREE.CylinderGeometry(0.02, 0.03, h, 4), reed, x, GROUND_Y + h / 2, z, scene, false); if (j === 0) mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.18, 6), cat, x, GROUND_Y + h - 0.05, z, scene, false); } }
  for (let k = 0; k < all.length; k += 6) keepOut.push({ x: all[k].x, z: all[k].z, r: W / 2 + 1.6 });
  // a footbridge where the path crosses
  if (LOC.bridge) {
    let bi = 0, bd = 1e9; all.forEach((p, i) => { const d = Math.hypot(p.x - LOC.bridge[0], p.z - LOC.bridge[1]); if (d < bd) { bd = d; bi = i; } });
    const a = all[Math.max(0, bi - 2)], b = all[Math.min(all.length - 1, bi + 2)], g = new THREE.Group(); g.position.set(all[bi].x, GROUND_Y, all[bi].z); g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); scene.add(g);
    const plank = lam({ color: 0x9a7048 }), rail = lam({ color: 0x6e4c2e });
    for (let k = -3; k <= 3; k++) { const p = mesh(new THREE.BoxGeometry(W + 1.6, 0.1, 0.26), plank, 0, 0.18, k * 0.28, g); p.rotation.z = 0.02 * k; }
    for (const s of [-1, 1]) { mesh(new THREE.BoxGeometry(W + 1.6, 0.08, 0.08), rail, 0, 0.8, s * 0.95, g); for (const x of [-(W / 2 + 0.6), 0, W / 2 + 0.6]) mesh(new THREE.BoxGeometry(0.1, 0.75, 0.1), rail, x, 0.45, s * 0.95, g); }
  }
  return { w: W, all, inWater, dist, glints, curve };
})();
function updateWater(dt) {
  if (!WATER) return;
  for (const gl of WATER.glints) {
    gl.u = (gl.u + dt * 0.035) % 1; const p = WATER.curve.getPointAt(gl.u), t = WATER.curve.getTangentAt(gl.u);
    gl.m.position.set(p.x - t.z * gl.off, GROUND_Y + 0.03, p.z + t.x * gl.off); gl.m.rotation.z = -Math.atan2(t.x, t.z); gl.m.visible = insidePark(p.x, p.z, 0.4);
  }
}
// mushrooms in the forest
for (const [x, z] of LOC.mush || []) {
  if (!insidePark(x, z, 1.5)) continue;
  const stem = lam({ color: 0xf2ead8 }), cap = lam({ color: 0xc8321e }), dot = lam({ color: 0xfaf6ee });
  for (let k = 0; k < 3; k++) { const s = 0.6 + srand() * 0.6, mx = x + (srand() - 0.5) * 0.9, mz = z + (srand() - 0.5) * 0.9;
    mesh(new THREE.CylinderGeometry(0.05 * s, 0.07 * s, 0.3 * s, 8), stem, mx, GROUND_Y + 0.15 * s, mz);
    const c = mesh(new THREE.SphereGeometry(0.17 * s, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), cap, mx, GROUND_Y + 0.28 * s, mz); c.scale.set(1, 0.8, 1);
    for (let d = 0; d < 3; d++) { const a = d * 2.1 + srand(); mesh(new THREE.SphereGeometry(0.025 * s, 6, 5), dot, mx + Math.cos(a) * 0.09 * s, GROUND_Y + 0.38 * s, mz + Math.sin(a) * 0.09 * s, scene, false); } }
}
// flamingos in the zoo pond
if (LOC.flamingos) {
  const pink = lam({ color: 0xf08aa0 }), beak = lam({ color: 0x2a2a2a }), legM = lam({ color: 0xe07890 });
  for (const [x, z, ry] of [[-1.2, 0.6, 0.4], [0.9, -0.8, 2.2], [0.4, 1.3, -1.2], [-0.5, -1.4, 3.6]]) {
    const g = new THREE.Group(); g.position.set(x, GROUND_Y, z); g.rotation.y = ry; scene.add(g);
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 5), legM, 0, 0.4, 0, g, false);
    mesh(new THREE.SphereGeometry(0.2, 12, 10), pink, 0, 0.9, -0.05, g).scale.set(0.8, 0.75, 1.3);
    const n1 = mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.45, 6), pink, 0, 1.15, 0.15, g); n1.rotation.x = 0.5;
    const n2 = mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.35, 6), pink, 0, 1.42, 0.2, g); n2.rotation.x = -0.4;
    mesh(new THREE.SphereGeometry(0.07, 10, 8), pink, 0, 1.6, 0.17, g); const bk = mesh(new THREE.ConeGeometry(0.03, 0.12, 6), beak, 0, 1.56, 0.26, g); bk.rotation.x = 2.2;
  }
}
const layoutOK = (x, z, pad = 0) => !(WATER && WATER.dist(x, z) < WATER.w / 2 + 0.9 + pad) && insidePark(x, z, 1.4 + pad) && distToPath(x, z) > 2.0 + pad && Math.hypot(x - PILE.x, z - PILE.z) > PILE.r + 1.1 + pad
  && Math.hypot(x - PILE_ALT.x, z - PILE_ALT.z) > PILE.r + 1.1 + pad && Math.hypot(x, z) > 4.2 + pad && Math.hypot(x - LOC.start[0], z - LOC.start[1]) > 1.5;
const addWall = (x, z, r, h) => { obstacles.push({ x, z, r, h, wall: true }); keepOut.push({ x, z, r: r + 2 }); };
{
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), c = new THREE.Color();
  // hedges between the gardens
  const balls = [];
  for (const [x0, z0, x1, z1] of LOC.hedges || []) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.7));
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (layoutOK(x, z)) { balls.push([x, z]); addWall(x, z, 0.62, 1.0); } }
  }
  if (balls.length) {
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.66, 14, 10), lam({ color: 0xffffff }), balls.length);
    balls.forEach(([x, z], i) => { const s = 0.9 + srand() * 0.3; m.compose(pv.set(x, GROUND_Y + 0.45 * s, z), q.identity(), sv.set(s, s, s)); im.setMatrixAt(i, m); c.setHSL(0.27 + srand() * 0.04, 0.45, 0.22 + srand() * 0.06); im.setColorAt(i, c); });
    im.castShadow = im.receiveShadow = true; scene.add(im);
  }
  // market stalls with striped awnings
  const stripes = ['#c8321e', '#1f5d8a', '#2f7a3c', '#e0a030'].map(col => {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8; const g = cv.getContext('2d');
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4efe4' : col; g.fillRect(i * 8, 0, 8, 8); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return lam({ map: t });
  });
  const wood = lam({ color: 0x9a6a3e }), pole = lam({ color: 0x5b5f60 }), goods = [0xe0702e, 0xd6402f, 0xf2c230, 0x7aa83a, 0x9b4fc4].map(col => lam({ color: col }));
  for (const [x, z] of LOC.stalls || []) {
    if (!layoutOK(x - 1.1, z) || !layoutOK(x + 1.1, z) || !layoutOK(x, z)) continue;
    const g = new THREE.Group(); g.position.set(x, GROUND_Y, z); scene.add(g);
    mesh(new THREE.BoxGeometry(2.4, 0.9, 0.9), wood, 0, 0.45, 0, g);
    for (let k = 0; k < 6; k++) mesh(new THREE.SphereGeometry(0.16, 8, 6), pick(goods), -0.95 + k * 0.38, 1.0, (srand() - 0.5) * 0.4, g);
    for (const px of [-1.1, 1.1]) for (const pz of [-0.4, 0.4]) mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), pole, px, 1.1, pz, g);
    const aw = mesh(new THREE.BoxGeometry(2.7, 0.06, 1.5), pick(stripes), 0, 2.25, 0, g); aw.rotation.x = 0.12;
    for (const ox of [-0.85, 0, 0.85]) addWall(x + ox, z, 0.55, 1.0);
  }
  // fallen trunks
  const bark = lam({ color: 0x6a4a34 }), cut = lam({ color: 0xd9b27a });
  for (const [x, z, a, L] of LOC.logs || []) {
    const dx = Math.cos(a), dz = Math.sin(a);
    if (!layoutOK(x + dx * L / 2, z + dz * L / 2) || !layoutOK(x - dx * L / 2, z - dz * L / 2) || !layoutOK(x, z)) continue;
    const log = mesh(new THREE.CylinderGeometry(0.36, 0.42, L, 12), [bark, cut, cut], x, GROUND_Y + 0.36, z); log.rotation.set(0, -a, Math.PI / 2);
    const n = Math.round(L / 0.6); for (let i = 0; i <= n; i++) { const t = i / n - 0.5; addWall(x + dx * L * t, z + dz * L * t, 0.45, 0.75); }
  }
  // boulders
  const stone = lam({ color: 0x9a948a });
  for (const [x, z] of LOC.rocks || []) {
    if (!layoutOK(x, z, 0.5)) continue;
    for (let k = 0; k < 4; k++) {
      const a = k * 1.7, r = k ? 0.9 : 0, s = 0.45 + srand() * 0.4, rx = x + Math.cos(a) * r, rz = z + Math.sin(a) * r;
      mesh(new THREE.DodecahedronGeometry(s, 0), stone, rx, GROUND_Y + s * 0.5, rz).rotation.set(srand() * 3, srand() * 3, 0); addWall(rx, rz, s + 0.1, s * 1.2);
    }
  }
  // the old ruin: low stone walls with mossy tops
  const sw = lam({ color: 0xa89e8c }), moss = lam({ color: 0x7c8a4a });
  for (const [x0, z0, x1, z1] of LOC.ruins || []) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.9)), ang = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (!layoutOK(x, z)) continue;
      const h = 0.7 + srand() * 0.4, b = mesh(new THREE.BoxGeometry(0.6, h, 1.0), sw, x, GROUND_Y + h / 2, z); b.rotation.y = ang;
      const t = mesh(new THREE.BoxGeometry(0.66, 0.08, 1.02), moss, x, GROUND_Y + h + 0.04, z); t.rotation.y = ang;
      addWall(x, z, 0.55, h);
    }
  }
}

{
  // gravestones: walls nobody walks through
  const gstone = [0x9a968e, 0x88847c, 0xaaa69c, 0x7e7a72].map(c => lam({ color: c })), mossM = lam({ color: 0x5c6e3e });
  for (const [x, z] of LOC.graves || []) {
    if (!layoutOK(x, z, 0.1)) continue;
    const g = new THREE.Group(); g.position.set(x, GROUND_Y, z); g.rotation.y = (srand() - 0.5) * 0.3; g.rotation.z = (srand() - 0.5) * 0.12; scene.add(g);
    const kind = srand(), m = pick(gstone);
    if (kind < 0.55) { mesh(new THREE.BoxGeometry(0.9, 1.0, 0.2), m, 0, 0.5, 0, g); mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.2, 14, 1, false, 0, Math.PI), m, 0, 1.0, 0, g).rotation.set(Math.PI / 2, Math.PI / 2, 0); }
    else if (kind < 0.8) { mesh(new THREE.BoxGeometry(0.16, 1.4, 0.16), m, 0, 0.7, 0, g); mesh(new THREE.BoxGeometry(0.7, 0.16, 0.16), m, 0, 1.05, 0, g); }
    else mesh(new THREE.BoxGeometry(0.8, 0.6, 0.3), m, 0, 0.3, 0, g);
    mesh(new THREE.BoxGeometry(0.9, 0.08, 1.6), mossM, 0, 0.04, 0.9, g, false);
    addWall(x, z, 0.55, 1.2);
  }
  // glowing pumpkins
  const pumpM = tm({ color: 0xe8731f, emissive: 0x5a2400 }), stemM = lam({ color: 0x4a6a2a }), glowM = new THREE.MeshBasicMaterial({ color: 0xffc04a });
  let lights = 0;
  for (const [x, z] of LOC.pumpkins || []) {
    if (!insidePark(x, z, 1) || Math.hypot(x - PILE.x, z - PILE.z) < PILE.r + 0.6 || Math.hypot(x - PILE_ALT.x, z - PILE_ALT.z) < PILE.r + 0.6) continue;
    const g = new THREE.Group(); g.position.set(x, GROUND_Y, z); g.rotation.y = srand() * 6; scene.add(g);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; mesh(new THREE.SphereGeometry(0.24, 10, 8), pumpM, Math.cos(a) * 0.14, 0.28, Math.sin(a) * 0.14, g).scale.set(0.8, 1, 0.8); }
    mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.16, 6), stemM, 0, 0.56, 0, g, false);
    for (const sx of [-1, 1]) mesh(new THREE.ConeGeometry(0.06, 0.1, 3), glowM, sx * 0.1, 0.34, 0.33, g, false).rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.22, 0.05, 0.02), glowM, 0, 0.2, 0.36, g, false);
    if (lights++ < 4) { const l = new THREE.PointLight(0xff9a3a, 6, 7, 1.6); l.position.set(0, 0.7, 0); g.add(l); }
    obstacles.push({ x, z, r: 0.4, h: 0.6 });
  }
  // roof garden: long planters with grasses, a stair house, lounge sets, parasols, a barbecue, vents
  const planterM = lam({ color: 0x5b6066 }), soilM = lam({ color: 0x4a3324 }), grassM = [0xc9b46a, 0x8a9a4a, 0xb0784a].map(c => lam({ color: c }));
  for (const [x0, z0, x1, z1] of LOC.planterRows || []) {
    const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const b = mesh(new THREE.BoxGeometry(1.1, 0.7, L), planterM, cx, GROUND_Y + 0.35, cz); b.rotation.y = ang;
    const sl = mesh(new THREE.BoxGeometry(0.95, 0.04, L - 0.15), soilM, cx, GROUND_Y + 0.7, cz, scene, false); sl.rotation.y = ang;
    const n = Math.round(L / 0.45);
    for (let i = 0; i <= n; i++) { const t = i / n - 0.5, x = cx + Math.sin(ang) * L * t, z = cz + Math.cos(ang) * L * t, h = 0.6 + srand() * 0.5; const gr = mesh(new THREE.ConeGeometry(0.22, h, 5), pick(grassM), x + (srand() - 0.5) * 0.4, GROUND_Y + 0.7 + h / 2, z, scene, false); gr.rotation.set((srand() - 0.5) * 0.4, 0, (srand() - 0.5) * 0.4); }
    for (let i = 0; i <= Math.round(L / 0.8); i++) { const t = i / Math.round(L / 0.8) - 0.5; addWall(cx + Math.sin(ang) * L * t, cz + Math.cos(ang) * L * t, 0.6, 0.8); }
  }
  if (LOC.stairs) {
    const [sx, sz] = LOC.stairs, g = new THREE.Group(); g.position.set(sx, GROUND_Y, sz); scene.add(g);
    mesh(new THREE.BoxGeometry(4.2, 2.8, 2.6), lam({ color: 0xc9c0b0 }), 0, 1.4, 0, g); mesh(new THREE.BoxGeometry(4.5, 0.2, 2.9), lam({ color: 0x6a6a70 }), 0, 2.9, 0, g);
    mesh(new THREE.BoxGeometry(1.1, 2.1, 0.1), lam({ color: 0x3b5b7a }), 0, 1.05, 1.33, g, false); mesh(new THREE.BoxGeometry(0.4, 0.15, 0.1), new THREE.MeshBasicMaterial({ color: 0x4ad06a }), 0, 2.35, 1.34, g, false);
    for (const ox of [-1.4, 0, 1.4]) addWall(sx + ox, sz, 1.0, 2.8);
  }
  const fabric = [0xe0702e, 0x3b6fd6, 0xf4efe4, 0x2f7a44].map(c => lam({ color: c })), frame = lam({ color: 0x3a3a3a }), cushion = lam({ color: 0xe8dcc4 });
  for (const [kind, x, z, ry = 0] of LOC.lounge || []) {
    const g = new THREE.Group(); g.position.set(x, GROUND_Y, z); g.rotation.y = ry; scene.add(g);
    if (kind === 'sofa') {
      mesh(new THREE.BoxGeometry(3.2, 0.45, 1.0), frame, 0, 0.22, 0, g); mesh(new THREE.BoxGeometry(3.0, 0.2, 0.9), cushion, 0, 0.55, 0, g);
      mesh(new THREE.BoxGeometry(3.2, 0.6, 0.25), frame, 0, 0.75, 0.45, g); for (const k of [-1, 0, 1]) mesh(new THREE.BoxGeometry(0.5, 0.4, 0.15), pick(fabric), k * 0.95, 0.8, 0.3, g).rotation.x = -0.2;
      mesh(new THREE.BoxGeometry(1.4, 0.35, 0.7), lam({ color: 0x8a5a33 }), 0, 0.17, -1.0, g);
      for (const k of [-1.1, 0, 1.1]) addWall(x + k, z, 0.65, 0.8);
    } else if (kind === 'parasol') {
      mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 16), lam({ color: 0xf4efe4 }), 0, 0.74, 0, g); mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.74, 8), frame, 0, 0.37, 0, g);
      mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6), frame, 0, 1.2, 0, g, false); mesh(new THREE.ConeGeometry(1.5, 0.5, 8, 1, true), pick(fabric), 0, 2.4, 0, g);
      for (const a of [0, 2.1, 4.2]) mesh(new THREE.BoxGeometry(0.4, 0.45, 0.4), frame, Math.cos(a) * 0.9, 0.22, Math.sin(a) * 0.9, g);
      addWall(x, z, 0.75, 0.8);
    } else if (kind === 'bbq') {
      mesh(new THREE.SphereGeometry(0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), frame, 0, 0.75, 0, g).rotation.x = Math.PI;
      mesh(new THREE.SphereGeometry(0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), frame, 0, 0.78, 0, g).rotation.x = -0.6;
      for (const a of [0, 2.1, 4.2]) mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 6), frame, Math.cos(a) * 0.25, 0.37, Math.sin(a) * 0.25, g, false);
      addWall(x, z, 0.5, 1);
    } else if (kind === 'vent') {
      mesh(new THREE.BoxGeometry(1.6, 1.1, 1.3), lam({ color: 0xa8acb0 }), 0, 0.55, 0, g); mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 16), frame, 0, 1.12, 0, g);
      addWall(x, z, 0.9, 1.1);
    }
  }
  // crates on the quay
  const woodM = [0x9a6a3a, 0x7e5a34, 0x3f6e8a, 0xb0472e].map(c => lam({ color: c }));
  for (const [x, z] of LOC.crates || []) {
    if (!layoutOK(x, z)) continue;
    for (const [ox, oz, oy] of [[-0.55, 0, 0], [0.55, 0, 0], [0, 0, 1]]) { const b = mesh(new THREE.BoxGeometry(1.05, 1.0, 1.05), pick(woodM), x + ox, GROUND_Y + 0.5 + oy, z + oz); b.rotation.y = (srand() - 0.5) * 0.2; }
    addWall(x - 0.55, z, 0.7, 2); addWall(x + 0.55, z, 0.7, 2);
  }
  // the goat pen: a wooden rail fence
  const woodF = lam({ color: 0xa07a4a }), postF = lam({ color: 0x7a5a36 });
  for (const [x0, z0, x1, z1] of LOC.fences || []) {
    const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.2));
    for (let i = 0; i <= n; i++) mesh(new THREE.BoxGeometry(0.14, 1.0, 0.14), postF, x0 + (x1 - x0) * i / n, GROUND_Y + 0.5, z0 + (z1 - z0) * i / n);
    for (const y of [0.42, 0.82]) { const r = mesh(new THREE.BoxGeometry(0.07, 0.12, L), woodF, (x0 + x1) / 2, GROUND_Y + y, (z0 + z1) / 2); r.rotation.y = ang; }
    const m2 = Math.max(1, Math.round(L / 0.6)); for (let i = 0; i <= m2; i++) addWall(x0 + (x1 - x0) * i / m2, z0 + (z1 - z0) * i / m2, 0.3, 1.0);
  }
  if (LOC.pen) { const straw = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.4), tm({ color: 0xc8a85a })); straw.rotation.x = -Math.PI / 2; straw.position.set(LOC.pen[0], GROUND_Y + 0.01, LOC.pen[1]); straw.receiveShadow = true; scene.add(straw);
    const hut = new THREE.Group(); hut.position.set(LOC.pen[0] + 1.6, GROUND_Y, LOC.pen[1] - 0.8); scene.add(hut); mesh(new THREE.BoxGeometry(1.6, 1.1, 1.2), lam({ color: 0xb8352a }), 0, 0.55, 0, hut); const rf = mesh(new THREE.BoxGeometry(1.9, 0.12, 1.5), lam({ color: 0x5a4a42 }), 0, 1.2, 0, hut); rf.rotation.z = 0.12; }
  // hay bales
  const hay = lam({ color: 0xe0b84a }), hayEnd = lam({ color: 0xcfa43c });
  for (const [x, z] of LOC.bales || []) {
    if (!layoutOK(x, z)) continue;
    for (const [ox, oy] of [[-0.58, 0], [0.58, 0], [0, 0.92]]) { const b = mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.1, 14), [hay, hayEnd, hayEnd], x + ox, GROUND_Y + 0.5 + oy, z); b.rotation.x = Math.PI / 2; }
    addWall(x - 0.58, z, 0.6, 1.5); addWall(x + 0.58, z, 0.6, 1.5);
  }
  // football goals
  const white = lam({ color: 0xf4f4f0 }), net = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.35 });
  for (const [x, z, dir] of LOC.goals || []) {
    const g = new THREE.Group(); g.position.set(x, GROUND_Y, z); g.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(g);
    for (const sx of [-1.6, 1.6]) mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8), white, sx, 0.8, 0, g);
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.3, 8), white, 0, 1.6, 0, g).rotation.z = Math.PI / 2;
    const n = mesh(new THREE.BoxGeometry(3.2, 1.55, 0.9, 6, 3, 2), net, 0, 0.8, -0.45, g, false); n.userData.noOutline = true;
    obstacles.push({ x: x + (dir > 0 ? 0 : 0), z: z - 1.6, r: 0.35, h: 1.6 }, { x, z: z + 1.6, r: 0.35, h: 1.6 });
  }
}

// ---------- leaf pile spot ----------
let pileSprite, pileRing, pileObjs = [];
{
  const pileStart = scene.children.length;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#2f7fd0'; g.fillRect(0, 0, 256, 256);   // your colour: bright blue, against Hank's red
  g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 2;
  for (let i = 0; i < 256; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const tarp = new THREE.Mesh(new THREE.CircleGeometry(PILE.r, 48), lam({ map: tex }));
  tarp.rotation.x = -Math.PI / 2; tarp.rotation.z = Math.PI / 8; tarp.position.set(PILE.x, GROUND_Y + 0.015, PILE.z); tarp.receiveShadow = true; scene.add(tarp);
  const metal = lam({ color: 0xd9d2c0 });
  for (let a = 0; a < 8; a++) { const ang = a / 8 * Math.PI * 2 + Math.PI / 8; mesh(new THREE.SphereGeometry(0.07, 8, 6), metal, PILE.x + Math.cos(ang) * PILE.r * 0.93, GROUND_Y + 0.04, PILE.z + Math.sin(ang) * PILE.r * 0.93); }
  // sign
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 96; const sg = sc.getContext('2d');
  const stex = new THREE.CanvasTexture(sc); stex.colorSpace = THREE.SRGBColorSpace;
  seasonHooks.push(sn => {
    sg.fillStyle = '#2f5d3a'; sg.fillRect(0, 0, 256, 96); sg.strokeStyle = '#f4ecd8'; sg.lineWidth = 6; sg.strokeRect(6, 6, 244, 84);
    sg.fillStyle = '#f4ecd8'; sg.font = '800 46px "Bricolage Grotesque", system-ui, sans-serif'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.fillText('LEAF PILE', 128, 50);
    stex.needsUpdate = true;
  });
  const sx = PILE.x + 1.2, sz = PILE.z - PILE.r - 1.1;
  const postMat = lam({ color: 0x6a4c35 }), signGreen = lam({ color: 0x2f5d3a }), signFace = lam({ map: stex });
  for (const o of [-0.6, 0.6]) mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8), postMat, sx + o, GROUND_Y + 0.75, sz);
  mesh(new THREE.BoxGeometry(1.6, 0.6, 0.08), [signGreen, signGreen, signGreen, signGreen, signFace, signFace], sx, GROUND_Y + 1.3, sz);
  const pileEnd = scene.children.length;
  // green bin
  const bin = new THREE.Group(); bin.position.set(PILE.x - PILE.r - 2.4, GROUND_Y, PILE.z - 1.2); bin.rotation.y = 0.4; scene.add(bin);
  mesh(new THREE.BoxGeometry(1.0, 1.1, 0.9), lam({ color: 0x2f6b3c }), 0, 0.55, 0, bin);
  for (const sx of [-0.36, 0.36]) mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), lam({ color: 0x222222 }), sx, 0.1, -0.48, bin).rotation.x = Math.PI / 2;
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 1.12, -0.45); bin.add(lidPivot);
  mesh(new THREE.BoxGeometry(1.06, 0.08, 0.96), lam({ color: 0x285a33 }), 0, 0, 0.45, lidPivot);
  { // label
    const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#f4ecd8'; g.font = '800 40px "Bricolage Grotesque", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BIN', 64, 34);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshBasicMaterial({ map: t, transparent: true })); lab.position.set(0, 0.7, 0.452); bin.add(lab);
    const lab2 = lab.clone(); lab2.position.z = -0.452; lab2.rotation.y = Math.PI; bin.add(lab2);
  }
  BIN.obs = { x: bin.position.x, z: bin.position.z, r: 0.7, h: 1.2 }; bin.visible = false;   // retired: shoot or blow your leaves home
  BIN.x = bin.position.x; BIN.z = bin.position.z; BIN.lid = lidPivot; BIN.group = bin;
  // shown while you carry leaves: where to empty the bag
  const mk = new THREE.Group(); mk.position.set(BIN.x, GROUND_Y, BIN.z); mk.visible = false; scene.add(mk); BIN.marker = mk;
  const mkMat = new THREE.MeshBasicMaterial({ color: 0x4aa3e0, transparent: true, opacity: 0.9, depthWrite: false });
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(BIN_R - 0.18, BIN_R, 6, 1, i / 12 * Math.PI * 2, Math.PI * 2 / 12 * 0.6), mkMat); m.rotation.x = -Math.PI / 2; m.position.y = 0.06; m.renderOrder = 3; mk.add(m); }
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 12), mkMat); arrow.rotation.x = Math.PI; arrow.position.y = 2.1; mk.add(arrow); BIN.arrow = arrow;
  // thick yellow dashed ring so the target is easy to spot
  pileRing = new THREE.Group(); pileRing.position.set(PILE.x, GROUND_Y + 0.06, PILE.z); scene.add(pileRing);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd21f }), ringShade = new THREE.MeshBasicMaterial({ color: 0x2b2418, transparent: true, opacity: 0.35, depthWrite: false });
  const DASH = 14, seg = Math.PI * 2 / DASH;
  for (let i = 0; i < DASH; i++) {
    const m = new THREE.Mesh(new THREE.RingGeometry(PILE.r + 0.15, PILE.r + 0.6, 6, 1, i * seg, seg * 0.62), ringMat); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; pileRing.add(m);
  }
  const under = new THREE.Mesh(new THREE.RingGeometry(PILE.r + 0.08, PILE.r + 0.68, 64), ringShade); under.rotation.x = -Math.PI / 2; under.position.y = -0.01; pileRing.add(under);
  // counter
  const lc = document.createElement('canvas'); lc.width = 192; lc.height = 80;
  const ltex = new THREE.CanvasTexture(lc); ltex.colorSpace = THREE.SRGBColorSpace;
  pileSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: ltex, depthTest: false, transparent: true }));
  pileSprite.scale.set(3.2, 1.35, 1); pileSprite.position.set(PILE.x, 3.4, PILE.z); pileSprite.renderOrder = 10; pileSprite.visible = false; scene.add(pileSprite);   // the score is already in the HUD
  pileSprite.userData = { c: lc, tex: ltex, last: -1 };
  keepOut.push({ x: PILE.x, z: PILE.z, r: PILE.r + 3 }, { x: PILE_ALT.x, z: PILE_ALT.z, r: PILE.r + 2.5 });
  pileObjs = scene.children.slice(pileStart, pileEnd).concat([pileRing]);
}
function drawPileLabel(n) {
  const u = pileSprite.userData; if (u.last === n) return; u.last = n;
  const g = u.c.getContext('2d'); g.clearRect(0, 0, 192, 80);
  g.fillStyle = 'rgba(43,36,24,0.82)'; g.beginPath(); g.roundRect(16, 10, 160, 60, 30); g.fill();
  g.fillStyle = '#fff6e6'; g.font = '800 40px "Bricolage Grotesque", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(n), 96, 42); u.tex.needsUpdate = true;
}

// ---------- the neighbour's red tarp (rival levels) ----------
const RIVAL = { x: PILE_ALT.x, z: PILE_ALT.z, r: PILE.r };
const rivalGroup = new THREE.Group(); rivalGroup.visible = false; scene.add(rivalGroup);
let rivalSprite;
{
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#a8432f'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2;
  for (let i = 0; i < 256; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const tarp = mesh(new THREE.CircleGeometry(RIVAL.r, 48), lam({ map: tex }), RIVAL.x, GROUND_Y + 0.015, RIVAL.z, rivalGroup, false); tarp.rotation.x = -Math.PI / 2; tarp.receiveShadow = true;
  const rm = new THREE.MeshBasicMaterial({ color: 0xe0483a }), seg = Math.PI * 2 / 14;
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(RIVAL.r + 0.15, RIVAL.r + 0.5, 6, 1, i * seg, seg * 0.62), rm); m.rotation.x = -Math.PI / 2; m.position.set(RIVAL.x, GROUND_Y + 0.06, RIVAL.z); m.renderOrder = 3; rivalGroup.add(m); }
  const lc = document.createElement('canvas'); lc.width = 256; lc.height = 80; const ltex = new THREE.CanvasTexture(lc); ltex.colorSpace = THREE.SRGBColorSpace;
  rivalSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: ltex, depthTest: false, transparent: true }));
  rivalSprite.scale.set(3.4, 1.05, 1); rivalSprite.position.set(RIVAL.x, 3.4, RIVAL.z); rivalSprite.renderOrder = 10; rivalGroup.add(rivalSprite);
  rivalSprite.userData = { c: lc, tex: ltex, last: -1 };
}
function drawRivalLabel(n) {
  const u = rivalSprite.userData; if (u.last === 'Hank') return; u.last = 'Hank';   // just a name tag: his score is in the HUD
  const g = u.c.getContext('2d'); g.clearRect(0, 0, 256, 80);
  g.fillStyle = 'rgba(168,52,36,0.9)'; g.beginPath(); g.roundRect(12, 10, 232, 60, 30); g.fill();
  g.fillStyle = '#fff6e6'; g.font = '800 38px "Bricolage Grotesque", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('Hank', 128, 42); u.tex.needsUpdate = true;
}

// ---------- benches and lamps along the paths ----------
{
  const poleMat = lam({ color: 0x2f3330 }), glowMat = new THREE.MeshBasicMaterial({ color: 0xffe2a8 }), slat = lam({ color: 0x8b5a33 });
  const along = (curve, t, off) => {
    const p = curve.getPointAt(t), tan = curve.getTangentAt(t), nl = Math.hypot(tan.x, tan.z);
    const nx = -tan.z / nl, nz = tan.x / nl; return { x: p.x + nx * off, z: p.z + nz * off, nx, nz };
  };
  const addLamp = (x, z) => {
    mesh(new THREE.CylinderGeometry(0.06, 0.1, 3.2, 8), poleMat, x, GROUND_Y + 1.6, z);
    mesh(new THREE.SphereGeometry(0.24, 12, 10), glowMat, x, GROUND_Y + 3.4, z, scene, false);
    mesh(new THREE.CylinderGeometry(0.05, 0.28, 0.16, 12), poleMat, x, GROUND_Y + 3.65, z);
    obstacles.push({ x, z, r: 0.2, h: 3.2 });
  };
  const addBench = (x, z, rotY) => {
    const g = new THREE.Group(); g.position.set(x, GROUND_Y, z); g.rotation.y = rotY; scene.add(g);
    for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(1.8, 0.06, 0.16), slat, 0, 0.46, -0.18 + i * 0.18, g);
    for (let i = 0; i < 2; i++) mesh(new THREE.BoxGeometry(1.8, 0.14, 0.05), slat, 0, 0.68 + i * 0.2, -0.32, g).rotation.x = -0.15;
    for (const sx of [-0.75, 0.75]) { mesh(new THREE.BoxGeometry(0.07, 0.46, 0.5), poleMat, sx, 0.23, 0, g); mesh(new THREE.BoxGeometry(0.07, 0.5, 0.07), poleMat, sx, 0.7, -0.3, g); }
    obstacles.push({ x, z, r: 0.7, h: 0.5 });
  };
  const addPicnic = (x, z, rotY) => {   // a picnic table with its benches
    const g = new THREE.Group(); g.position.set(x, GROUND_Y, z); g.rotation.y = rotY; scene.add(g); const w = lam({ color: 0x9a6a3e });
    mesh(new THREE.BoxGeometry(1.8, 0.08, 0.8), w, 0, 0.75, 0, g); for (const sz of [-0.65, 0.65]) mesh(new THREE.BoxGeometry(1.8, 0.06, 0.3), w, 0, 0.45, sz, g);
    for (const sx of [-0.7, 0.7]) for (const k of [-1, 1]) { const l = mesh(new THREE.BoxGeometry(0.07, 0.95, 0.07), w, sx, 0.42, k * 0.35, g); l.rotation.x = k * 0.55; }
    obstacles.push({ x, z, r: 0.95, h: 0.8 });
  };
  const addBales = (x, z, rotY) => {   // two straw bales to sit on
    const g = new THREE.Group(); g.position.set(x, GROUND_Y, z); g.rotation.y = rotY; scene.add(g); const st = lam({ color: 0xe0c060 }), tw = lam({ color: 0xb8902a });
    for (const sx of [-0.55, 0.55]) { mesh(new THREE.BoxGeometry(1.0, 0.5, 0.55), st, sx, 0.25, 0, g); for (const k of [-0.25, 0.25]) mesh(new THREE.BoxGeometry(0.03, 0.52, 0.57), tw, sx + k, 0.25, 0, g, false); }
    obstacles.push({ x, z, r: 0.8, h: 0.5 });
  };
  for (const [ci, t, off] of [[0, 0.24, 1.7], [0, 0.78, -1.7], [1, 0.3, -1.7], [1, 0.72, 1.7]]) {
    if (!pathCurves[ci]) continue; const a = along(pathCurves[ci], t, off); if (insidePark(a.x, a.z, 1.2) && distToPath(a.x, a.z) > 1.4 && Math.hypot(a.x - PILE_ALT.x, a.z - PILE_ALT.z) > PILE.r + 1 && LOC.lawn !== 'fairway' && !LOC.noLamps && !(LOC.around === 'forest' && !LOC.night)) addLamp(a.x, a.z);
  }
  for (const [ci, t, off] of [[0, 0.36, 1.9], [1, 0.62, -1.9]]) {
    if (!pathCurves[ci] || LOC.pathStyle === 'paint' || LOC.furn === 'none') continue;
    let a = null; for (const dt of [0, 0.05, -0.05, 0.1, -0.1, 0.15, -0.15]) { const c = along(pathCurves[ci], Math.min(0.95, Math.max(0.05, t + dt)), off); if (distToPath(c.x, c.z) > 1.95 && !obstacles.some(o => Math.hypot(c.x - o.x, c.z - o.z) < o.r + 1.1)) { a = c; break; } }
    if (!a) continue;
    if (insidePark(a.x, a.z, 1.2) && Math.hypot(a.x - PILE_ALT.x, a.z - PILE_ALT.z) > PILE.r + 1.2) (LOC.furn === 'picnic' ? addPicnic : LOC.furn === 'bales' ? addBales : addBench)(a.x, a.z, Math.atan2(-a.nx * Math.sign(off), -a.nz * Math.sign(off)));
  }
}

// ---------- trees and bushes ----------
const trees = [];
{
  const trunkMat = lam({ color: 0x6a4a34 });
  const leafCols = [0xe0702e, 0xc74a2c, 0xeab040, 0xd18a32, 0xa3ab42];
  let tries = 0;
  while (trees.length < LOC.trees && tries < 8000) {
    tries++;
    const x = (srand() * 2 - 1) * PA, z = (srand() * 2 - 1) * PB;
    if (!insidePark(x, z, 2.6) || distToPath(x, z) < 3.2) continue;
    if (keepOut.some(k => Math.hypot(x - k.x, z - k.z) < k.r)) continue;
    if (trees.some(t => Math.hypot(x - t.x, z - t.z) < 6.5)) continue;
    const h = 2.8 + srand() * 1.2;
    const g = new THREE.Group(); g.position.set(x, GROUND_Y, z);
    mesh(new THREE.CylinderGeometry(0.26, 0.4, h, 10), trunkMat, 0, h / 2, 0, g);
    if ((LOC.lawn === 'court' || LOC.lawn === 'cobbles') && !LOC.planters) { const gr = mesh(new THREE.BoxGeometry(1.8, 0.02, 1.8), lam({ color: 0x3a3836 }), 0, 0.005, 0, g, false); mesh(new THREE.TorusGeometry(0.62, 0.05, 6, 20), lam({ color: 0x2a2a2a }), 0, 0.02, 0, g, false).rotation.x = Math.PI / 2; }
    if (LOC.planters) { const roofP = LOC.around === 'roof'; mesh(roofP ? new THREE.BoxGeometry(2.0, 0.75, 2.0) : new THREE.CylinderGeometry(1.0, 0.9, 0.75, 16), lam({ color: roofP ? 0x5b6066 : 0x8a6a4a }), 0, 0.37, 0, g); mesh(roofP ? new THREE.BoxGeometry(1.8, 0.05, 1.8) : new THREE.CylinderGeometry(0.92, 0.92, 0.05, 16), lam({ color: 0x4a3324 }), 0, 0.76, 0, g); obstacles.push({ x, z, r: 1.0, h: 0.75 }); }
    const mat = tm({ color: pick(leafCols), roughness: 0.95, transparent: true, opacity: 1 });
    const crownA = new THREE.Group(); g.add(crownA);
    const blobs = 4 + ((srand() * 3) | 0);
    for (let i = 0; i < blobs; i++) {
      const r = 1.1 + srand() * 0.9;
      mesh(new THREE.SphereGeometry(r, 16, 12), mat, (srand() - 0.5) * 2.2, h + 0.5 + srand() * 1.4, (srand() - 0.5) * 2.2, crownA);
    }
    scene.add(g);
    trees.push({ x, z, h, mats: [mat], fade: 1 });
    obstacles.push({ x, z, r: 0.45, h });
  }
  const bushMats = [0x4a6e30, 0x5c7a34, 0x8a5a2a].map(c => tm({ color: c }));
  let made = 0; tries = 0;
  while (made < (LOC.trees && !['court', 'deck', 'cobbles'].includes(LOC.lawn) ? 3 : 0) && tries < 4000) {
    tries++;
    const x = (srand() * 2 - 1) * PA, z = (srand() * 2 - 1) * PB;
    if (!insidePark(x, z, 1.6) || insidePark(x, z, 3.2) || distToPath(x, z) < 2) continue;
    if (keepOut.some(k => Math.hypot(x - k.x, z - k.z) < k.r - 1)) continue;
    const r = 0.55 + srand() * 0.35;
    mesh(new THREE.SphereGeometry(r, 14, 10), pick(bushMats), x, GROUND_Y + r * 0.7, z).scale.set(1.25, 0.9, 1.1);
    obstacles.push({ x, z, r: r * 1.35, h: r * 1.3 });
    made++;
  }
}

