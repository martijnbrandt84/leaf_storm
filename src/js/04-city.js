// ---------- the city around the park: a big American downtown ----------
const cars = [];
if (LOC.around === 'city') {
  const OUT = INNER.hx + ROAD_W + OUTER_W, OUTZ = INNER.hz + ROAD_W + OUTER_W;   // building line
  const ironParts = [];   // fire escapes etc., merged into one instanced mesh at the end
  const iron = (g, sx, sy, sz, x, y, z, rz = 0) => ironParts.push({ g, sx, sy, sz, x, y, z, rz });

  // tiling window textures: one tile = 8 bays x 8 floors
  const STYLES = {
    glass: { bay: 1.6, fh: 3.8, base: '#5d7f99', win: ['#86a8c1', '#6b8fab', '#a1bfd4'], lit: '#ffe3a3', frame: '#3b4f5f', full: true },
    darkglass: { bay: 1.8, fh: 3.8, base: '#1c262e', win: ['#2b3a47', '#34485a', '#25323e'], lit: '#ffd27a', frame: '#b8964a', full: true },
    limestone: { bay: 2.2, fh: 3.4, base: '#d6c9b0', win: ['#2f3b46', '#3a4752'], lit: '#ffd88a', frame: '#eee4cf' },
    brick: { bay: 2.0, fh: 3.1, base: '#8e4a35', win: ['#28323b', '#323d47'], lit: '#ffd88a', frame: '#e8e0d0', brick: true },
    brown: { bay: 2.0, fh: 3.2, base: '#6b4a3a', win: ['#2a3138', '#343c44'], lit: '#ffd88a', frame: '#d9cdb8' },
    tan: { bay: 2.0, fh: 3.2, base: '#c2a27e', win: ['#2f3b46', '#3a4752'], lit: '#ffd88a', frame: '#f2ead8', brick: true },
  };
  const tiles = {};
  for (const k in STYLES) {
    const st = STYLES[k], S = 256, cell = S / 8;
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    g.fillStyle = st.base; g.fillRect(0, 0, S, S);
    if (st.brick) { g.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 0; y < S; y += 3) g.fillRect(0, y, S, 1); }
    for (let fy = 0; fy < 8; fy++) for (let bx = 0; bx < 8; bx++) {
      const col = Math.random() < 0.14 ? st.lit : st.win[(Math.random() * st.win.length) | 0];
      if (st.full) { g.fillStyle = col; g.fillRect(bx * cell + 1, fy * cell + 3, cell - 2, cell - 6); }
      else {
        const ww = cell * 0.5, wh = cell * 0.58, x = bx * cell + (cell - ww) / 2, y = fy * cell + cell * 0.2;
        g.fillStyle = st.frame; g.fillRect(x - 2, y - 2, ww + 4, wh + 4);
        g.fillStyle = col; g.fillRect(x, y, ww, wh);
        g.fillStyle = st.frame; g.fillRect(x, y + wh * 0.48, ww, 2);
      }
    }
    if (st.full) { g.fillStyle = st.frame; for (let fy = 0; fy < 8; fy++) g.fillRect(0, fy * cell, S, 3); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    tiles[k] = t;
  }
  const matCache = new Map();
  function wallMat(style, w, h) {
    const key = style + '|' + w.toFixed(0) + '|' + h.toFixed(0);
    if (matCache.has(key)) return matCache.get(key);
    const st = STYLES[style], t = tiles[style].clone(); t.needsUpdate = true;
    t.repeat.set(w / (st.bay * 8), h / (st.fh * 8));
    const m = st.full ? tm({ map: t, roughness: 0.3, metalness: 0.35 }) : lam({ map: t });
    matCache.set(key, m); return m;
  }
  const roofMat = tm({ color: 0x77736c }), trimMat = lam({ color: 0xe6dccb }), darkTrim = lam({ color: 0x3a3632 });
  function block(g, style, w, h, d, x, y0, z) {
    const fw = wallMat(style, w, h), sd = wallMat(style, d, h);
    return mesh(new THREE.BoxGeometry(w, h, d), [sd, sd, roofMat, roofMat, fw, fw], x, y0 + h / 2, z, g);
  }
  const SHOPS = ['DELI', 'PIZZA', 'DINER', 'COFFEE', 'PHARMACY', 'LAUNDROMAT', 'BAGELS', 'NAILS', 'HARDWARE', 'BOOKS', 'TACOS', 'FLOWERS', 'BANK', 'GYM', 'NOODLES', 'BURGERS', 'LIQUORS', 'SHOES'];
  const awningCols = ['#b8321c', '#1f5d3a', '#1f3f7a', '#e9a23b', '#6b2a4a', '#2b2418'];
  function storefronts(g, w, d, color) {
    const n = Math.max(1, Math.round(w / 7)), sw = w / n;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 128; const k = c.getContext('2d');
      k.fillStyle = color; k.fillRect(0, 0, 256, 128);
      k.fillStyle = '#9fc4d6'; k.fillRect(12, 46, 160, 76); k.fillStyle = 'rgba(255,255,255,0.3)'; k.fillRect(18, 52, 50, 24);
      k.fillStyle = '#3b2a20'; k.fillRect(186, 46, 56, 82);
      k.fillStyle = '#1d1d1d'; k.fillRect(0, 0, 256, 38);
      k.fillStyle = pick(['#ffe9b0', '#ffffff', '#ff8f6b', '#8fe3ff']); k.font = '800 26px "Bricolage Grotesque", system-ui, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(pick(SHOPS), 128, 20);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const side = lam({ color }), face = lam({ map: t });
      const x = -w / 2 + sw * (i + 0.5);
      mesh(new THREE.BoxGeometry(sw - 0.1, 4.4, 0.3), [side, side, side, side, face, side], x, 2.2, d / 2 + 0.15, g, false);
      if (srand() < 0.55) {
        const awn = mesh(new THREE.BoxGeometry(sw - 0.6, 0.06, 1.4), lam({ color: pick(awningCols) }), x, 3.55, d / 2 + 0.85, g, false); awn.rotation.x = 0.35;
      }
    }
  }
  function cornice(g, w, d, y, deep = 0.6) { mesh(new THREE.BoxGeometry(w + 0.4, 0.55, deep), trimMat, 0, y, d / 2 + deep / 2 - 0.1, g, false); }
  function fireEscape(g, x, floors, fh, d) {
    const z = d / 2;
    for (let f = 1; f < floors; f++) {
      const y = f * fh + 0.15;
      iron(g, 3.2, 0.06, 1.0, x, y, z + 0.5);
      iron(g, 3.2, 0.05, 0.05, x, y + 0.9, z + 1.0);
      iron(g, 0.05, 0.9, 0.05, x - 1.58, y + 0.45, z + 1.0); iron(g, 0.05, 0.9, 0.05, x + 1.58, y + 0.45, z + 1.0);
      iron(g, 0.07, fh * 1.12, 0.45, x + (f % 2 ? 0.75 : -0.75), y - fh / 2, z + 0.55, f % 2 ? 0.6 : -0.6);
    }
  }
  const woodMat = lam({ color: 0x7a5a3c }), woodDark = lam({ color: 0x4e3a28 });
  function waterTower(g, x, y, z) {
    for (const [a, b] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) iron(g, 0.12, 2.3, 0.12, x + a, y + 1.15, z + b);
    mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.8, 16), woodMat, x, y + 3.6, z, g);
    mesh(new THREE.ConeGeometry(1.55, 1.3, 16), woodDark, x, y + 5.65, z, g);
  }
  function billboard(g, y, d) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 192; const k = c.getContext('2d');
    const gr = k.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, '#e9a23b'); gr.addColorStop(1, '#c8501f');
    k.fillStyle = gr; k.fillRect(0, 0, 512, 192);
    k.fillStyle = '#fff6e6'; k.font = '800 64px "Bricolage Grotesque", system-ui, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
    k.fillText(pick(['LEAF IT TO US', 'BLOW IT BIG', 'FALL SALE']), 256, 80);
    k.font = '700 34px "Bricolage Grotesque", system-ui, sans-serif'; k.fillText(pick(['CALL 555-BLOW', 'ALL WEEK', 'DOWNTOWN']), 256, 148);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    mesh(new THREE.BoxGeometry(9, 3.4, 0.2), [darkTrim, darkTrim, darkTrim, darkTrim, lam({ map: t }), darkTrim], 0, y + 3.6, d / 2 - 2, g);
    for (const x of [-3, 3]) iron(g, 0.15, 2.0, 0.15, x, y + 1.0, d / 2 - 2);
  }

  // building makers: local +z is the front, base at y = 0
  const makers = {
    brownstone() {
      const g = new THREE.Group(), w = 6 + srand() * 1.5, h = 13 + srand() * 2, d = 14;
      block(g, srand() < 0.7 ? 'brown' : 'tan', w, h, d, 0, 0, 0);
      cornice(g, w, d, h - 0.3);
      for (let s = 0; s < 6; s++) mesh(new THREE.BoxGeometry(1.8, 0.28, 2.1 - s * 0.35), lam({ color: 0x5a3e30 }), w * 0.22, 0.14 + s * 0.28, d / 2 + (2.1 - s * 0.35) / 2, g, false);
      mesh(new THREE.BoxGeometry(1.2, 2.4, 0.1), lam({ color: 0x2c1c14 }), w * 0.22, 2.9, d / 2 + 0.05, g, false);
      return { g, w, d };
    },
    walkup() {
      const g = new THREE.Group(), w = 8 + srand() * 4, floors = 5 + ((srand() * 2) | 0), h = 4.4 + (floors - 1) * 3.1, d = 16;
      block(g, srand() < 0.6 ? 'brick' : 'tan', w, h, d, 0, 0, 0);
      storefronts(g, w, d, pick(['#3b2a20', '#2f3b46', '#6b2a2a', '#1f3a2c']));
      cornice(g, w, d, h - 0.3, 0.9);
      fireEscape(g, (srand() - 0.5) * (w - 4), floors, 3.1, d);
      const r = srand();
      if (r < 0.5) waterTower(g, (srand() - 0.5) * (w - 3), h, -2);
      else if (r < 0.75) billboard(g, h, d);
      return { g, w, d };
    },
    prewar() {
      const g = new THREE.Group(), w = 16 + srand() * 6, h = 34 + srand() * 18, d = 22;
      block(g, 'limestone', w, h, d, 0, 0, 0);
      storefronts(g, w, d, '#2b2418');
      cornice(g, w, d, 4.7); cornice(g, w, d, h - 0.3, 0.9);
      const tw = w * 0.6, th = 8 + srand() * 6; block(g, 'limestone', tw, th, d * 0.6, 0, h, -d * 0.1);
      waterTower(g, tw * 0.25, h + th, -d * 0.1);
      return { g, w, d };
    },
    deco() {
      const g = new THREE.Group(), w = 18 + srand() * 5, d = 22, style = srand() < 0.6 ? 'limestone' : 'tan';
      const h1 = 38 + srand() * 10, h2 = 22 + srand() * 10, h3 = 14 + srand() * 6;
      block(g, style, w, h1, d, 0, 0, 0);
      block(g, style, w * 0.74, h2, d * 0.74, 0, h1, 0);
      block(g, style, w * 0.48, h3, d * 0.48, 0, h1 + h2, 0);
      storefronts(g, w, d, '#2b2418');
      const top = h1 + h2 + h3;
      const crown = mesh(new THREE.ConeGeometry(w * 0.3, 7, 4), lam({ color: 0xb9b2a2 }), 0, top + 3.5, 0, g); crown.rotation.y = Math.PI / 4;
      mesh(new THREE.CylinderGeometry(0.12, 0.3, 14, 6), lam({ color: 0xcfcfcf }), 0, top + 13, 0, g);
      return { g, w, d };
    },
    glass() {
      const g = new THREE.Group(), w = 18 + srand() * 8, d = 22, h = 60 + srand() * 55, style = srand() < 0.55 ? 'glass' : 'darkglass';
      block(g, style, w, h, d, 0, 0, 0);
      mesh(new THREE.BoxGeometry(w + 0.2, 5, d + 0.2), lam({ color: 0x2b2b2b }), 0, 2.5, 0, g, false);
      mesh(new THREE.BoxGeometry(w * 0.6, 0.15, 0.1), lam({ color: 0xf4efe4 }), 0, 4.2, d / 2 + 0.12, g, false);
      if (srand() < 0.5) { block(g, style, w * 0.6, 8, d * 0.6, 0, h, 0); mesh(new THREE.CylinderGeometry(0.15, 0.15, 12, 6), lam({ color: 0xcfcfcf }), 0, h + 14, 0, g); }
      else mesh(new THREE.BoxGeometry(w * 0.5, 3, d * 0.5), lam({ color: 0x8a8f94 }), 0, h + 1.5, 0, g);
      return { g, w, d };
    },
  };
  function row(side, from, to, plan) {
    let p = from, i = 0;
    while (p < to - 4) {
      const b = makers[plan(i++)]();
      const c = p + b.w / 2;
      if (side === 'N') { b.g.position.set(c, 0, -OUTZ - b.d / 2); b.g.rotation.y = 0; }
      if (side === 'S') { b.g.position.set(-c, 0, OUTZ + b.d / 2); b.g.rotation.y = Math.PI; }
      if (side === 'W') { b.g.position.set(-OUT - b.d / 2, 0, -c); b.g.rotation.y = Math.PI / 2; }
      if (side === 'E') { b.g.position.set(OUT + b.d / 2, 0, c); b.g.rotation.y = -Math.PI / 2; }
      scene.add(b.g);
      p += b.w + 0.1;
    }
  }
  // the tall towers stand north and east, so their shadows fall away from the park
  row('N', -OUT - 22, OUT + 22, i => ['glass', 'prewar', 'deco', 'walkup', 'glass', 'prewar', 'glass'][i % 7]);
  row('E', -OUTZ + 0.5, OUTZ - 0.5, i => ['deco', 'walkup', 'glass', 'walkup'][i % 4]);
  row('W', -OUTZ + 0.5, OUTZ - 0.5, i => ['brownstone', 'brownstone', 'walkup', 'brownstone', 'brownstone', 'brownstone', 'walkup'][i % 7]);
  row('S', -OUT - 22, OUT + 22, i => ['walkup', 'walkup', 'brownstone', 'walkup', 'prewar', 'walkup', 'walkup'][i % 7]);

  // distant skyline
  {
    const styles = ['glass', 'darkglass', 'limestone', 'glass', 'tan'];
    let made = 0, tries = 0;
    while (made < 46 && tries++ < 800) {
      const a = srand() * Math.PI * 2, r = 70 + srand() * 80, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) < OUT + 32 && Math.abs(z) < OUTZ + 32) continue;
      const w = 16 + srand() * 18, d = 16 + srand() * 14, toward = Math.abs(x) - OUT > Math.abs(z) - OUTZ;
      const tall = (z < 0 || x > 0) ? 1 : 0.6, h = (40 + srand() * 110) * tall;
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = toward ? Math.PI / 2 : 0; scene.add(g);
      const st = pick(styles); block(g, st, w, h, d, 0, 0, 0);
      if (srand() < 0.4) block(g, st, w * 0.6, h * 0.25, d * 0.6, 0, h, 0);
      made++;
    }
  }

  // double yellow centre line and white edge lines
  function ribbonLoop(pts, w, y, mat) {
    const pos = [], idx = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], p = pts[i];
      let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      pos.push(p[0] - tz * w / 2, y, p[1] + tx * w / 2, p[0] + tz * w / 2, y, p[1] - tx * w / 2);
      const j = i * 2, k = ((i + 1) % n) * 2;
      idx.push(j, k, j + 1, j + 1, k, k + 1);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, mat); scene.add(m); return m;
  }
  const yellow = new THREE.MeshBasicMaterial({ color: 0xe8b62c, side: THREE.DoubleSide }), whiteLine = new THREE.MeshBasicMaterial({ color: 0xeeeae0, side: THREE.DoubleSide });
  for (const o of [-0.17, 0.17]) { const k = ROAD_W / 2 + o; ribbonLoop(rrect(INNER.hx + k, INNER.hz + k, INNER.r + k, 0.5), 0.12, 0.032, yellow); }
  for (const k of [0.45, ROAD_W - 0.45]) ribbonLoop(rrect(INNER.hx + k, INNER.hz + k, INNER.r + k, 0.5), 0.12, 0.032, whiteLine);

  // crosswalks where the park paths meet the road
  const zebra = new THREE.MeshBasicMaterial({ color: 0xf2efe6 });
  const crossings = [];
  for (const pts of LOC.paths) for (const [x, z] of [pts[0], pts[pts.length - 1]]) crossings.push(Math.abs(x) / INNER.hx > Math.abs(z) / INNER.hz ? [x < 0 ? 'W' : 'E', z] : [z < 0 ? 'N' : 'S', x]);
  for (const [side, at] of crossings) {
    for (let i = 0; i < 8; i++) {
      const o = INNER.hx + 0.6 + i * 1.12, oz = INNER.hz + 0.6 + i * 1.12;
      if (side === 'W') mesh(new THREE.BoxGeometry(0.6, 0.02, 3.2), zebra, -o, 0.04, at, scene, false);
      if (side === 'E') mesh(new THREE.BoxGeometry(0.6, 0.02, 3.2), zebra, o, 0.04, at, scene, false);
      if (side === 'N') mesh(new THREE.BoxGeometry(3.2, 0.02, 0.6), zebra, at, 0.04, -oz, scene, false);
      if (side === 'S') mesh(new THREE.BoxGeometry(3.2, 0.02, 0.6), zebra, at, 0.04, oz, scene, false);
    }
  }
  // traffic lights at both ends of each crosswalk
  const signalBox = lam({ color: 0xd9a92a }), red = new THREE.MeshBasicMaterial({ color: 0xff4a3a }), green = new THREE.MeshBasicMaterial({ color: 0x5cff8a }), off = lam({ color: 0x222222 });
  function signal(x, z, faceAng, isRed) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = faceAng; scene.add(g);
    mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8), darkTrim, 0, 1.8, 0, g);
    mesh(new THREE.BoxGeometry(0.4, 1.05, 0.32), signalBox, 0, 3.4, 0, g);
    [isRed ? red : off, off, isRed ? off : green].forEach((m, i) => mesh(new THREE.SphereGeometry(0.1, 8, 6), m, 0, 3.75 - i * 0.33, 0.16, g, false));
  }
  for (const [side, at] of crossings) {
    const inner = side === 'W' || side === 'E' ? INNER.hx - 0.5 : INNER.hz - 0.5, outer = (side === 'W' || side === 'E' ? INNER.hx : INNER.hz) + ROAD_W + 0.6;
    const sgn = side === 'W' || side === 'N' ? -1 : 1, isX = side === 'W' || side === 'E';
    for (const [dist, off2, face] of [[inner, 2.1, sgn > 0 ? 0 : Math.PI], [outer, -2.1, sgn > 0 ? Math.PI : 0]]) {
      if (isX) signal(sgn * dist, at + off2, (face) - Math.PI / 2 * sgn, srand() < 0.5);
      else signal(at + off2, sgn * dist, face, srand() < 0.5);
    }
  }

  // outer sidewalk: cobra-head street lights, trees, hydrants, mailboxes
  const swalk = loopPath(rrect(INNER.hx + ROAD_W + 1.0, INNER.hz + ROAD_W + 1.0, INNER.r + ROAD_W + 1.0, 0.5));
  const trunk = lam({ color: 0x5d4330 }), crowns = [0x8a8f3a, 0xc9822c, 0xd9692b, 0xa3ab42].map(c => tm({ color: c }));
  const pole = lam({ color: 0x5b5f60 }), glow = new THREE.MeshBasicMaterial({ color: 0xffe2a8 });
  const hydrant = lam({ color: 0xc8321e }), mailbox = lam({ color: 0x2a4a8a });
  const nearCross = (x, z) => entrances.some(([ex, ez]) => Math.abs(x - ex) < 3.5 && Math.abs(z - ez) < 3.5) ||
    crossings.some(([side, at]) => (side === 'W' || side === 'E') ? Math.abs(z - at) < 3.6 && Math.sign(x) === (side === 'E' ? 1 : -1) && Math.abs(Math.abs(x) - OUT) < 5
      : Math.abs(x - at) < 3.6 && Math.sign(z) === (side === 'S' ? 1 : -1) && Math.abs(Math.abs(z) - OUTZ) < 5);
  for (let s = 3, i = 0; s < swalk.len; s += 6.5, i++) {
    const p = swalk.at(s); if (nearCross(p.x, p.z)) continue;
    let nx = -p.tz, nz = p.tx; if (nx * -p.x + nz * -p.z < 0) { nx = -nx; nz = -nz; }   // points towards the road
    if (i % 3 === 0) {
      mesh(new THREE.CylinderGeometry(0.1, 0.16, 7, 8), pole, p.x, 3.5, p.z);
      const arm = mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), pole, p.x + nx * 1.0, 6.9, p.z + nz * 1.0); arm.rotation.set(0, 0, 0); arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, 0.15, nz).normalize());
      const head = mesh(new THREE.SphereGeometry(0.3, 10, 6), pole, p.x + nx * 2.1, 6.95, p.z + nz * 2.1); head.scale.set(1.4, 0.4, 1.4);
      mesh(new THREE.CircleGeometry(0.22, 10), glow, p.x + nx * 2.1, 6.82, p.z + nz * 2.1, scene, false).rotation.x = Math.PI / 2;
    } else if (i % 3 === 1) {
      mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.6, 8), trunk, p.x, 1.3, p.z);
      const cm = crowns[i % crowns.length];
      mesh(new THREE.SphereGeometry(1.35, 14, 10), cm, p.x, 3.3, p.z);
      mesh(new THREE.SphereGeometry(0.95, 12, 8), cm, p.x + 0.5, 3.9, p.z - 0.3);
    } else {
      if (i % 2) {
        mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.7, 10), hydrant, p.x, 0.35, p.z);
        mesh(new THREE.SphereGeometry(0.17, 10, 6), hydrant, p.x, 0.72, p.z);
        mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 6), hydrant, p.x, 0.45, p.z).rotation.z = Math.PI / 2;
      } else {
        const b = mesh(new THREE.BoxGeometry(0.55, 1.0, 0.5), mailbox, p.x, 0.6, p.z); b.rotation.y = Math.atan2(nx, nz);
        mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.5, 12, 1, false, 0, Math.PI), mailbox, p.x, 1.1, p.z).rotation.set(0, Math.atan2(nx, nz) + Math.PI / 2, Math.PI / 2);
      }
    }
  }
  // hot dog cart on the park corner
  {
    const g = new THREE.Group(); g.position.set(-(INNER.hx - 3.9), 0.08, -(INNER.hz - 3.0)); g.rotation.y = Math.PI / 4; scene.add(g);
    const steel = std(0xc9ccd0, 0.3, 0.7);
    mesh(new THREE.BoxGeometry(1.7, 0.85, 0.85), steel, 0, 0.75, 0, g);
    for (const x of [-0.6, 0.6]) mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 14), darkTrim, x, 0.25, 0.45, g);
    iron(g, 0.05, 1.9, 0.05, 0, 1.9, 0);
    const uc = document.createElement('canvas'); uc.width = 128; uc.height = 8; const ug = uc.getContext('2d');
    for (let i = 0; i < 8; i++) { ug.fillStyle = i % 2 ? '#f4efe4' : '#e9a23b'; ug.fillRect(i * 16, 0, 16, 8); }
    const ut = new THREE.CanvasTexture(uc); ut.colorSpace = THREE.SRGBColorSpace;
    mesh(new THREE.ConeGeometry(1.2, 0.5, 16, 1, true), lam({ map: ut, side: THREE.DoubleSide }), 0, 2.85, 0, g);
  }

  // instanced iron parts (fire escapes, water tower legs, poles)
  scene.updateMatrixWorld(true);
  {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam({ color: 0x1e1e1e }), ironParts.length);
    const m = new THREE.Matrix4(), l = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    ironParts.forEach((p, i) => {
      q.setFromEuler(e.set(0, 0, p.rz)); l.compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(p.sx, p.sy, p.sz));
      m.multiplyMatrices(p.g.matrixWorld, l); im.setMatrixAt(i, m);
    });
    im.castShadow = true; scene.add(im);
  }

  // moving traffic: two lanes, opposite directions
  const lanes = [
    loopPath(rrect(INNER.hx + 2.3, INNER.hz + 2.3, INNER.r + 2.3, 0.5)),
    loopPath(rrect(INNER.hx + ROAD_W - 2.3, INNER.hz + ROAD_W - 2.3, INNER.r + ROAD_W - 2.3, 0.5)),
  ];
  function makeVehicle(type) {
    const g = new THREE.Group();
    const dark = lam({ color: 0x1e1e1e }), glass = tm({ color: 0x2c3a48, roughness: 0.15, metalness: 0.3 });
    const head = new THREE.MeshBasicMaterial({ color: 0xfff4d2 }), tail = new THREE.MeshBasicMaterial({ color: 0xd8342a });
    let L = 4.6, W = 1.9, lightY = 0.7;
    const wheels = (xs, zs, r) => { for (const x of xs) for (const z of zs) mesh(new THREE.CylinderGeometry(r, r, 0.28, 14), dark, x, r, z, g).rotation.z = Math.PI / 2; };
    if (type === 'bus') {
      L = 12; W = 2.6; lightY = 0.8;
      mesh(new THREE.BoxGeometry(W, 2.8, L), lam({ color: 0xf1ede4 }), 0, 1.75, 0, g);
      mesh(new THREE.BoxGeometry(W + 0.02, 0.35, L), lam({ color: 0x1f5fa8 }), 0, 0.75, 0, g);
      mesh(new THREE.BoxGeometry(W + 0.02, 0.95, L - 1.6), glass, 0, 2.3, -0.3, g);
      mesh(new THREE.BoxGeometry(W - 0.3, 1.2, 0.05), glass, 0, 2.1, L / 2 + 0.01, g);
      wheels([-1.2, 1.2], [-3.9, 3.7], 0.5);
    } else if (type === 'truck') {
      L = 7; W = 2.4; lightY = 0.8;
      mesh(new THREE.BoxGeometry(W, 2.0, 2.0), lam({ color: pick([0xc8321e, 0xf1ede4, 0x2f5d8a]) }), 0, 1.4, L / 2 - 1.0, g);
      mesh(new THREE.BoxGeometry(W - 0.2, 0.7, 0.05), glass, 0, 1.85, L / 2 + 0.01, g);
      mesh(new THREE.BoxGeometry(W, 2.8, 4.8), lam({ color: 0xeeeeea }), 0, 1.9, -1.0, g);
      wheels([-1.05, 1.05], [-2.6, -1.4, 2.4], 0.45);
    } else if (type === 'suv') {
      L = 4.9; W = 2.0;
      const col = lam({ color: pick([0x1b1b1b, 0x1b1b1b, 0x3a3f45, 0xf1ede4]) });
      mesh(new THREE.BoxGeometry(W, 0.9, L), col, 0, 0.8, 0, g);
      mesh(new THREE.BoxGeometry(W - 0.12, 0.7, L * 0.68), glass, 0, 1.55, -0.3, g);
      mesh(new THREE.BoxGeometry(W - 0.08, 0.08, L * 0.66), col, 0, 1.92, -0.3, g);
      wheels([-0.92, 0.92], [-L * 0.32, L * 0.32], 0.4);
    } else {
      const taxi = type === 'taxi';
      const col = lam({ color: taxi ? 0xf2be1f : pick([0xc23b22, 0x2f5d8a, 0xf1ede4, 0x8a8f94, 0x4e7f52]) });
      mesh(new THREE.BoxGeometry(W, 0.65, L), col, 0, 0.65, 0, g);
      mesh(new THREE.BoxGeometry(W - 0.2, 0.55, L * 0.48), glass, 0, 1.24, -0.15, g);
      mesh(new THREE.BoxGeometry(W - 0.16, 0.06, L * 0.46), col, 0, 1.54, -0.15, g);
      if (taxi) {
        mesh(new THREE.BoxGeometry(0.75, 0.24, 0.3), lam({ color: 0xf4efe4 }), 0, 1.69, -0.15, g);
        mesh(new THREE.BoxGeometry(W + 0.02, 0.08, L * 0.5), lam({ color: 0x1d1d1d }), 0, 0.72, 0, g);
      }
      wheels([-0.86, 0.86], [-L * 0.32, L * 0.32], 0.34);
    }
    for (const x of [-W / 2 + 0.3, W / 2 - 0.3]) { mesh(new THREE.BoxGeometry(0.3, 0.14, 0.05), head, x, lightY, L / 2 + 0.01, g, false); mesh(new THREE.BoxGeometry(0.3, 0.14, 0.05), tail, x, lightY, -L / 2 - 0.01, g, false); }
    scene.add(g); return { g, len: L };
  }
  const fleet = [['bus', 0], ['taxi', 0], ['suv', 0], ['taxi', 0], ['sedan', 0], ['truck', 1], ['taxi', 1], ['taxi', 1], ['suv', 1], ['sedan', 1], ['taxi', 1]];
  const counts = [0, 0]; fleet.forEach(([, lane]) => counts[lane]++);
  const seen = [0, 0];
  for (const [type, lane] of fleet) {
    const v = makeVehicle(type), path = lanes[lane];
    cars.push({ ...v, path, dir: lane === 0 ? 1 : -1, s: path.len * (seen[lane]++ / counts[lane]) + srand() * 3, speed: lane === 0 ? 7 : 8 });
  }
}
// a quiet street with rows of houses
if (LOC.around === 'houses') {
  const OUT = INNER.hx + ROAD_W + OUTER_W + 2, OUTZ = INNER.hz + ROAD_W + OUTER_W + 2;
  const walls = [0xe9dcc3, 0xc9d8e0, 0xd8c08f, 0xb86a4e, 0xe3e1d6, 0xa9b98f, 0xc98a5a].map(c => lam({ color: c }));
  const roofs = [0x7a3b2e, 0x4a4a52, 0x8a5a3a, 0x3d4a5a].map(c => lam({ color: c }));
  const win = lam({ color: 0x2f3b46 }), trim = lam({ color: 0xf4efe4 }), doors = [0x6b2a2a, 0x2a4a6b, 0x2f5d3a, 0xe0b040].map(c => lam({ color: c }));
  const trunk = lam({ color: 0x6a4a34 }), crowns = [0xd18a32, 0xc74a2c, 0xa3ab42, 0xe0702e].map(c => tm({ color: c })), hedgeM = lam({ color: 0x4a6e30 });
  function house() {
    const w = 6.5 + srand() * 2.5, d = 7, h = 3 + (srand() < 0.6 ? 2.8 : 0), g = new THREE.Group();
    mesh(new THREE.BoxGeometry(w, h, d), pick(walls), 0, h / 2, 0, g);
    const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.4, 0); sh.lineTo(d / 2 + 0.4, 0); sh.lineTo(0, 2.6); sh.closePath();
    const rg = new THREE.ExtrudeGeometry(sh, { depth: w + 0.4, bevelEnabled: false }); rg.translate(0, 0, -(w + 0.4) / 2);
    const roof = new THREE.Mesh(rg, pick(roofs)); roof.rotation.y = Math.PI / 2; roof.position.y = h; roof.castShadow = true; g.add(roof);
    mesh(new THREE.BoxGeometry(0.6, 1.4, 0.6), lam({ color: 0x8e4a35 }), w * 0.25, h + 1.8, -1, g);
    const floors = h > 4 ? 2 : 1;
    for (let f = 0; f < floors; f++) for (const x of [-w / 2 + 1.3, w / 2 - 1.3, ...(f ? [0] : [])]) {
      mesh(new THREE.BoxGeometry(1.25, 1.15, 0.08), trim, x, 1.6 + f * 2.7, d / 2 + 0.02, g, false);
      mesh(new THREE.BoxGeometry(1.05, 0.95, 0.1), win, x, 1.6 + f * 2.7, d / 2 + 0.03, g, false);
    }
    mesh(new THREE.BoxGeometry(1.0, 2.0, 0.1), pick(doors), 0, 1.0, d / 2 + 0.03, g, false);
    // front garden: low hedge and sometimes a tree
    if (srand() < 0.5) { mesh(new THREE.CylinderGeometry(0.15, 0.22, 2, 8), trunk, w / 2 - 0.5, 1, d / 2 + 2, g); mesh(new THREE.SphereGeometry(1.1, 12, 10), pick(crowns), w / 2 - 0.5, 2.6, d / 2 + 2, g); }
    return { g, w, d };
  }
  function row(side, from, to, back) {
    let p = from;
    while (p < to - 4) {
      const b = house(), c = p + b.w / 2, o = back ? 14 : 0;
      if (side === 'N') { b.g.position.set(c, 0, -OUTZ - b.d / 2 - o); b.g.rotation.y = 0; }
      if (side === 'S') { b.g.position.set(-c, 0, OUTZ + b.d / 2 + o); b.g.rotation.y = Math.PI; }
      if (side === 'W') { b.g.position.set(-OUT - b.d / 2 - o, 0, -c); b.g.rotation.y = Math.PI / 2; }
      if (side === 'E') { b.g.position.set(OUT + b.d / 2 + o, 0, c); b.g.rotation.y = -Math.PI / 2; }
      scene.add(b.g); p += b.w + 1.6 + srand() * 1.5;
    }
  }
  if (LOC.school) {   // the school building along the north side
    const g = new THREE.Group(); g.position.set(0, 0, -OUTZ - 6); scene.add(g);
    const brick = lam({ color: 0xb8664a }), trimM = lam({ color: 0xf4efe4 }), winM = lam({ color: 0x3a4a5a }), roofM = lam({ color: 0x4a4a52 });
    mesh(new THREE.BoxGeometry(46, 8.4, 11), brick, 0, 4.2, 0, g); mesh(new THREE.BoxGeometry(46.6, 0.5, 11.6), roofM, 0, 8.6, 0, g);
    mesh(new THREE.BoxGeometry(10, 11, 12), brick, 0, 5.5, 0.6, g); mesh(new THREE.BoxGeometry(10.6, 0.5, 12.6), roofM, 0, 11.2, 0.6, g);
    for (let f = 0; f < 2; f++) for (let x = -21; x <= 21; x += 3) { if (Math.abs(x) < 5.5) continue; mesh(new THREE.BoxGeometry(2.0, 1.9, 0.1), trimM, x, 2.2 + f * 3.6, 5.52, g, false); mesh(new THREE.BoxGeometry(1.7, 1.6, 0.12), winM, x, 2.2 + f * 3.6, 5.54, g, false); }
    mesh(new THREE.BoxGeometry(3.2, 3.2, 0.12), lam({ color: 0x2a4a6b }), 0, 1.6, 6.62, g, false);
    mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.12, 24), trimM, 0, 8.4, 6.62, g, false).rotation.x = Math.PI / 2;   // the clock
    for (const r of [0, 1]) mesh(new THREE.BoxGeometry(0.08, r ? 0.85 : 0.6, 0.06), lam({ color: 0x1d1d1d }), 0, 8.4 + (r ? 0.42 : 0.3), 6.7, g, false).rotation.z = r ? 0 : -1.2;
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 4, 6), lam({ color: 0x888888 }), 4.2, 13, 0.6, g, false); mesh(new THREE.BoxGeometry(0.04, 0.9, 1.4), lam({ color: 0x3b6fd6 }), 4.2, 14.5, 1.3, g, false);
  }
  for (const back of [false, true]) { if (!(LOC.school && !back)) row('N', -OUT - 20, OUT + 20, back); else { row('N', -OUT - 20, -26, back); row('N', 26, OUT + 20, back); } row('S', -OUT - 20, OUT + 20, back); row('W', -OUTZ + 2, OUTZ - 2, back); row('E', -OUTZ + 2, OUTZ - 2, back); }
  // street trees and lamps on the pavement
  const swalk = loopPath(rrect(INNER.hx + ROAD_W + 1.2, INNER.hz + ROAD_W + 1.2, INNER.r + ROAD_W + 1.2, 0.5));
  for (let s = 4; s < swalk.len; s += 9) { const p = swalk.at(s); mesh(new THREE.CylinderGeometry(0.15, 0.22, 2.4, 8), trunk, p.x, 1.2, p.z); mesh(new THREE.SphereGeometry(1.3, 12, 10), pick(crowns), p.x, 3.1, p.z); }
  // a few parked cars along the kerb
  const carCols = [0xc23b22, 0x2f5d8a, 0xf1ede4, 0x8a8f94, 0x4e7f52], glass = tm({ color: 0x2c3a48 });
  const lane = loopPath(rrect(INNER.hx + ROAD_W - 1.3, INNER.hz + ROAD_W - 1.3, INNER.r + ROAD_W - 1.3, 0.5));
  for (let s = 6; s < lane.len; s += 17 + srand() * 10) {
    const p = lane.at(s), g = new THREE.Group(); g.position.set(p.x, 0.03, p.z); g.rotation.y = Math.atan2(p.tx, p.tz); scene.add(g);
    const col = lam({ color: pick(carCols) });
    mesh(new THREE.BoxGeometry(1.9, 0.65, 4.4), col, 0, 0.65, 0, g); mesh(new THREE.BoxGeometry(1.7, 0.55, 2.1), glass, 0, 1.24, -0.15, g); mesh(new THREE.BoxGeometry(1.74, 0.06, 2.0), col, 0, 1.54, -0.15, g);
    for (const x of [-0.86, 0.86]) for (const z of [-1.4, 1.4]) mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.28, 12), lam({ color: 0x1e1e1e }), x, 0.34, z, g).rotation.z = Math.PI / 2;
  }
}
// the links: rough grass, dunes and the sea behind them, a clubhouse, other holes
if (LOC.around === 'links') {
  const OUT = INNER.hx + 1, OUTZ = INNER.hz + 1;
  // the sea and the beach along the back
  const beach = new THREE.Mesh(new THREE.PlaneGeometry(240, 14), tm({ color: 0xe6d4a0 })); beach.rotation.x = -Math.PI / 2; beach.position.set(0, 0.015, -OUTZ - 16); beach.receiveShadow = true; scene.add(beach);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(240, 90), tm({ color: 0x4f93b8 })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.02, -OUTZ - 68); scene.add(sea);
  const foamM = new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.75 });
  fountain.foam = [];
  for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(3 + srand() * 5, 0.35), foamM); f.rotation.x = -Math.PI / 2; f.position.set(-90 + srand() * 180, 0.04, -OUTZ - 24 - srand() * 30); f.userData.p = srand() * 6; scene.add(f); fountain.foam.push(f); }
  // dunes with marram grass between course and beach
  const dSand = lam({ color: 0xdcc78e }), dGrass = lam({ color: 0x8a9a4a });
  for (let x = -80; x < 80; x += 5 + srand() * 4) {
    const r = 3 + srand() * 3, d = mesh(new THREE.SphereGeometry(r, 14, 8), srand() < 0.5 ? dSand : dGrass, x, -r * 0.62, -OUTZ - 8 - srand() * 3, scene, false);
    d.scale.set(1.6, 1, 1); d.receiveShadow = true;
  }
  // rough: tufts of long grass, pines and a few autumn trees
  const NT = 260, tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.7, 5), lam({ color: 0x7e8f3c }), 900);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.3, 1, 7), lam({ color: 0x5d4330 }), NT);
  const cones = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 8), lam({ color: 0xffffff }), NT), balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), lam({ color: 0xffffff }), NT);
  const m = new THREE.Matrix4(), c = new THREE.Color(), cols = [0xd18a32, 0xc74a2c, 0xeab040, 0xe0702e];
  let nt = 0, n = 0, nc = 0, nb = 0;
  for (let k = 0; k < 6000 && nt < 900; k++) { const x = (srand() * 2 - 1) * 70, z = -OUTZ - 6 + srand() * (OUTZ * 2 + 56); if (Math.hypot(x / OUT, z / OUTZ) < 1.05) continue; m.makeScale(1, 0.6 + srand() * 0.8, 1); m.setPosition(x, 0.3, z); tufts.setMatrixAt(nt++, m); }
  for (let k = 0; k < 8000 && n < NT; k++) {
    const x = (srand() * 2 - 1) * 75, z = -OUTZ - 4 + srand() * (OUTZ * 2 + 60), q = Math.hypot(x / OUT, z / OUTZ);
    if (q < 1.25 || srand() < (q < 1.6 ? 0.85 : 0.5)) continue;
    if (Math.hypot(x + 24, z + OUTZ + 1) < 11) continue;   // the clubhouse
    const h = 2 + srand() * 2.5, r = 1.3 + srand() * 1.1;
    m.makeScale(1, h, 1); m.setPosition(x, h / 2, z); trunks.setMatrixAt(n++, m);
    if (srand() < 0.6) { m.makeScale(r * 0.8, r * 2.8, r * 0.8); m.setPosition(x, h + r * 1.1, z); cones.setMatrixAt(nc, m); c.setHSL(0.31, 0.38, 0.2 + srand() * 0.06); cones.setColorAt(nc++, c); }
    else { m.makeScale(r, r * 0.9, r); m.setPosition(x, h + r * 0.5, z); balls.setMatrixAt(nb, m); c.set(pick(cols)); balls.setColorAt(nb++, c); }
  }
  tufts.count = nt; trunks.count = n; cones.count = nc; balls.count = nb;
  for (const im of [trunks, cones, balls]) { im.castShadow = true; im.receiveShadow = true; scene.add(im); } scene.add(tufts);
  // the clubhouse, with a terrace and a row of golf carts
  const ch = new THREE.Group(); ch.position.set(-24, 0, -OUTZ - 1); ch.rotation.y = 0.35; scene.add(ch);
  const white = lam({ color: 0xf1ece0 }), roofM = lam({ color: 0x2f5d3a }), winM = lam({ color: 0x2f3b46 }), wood = lam({ color: 0x8a5a3a });
  mesh(new THREE.BoxGeometry(14, 4, 7), white, 0, 2, 0, ch);
  const sh = new THREE.Shape(); sh.moveTo(-4, 0); sh.lineTo(4, 0); sh.lineTo(0, 2.4); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 14.6, bevelEnabled: false }); rg.translate(0, 0, -7.3);
  const roof = new THREE.Mesh(rg, roofM); roof.rotation.y = Math.PI / 2; roof.position.y = 4; roof.castShadow = true; ch.add(roof);
  for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(1.4, 1.6, 0.1), winM, -5.5 + i * 2.2, 2.2, 3.53, ch, false);
  mesh(new THREE.BoxGeometry(14, 0.3, 4), wood, 0, 0.15, 5.5, ch);
  for (const x of [-4, 0, 4]) { mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), white, x, 1.4, 5.8, ch, false); const u = mesh(new THREE.ConeGeometry(1.4, 0.6, 8), lam({ color: x ? 0x2f5d3a : 0xf1ece0 }), x, 2.7, 5.8, ch); u.castShadow = true; }
  const pole = mesh(new THREE.CylinderGeometry(0.06, 0.06, 7, 8), white, 8.5, 3.5, 3, ch, false); mesh(new THREE.BoxGeometry(0.03, 0.8, 1.3), lam({ color: 0x2f5d3a }), 8.5, 6.4, 3.65, ch, false);
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.position.set(-6 + i * 2, 0, 9); ch.add(g);
    mesh(new THREE.BoxGeometry(1.1, 0.5, 1.9), white, 0, 0.5, 0, g); mesh(new THREE.BoxGeometry(1.1, 0.06, 1.4), roofM, 0, 1.75, -0.1, g);
    for (const x of [-0.5, 0.5]) for (const z of [-0.6, 0.7]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 4), white, x * 0.9, 1.15, z, g, false);
    for (const x of [-0.56, 0.56]) for (const z of [-0.65, 0.65]) mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10), lam({ color: 0x222222 }), x, 0.22, z, g).rotation.z = Math.PI / 2;
  }
  // other holes out in the rough: a green and a flag
  for (const [x, z] of [[30, 6], [-33, 12], [27, -10], [-36, -6]]) {
    const gr = new THREE.Mesh(new THREE.CircleGeometry(3, 28), tm({ color: 0x98c95c })); gr.rotation.x = -Math.PI / 2; gr.scale.set(1.3, 1, 1); gr.position.set(x, 0.02, z); scene.add(gr);
    mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 6), white, x + 0.6, 1.1, z, scene, false); mesh(new THREE.BoxGeometry(0.02, 0.4, 0.66), lam({ color: 0xf2c230 }), x + 0.6, 1.95, z + 0.34);
  }
}
// deep autumn woods all around the estate
if (LOC.around === 'forest') {
  const OUT = INNER.hx + 3.5, OUTZ = INNER.hz + 3.5, NT = 950;
  const CLEAR = LOC.icon === 'tree' ? [[-OUT - 5, -OUTZ - 3, 6.5], [OUT + 5.5, -OUTZ - 3, 6], [OUT + 2.6, OUTZ * 0.3, 2.6], [0, -OUTZ - 7, 5], [-OUT + 1, -OUTZ - 9.5, 3.5], [-INNER.hx - 1.2, INNER.hz * 0.2, 1.5], [-OUT - 3, 5, 2.5]]
    : LOC.icon === 'ruin' ? [[0, -INNER.hz - 17, 17], [-INNER.hx - 6, -INNER.hz - 3, 3.5]] : LOC.icon === 'pumpkin' ? [[3, -INNER.hz - 13, 14], [-INNER.hx - 7, -INNER.hz * 0.4, 5]] : [];
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.34, 1, 7), lam({ color: 0x5d4330 }), NT);
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), lam({ color: 0xffffff }), NT);
  const cones = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 8), lam({ color: 0xffffff }), NT);
  const m = new THREE.Matrix4(), c = new THREE.Color(), cols = [0xd18a32, 0xc74a2c, 0xeab040, 0xe0702e, 0xa3ab42, 0xb85a2a];
  let n = 0, nb = 0, nc = 0;
  for (let k = 0; k < 20000 && n < NT; k++) {
    const x = (srand() * 2 - 1) * 72, z = (srand() * 2 - 1) * 62;
    const q = Math.hypot(x / OUT, z / OUTZ); if (q < 1.02) continue;
    if (q < 1.15 && srand() < 0.6) continue;
    if (CLEAR.some(c => Math.hypot(x - c[0], z - c[1]) < c[2])) continue;
    const h = 2.5 + srand() * 3.5, r = 1.6 + srand() * 1.4;
    m.makeScale(1, h, 1); m.setPosition(x, h / 2, z); trunks.setMatrixAt(n++, m);
    if (srand() < 0.3) { m.makeScale(r * 0.8, r * 2.6, r * 0.8); m.setPosition(x, h + r * 0.9, z); cones.setMatrixAt(nc, m); c.setHSL(0.3 + srand() * 0.05, 0.35, 0.2 + srand() * 0.06); cones.setColorAt(nc++, c); }
    else { m.makeScale(r, r * 0.9, r); m.setPosition(x, h + r * 0.5, z); balls.setMatrixAt(nb, m); c.set(pick(cols)).offsetHSL(0, 0, (srand() - 0.5) * 0.08); balls.setColorAt(nb++, c); }
  }
  trunks.count = n; balls.count = nb; cones.count = nc;
  for (const im of [trunks, balls, cones]) { im.castShadow = true; im.receiveShadow = true; scene.add(im); }
}
// little low-poly animals and buildings for the farm and the zoo
const gableRoof = (w, h, d, mat) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
const legs4 = (g, w, l, h, r, mat) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(new THREE.CylinderGeometry(r, r * 0.9, h, 7), mat, sx * w, h / 2, sz * l, g); };
function deco(kind, x, z, ry = 0, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g); const ink = lam({ color: 0x1d1d1d });
  if (kind === 'cow') {
    const wh = lam({ color: 0xf4f0e6 }), bl = lam({ color: 0x2a2626 }), pk = lam({ color: 0xe8a8a0 });
    legs4(g, 0.32, 0.55, 0.8, 0.09, wh); mesh(new THREE.BoxGeometry(0.9, 0.75, 1.6), wh, 0, 1.15, 0, g);
    for (const [px, py, pz] of [[0.46, 1.2, 0.2], [-0.46, 1.05, -0.4], [0, 1.53, 0.4]]) mesh(new THREE.SphereGeometry(0.28, 8, 6), bl, px, py, pz, g, false).scale.set(0.3, 0.9, 1.2);
    mesh(new THREE.BoxGeometry(0.55, 0.55, 0.6), wh, 0, 1.4, 1.0, g); mesh(new THREE.BoxGeometry(0.5, 0.28, 0.2), pk, 0, 1.25, 1.33, g);
    for (const sx of [-1, 1]) mesh(new THREE.ConeGeometry(0.05, 0.2, 5), lam({ color: 0xe8dcc0 }), sx * 0.2, 1.75, 1.0, g);
  } else if (kind === 'sheep') {
    const wool = lam({ color: 0xf6f2ea }), face = lam({ color: 0x3a3230 });
    legs4(g, 0.2, 0.32, 0.45, 0.05, face);
    for (let k = 0; k < 7; k++) mesh(new THREE.SphereGeometry(0.3, 8, 6), wool, (srand() - 0.5) * 0.4, 0.75 + srand() * 0.2, (srand() - 0.5) * 0.7, g);
    mesh(new THREE.BoxGeometry(0.26, 0.3, 0.34), face, 0, 0.85, 0.55, g);
  } else if (kind === 'giraffe') {
    const fur = lam({ color: 0xe8b54a }), spot = lam({ color: 0x9a5a2a });
    legs4(g, 0.3, 0.5, 2.0, 0.08, fur); mesh(new THREE.BoxGeometry(0.8, 0.8, 1.5), fur, 0, 2.3, 0, g);
    const neck = mesh(new THREE.BoxGeometry(0.34, 2.6, 0.34), fur, 0, 3.6, 0.75, g); neck.rotation.x = 0.35;
    mesh(new THREE.BoxGeometry(0.36, 0.36, 0.7), fur, 0, 4.85, 1.35, g);
    for (const sx of [-1, 1]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 5), spot, sx * 0.1, 5.15, 1.2, g, false);
    for (let k = 0; k < 9; k++) mesh(new THREE.SphereGeometry(0.12, 6, 5), spot, (srand() < 0.5 ? -1 : 1) * 0.41, 2.1 + srand() * 0.4, -0.6 + srand() * 1.2, g, false).scale.set(0.2, 1, 1);
  } else if (kind === 'elephant') {
    const grey = lam({ color: 0x8a8c92 }), tusk = lam({ color: 0xf4efe4 });
    legs4(g, 0.55, 0.7, 1.4, 0.3, grey); const b = mesh(new THREE.SphereGeometry(1.1, 14, 10), grey, 0, 2.0, 0, g); b.scale.set(1.1, 0.95, 1.35);
    mesh(new THREE.SphereGeometry(0.7, 12, 10), grey, 0, 2.5, 1.5, g);
    for (const sx of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.6, 10, 8), grey, sx * 0.7, 2.5, 1.2, g); e.scale.set(0.15, 1, 0.9); const t = mesh(new THREE.ConeGeometry(0.07, 0.6, 6), tusk, sx * 0.25, 1.95, 1.95, g); t.rotation.x = 1.9; }
    const tr = mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.4, 8), grey, 0, 1.6, 2.05, g); tr.rotation.x = 0.25;
  } else if (kind === 'zebra') {
    const c = document.createElement('canvas'); c.width = 64; c.height = 16; const x2 = c.getContext('2d'); x2.fillStyle = '#f4f2ec'; x2.fillRect(0, 0, 64, 16); x2.fillStyle = '#1d1d1d'; for (let i = 0; i < 64; i += 8) x2.fillRect(i, 0, 4, 16);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const st = lam({ map: t }), bl = lam({ color: 0x1d1d1d });
    legs4(g, 0.25, 0.5, 0.9, 0.07, st); mesh(new THREE.BoxGeometry(0.65, 0.65, 1.3), st, 0, 1.25, 0, g);
    const n = mesh(new THREE.BoxGeometry(0.3, 0.8, 0.35), st, 0, 1.75, 0.62, g); n.rotation.x = 0.4; mesh(new THREE.BoxGeometry(0.3, 0.3, 0.6), st, 0, 2.1, 0.95, g); mesh(new THREE.BoxGeometry(0.06, 0.5, 0.5), bl, 0, 1.85, 0.55, g, false).rotation.x = 0.4;
  } else if (kind === 'tree') {
    const h = 2.6 + srand(); mesh(new THREE.CylinderGeometry(0.2, 0.3, h, 8), lam({ color: 0x6a4a34 }), 0, h / 2, 0, g);
    mesh(new THREE.SphereGeometry(1.5 + srand() * 0.5, 12, 10), tm({ color: pick([0xd18a32, 0xc74a2c, 0xeab040, 0xe0702e, 0xa3ab42]) }), 0, h + 1.1, 0, g);
  }
  return g;
}
function railFence(x0, z0, x1, z1, mat) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2)), ang = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i <= n; i++) mesh(new THREE.BoxGeometry(0.15, 1.1, 0.15), mat, x0 + (x1 - x0) * i / n, 0.55, z0 + (z1 - z0) * i / n);
  for (const y of [0.45, 0.9]) { const r = mesh(new THREE.BoxGeometry(0.08, 0.12, L), mat, (x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.y = ang; }
}
if (LOC.around === 'farm') {
  const red = lam({ color: 0xb8352a }), white = lam({ color: 0xf4efe4 }), roofM = lam({ color: 0x5a4a42 }), wood = lam({ color: 0x9a6a3e }), BZ = -PB - 14;
  { const g = new THREE.Group(); g.position.set(-10, 0, BZ); scene.add(g);   // the big red barn
    mesh(new THREE.BoxGeometry(12, 6, 9), red, 0, 3, 0, g); const rf = gableRoof(13, 4.5, 9.8, roofM); rf.position.y = 6; g.add(rf);
    const gab = gableRoof(12, 4.3, 0.1, red); gab.position.set(0, 6, 4.5); g.add(gab);
    mesh(new THREE.BoxGeometry(4.4, 4.6, 0.12), white, 0, 2.3, 4.52, g, false); mesh(new THREE.BoxGeometry(4.0, 4.2, 0.14), red, 0, 2.3, 4.56, g, false);
    for (const s of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(0.24, 5.6, 0.1), white, 0, 2.3, 4.64, g, false); b.rotation.z = s * 0.76; }
    mesh(new THREE.BoxGeometry(1.5, 1.5, 0.1), white, 0, 7.5, 4.6, g, false); mesh(new THREE.BoxGeometry(1.2, 1.2, 0.12), lam({ color: 0x3a2a1a }), 0, 7.5, 4.64, g, false);
  }
  { const g = new THREE.Group(); g.position.set(-1.5, 0, BZ - 3); scene.add(g);   // silo
    mesh(new THREE.CylinderGeometry(1.8, 1.8, 11, 20), lam({ color: 0xa8b4ba }), 0, 5.5, 0, g); mesh(new THREE.SphereGeometry(1.85, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam({ color: 0x6a7a84 }), 0, 11, 0, g);
    for (let y = 1; y < 11; y += 2) mesh(new THREE.TorusGeometry(1.82, 0.05, 4, 24), lam({ color: 0x8a969c }), 0, y, 0, g, false).rotation.x = Math.PI / 2;
  }
  { const g = new THREE.Group(); g.position.set(11, 0, BZ + 1); scene.add(g);   // farmhouse
    mesh(new THREE.BoxGeometry(9, 4.6, 6.5), white, 0, 2.3, 0, g); const rf = gableRoof(7.4, 3, 9.8, red); rf.rotation.y = Math.PI / 2; rf.position.y = 4.6; g.add(rf);
    for (const x of [-2.8, 2.8]) mesh(new THREE.BoxGeometry(1.2, 1.2, 0.1), lam({ color: 0x6fa8d6 }), x, 2.8, 3.27, g, false);
    mesh(new THREE.BoxGeometry(1.2, 2.2, 0.1), lam({ color: 0x3d8a4a }), 0, 1.1, 3.27, g, false); mesh(new THREE.BoxGeometry(0.7, 2.2, 0.7), lam({ color: 0x8a5a44 }), 2.5, 6.6, -1, g);
  }
  { const g = new THREE.Group(); g.position.set(PA + 7, 0, -PB - 6); g.rotation.y = -0.6; scene.add(g);   // a tractor
    const grn = lam({ color: 0x3a8a3a }), blk = lam({ color: 0x2a2a2a });
    mesh(new THREE.BoxGeometry(1.4, 1.1, 2.4), grn, 0, 1.3, 0.3, g); mesh(new THREE.BoxGeometry(1.3, 1.4, 1.2), grn, 0, 2.3, -0.4, g); mesh(new THREE.BoxGeometry(1.2, 1.0, 1.25), lam({ color: 0xbfe0f0 }), 0, 2.4, -0.4, g, false);
    for (const sx of [-1, 1]) { mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.45, 16), blk, sx * 0.9, 0.85, -0.5, g).rotation.z = Math.PI / 2; mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 14), blk, sx * 0.85, 0.45, 1.2, g).rotation.z = Math.PI / 2; }
    mesh(new THREE.CylinderGeometry(0.08, 0.08, 1, 6), blk, 0.4, 2.3, 1.1, g);
  }
  for (const [x, z] of [[-PA - 9, -PB - 3], [PA + 14, -PB - 11], [-PA - 16, 6]]) { mesh(new THREE.CylinderGeometry(1.4, 1.6, 1.8, 14), lam({ color: 0xe0b84a }), x, 0.9, z); mesh(new THREE.ConeGeometry(1.45, 1.4, 14), lam({ color: 0xd6a83c }), x, 2.5, z); }
  // meadows with fences, cows and sheep on both sides
  for (const s of [-1, 1]) {
    const fx = s * (PA + 6.5); railFence(fx, -PB - 4, fx, PB + 6, wood); railFence(fx, -PB - 4, s * (PA + 26), -PB - 4, wood);
    for (let k = 0; k < 3; k++) deco(srand() < 0.5 ? 'cow' : 'sheep', s * (PA + 10 + srand() * 10), -PB + 2 + k * 6 + srand() * 3, srand() * 6);
    for (let k = 0; k < 4; k++) deco('tree', s * (PA + 9 + srand() * 18), -PB - 8 - srand() * 8);
  }
  for (let x = -40; x <= 40; x += 7 + srand() * 4) if (Math.abs(x) > 18) deco('tree', x, -PB - 22 - srand() * 6);
}
if (LOC.around === 'zoo') {
  const stoneM = lam({ color: 0xb8ae9c }), sandM = tm({ color: 0xd8c08a }), grassM = tm({ color: 0x8aa84e }), BZ = -PB - 13;
  const railM = lam({ color: 0x6a4a2e }), bushM = [0x4a7a34, 0x5a8a3a, 0x3e6e2e].map(c => lam({ color: c }));
  const pen = (x, z, w, d, floor, name) => {   // an enclosure: a low stone wall with a wooden rail, bushes round it and a sign
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floor); f.rotation.x = -Math.PI / 2; f.position.set(x, 0.03, z); f.receiveShadow = true; scene.add(f);
    for (const [cx, cz, ww, dd] of [[x, z - d / 2, w, 0.5], [x, z + d / 2, w, 0.5], [x - w / 2, z, 0.5, d], [x + w / 2, z, 0.5, d]]) { mesh(new THREE.BoxGeometry(ww, 0.6, dd), stoneM, cx, 0.3, cz); mesh(new THREE.BoxGeometry(ww > dd ? ww : 0.12, 0.1, ww > dd ? 0.12 : dd), railM, cx, 1.15, cz); }
    for (let i = 0; i <= 4; i++) for (const [px, pz] of [[x - w / 2 + w * i / 4, z - d / 2], [x - w / 2 + w * i / 4, z + d / 2], [x - w / 2, z - d / 2 + d * i / 4], [x + w / 2, z - d / 2 + d * i / 4]]) mesh(new THREE.BoxGeometry(0.1, 0.6, 0.1), railM, px, 0.9, pz, scene, false);
    for (let k = 0; k < Math.round((w + d) / 2.2); k++) { const t = srand(), side = (k % 4), bx = side < 2 ? x - w / 2 + t * w : x + (side === 2 ? -1 : 1) * (w / 2 + 0.9), bz = side < 2 ? z + (side ? 1 : -1) * (d / 2 + 0.9) : z - d / 2 + t * d;
      if (srand() < 0.45) continue; const r = 0.5 + srand() * 0.5; mesh(new THREE.SphereGeometry(r, 9, 7), pick(bushM), bx, r * 0.7, bz).scale.y = 0.8; }
    for (let k = 0; k < 3; k++) { const r = 0.4 + srand() * 0.5; mesh(new THREE.DodecahedronGeometry(r, 0), lam({ color: 0xa09a8e }), x + (srand() - 0.5) * (w - 2), r * 0.5, z + (srand() - 0.5) * (d - 2)); }
    if (name) { const sg = makeSign(name, 2.2, 0.55, '#3d6a3a', '#fff6e8'), toward = Math.abs(x) > Math.abs(z) ? [x - Math.sign(x) * (w / 2 + 1.6), z, -Math.sign(x) * Math.PI / 2] : [x, z + d / 2 + 1.6, 0];
      sg.position.set(toward[0], 1.5, toward[1]); sg.rotation.y = toward[2]; scene.add(sg); mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 5), railM, toward[0], 0.75, toward[1] - (toward[2] ? 0 : 0.05)); }
  };
  pen(-12, BZ, 16, 10, sandM, 'GIRAFFES'); deco('giraffe', -15, BZ + 1, 0.4); deco('giraffe', -9, BZ - 1.5, -0.6, 0.85); deco('tree', -17, BZ - 3);
  pen(10, BZ, 16, 10, sandM, 'ELEPHANTS'); { const tr = new THREE.Mesh(new THREE.CircleGeometry(2, 20), tm({ color: 0x4a8cae })); tr.rotation.x = -Math.PI / 2; tr.position.set(15, 0.05, BZ + 2); scene.add(tr); } deco('elephant', 7, BZ + 0.5, -0.5); deco('elephant', 13, BZ - 1, 0.8, 0.7);
  for (const s of [-1, 1]) { pen(s * (PA + 13.5), 0, 10, 14, grassM, 'ZEBRAS'); deco('tree', s * (PA + 16), -5); for (let k = 0; k < 3; k++) deco('zebra', s * (PA + 11.5 + srand() * 4), -4 + k * 4 + srand(), srand() * 6); }
  // the monkey island, with its door wide open
  { const x = 0, z = BZ - 4, water = new THREE.Mesh(new THREE.CircleGeometry(6, 32), tm({ color: 0x4a8cae })); water.rotation.x = -Math.PI / 2; water.position.set(x, 0.04, z); scene.add(water);
    for (let k = 0; k < 7; k++) { const s = 1 + srand() * 1.2; mesh(new THREE.DodecahedronGeometry(s, 0), lam({ color: 0x9a948a }), x + (srand() - 0.5) * 5, s * 0.6, z + (srand() - 0.5) * 4).rotation.set(srand() * 3, srand() * 3, 0); }
    deco('tree', x + 1, z - 1); mesh(new THREE.BoxGeometry(2, 2.6, 2), lam({ color: 0xc9a26a }), x - 2, 1.3, z + 1.5); }
  for (let x = -44; x <= 44; x += 7 + srand() * 4) if (Math.abs(x) > 22) deco('tree', x, BZ - 10 - srand() * 6);
}
// ---------- the campsite: tents, caravans and a shower block on the field ----------
if (LOC.camp) {
  const spots = [], free = (x, z, r) => layoutOK(x, z, r - 0.6) && !obstacles.some(o => Math.hypot(x - o.x, z - o.z) < o.r + r + 0.6) && !spots.some(([a, b, rr]) => Math.hypot(x - a, z - b) < rr + r + 1.2);
  const place = (r) => { for (let t = 0; t < 400; t++) { const x = (srand() * 2 - 1) * PA, z = (srand() * 2 - 1) * PB; if (free(x, z, r)) { spots.push([x, z, r]); return [x, z]; } } return null; };
  const tentCols = [0xe0702e, 0x3d8a4a, 0x3b7bd6, 0xf5c842, 0xc8463a];
  for (let k = 0; k < LOC.camp.tents; k++) { const p = place(1.4); if (!p) continue;
    const g = new THREE.Group(); g.position.set(p[0], GROUND_Y, p[1]); g.rotation.y = srand() * 6.28; scene.add(g);
    const col = lam({ color: tentCols[k % tentCols.length] }); const rf = gableRoof(2.2, 1.5, 2.6, col); g.add(rf);
    mesh(new THREE.BoxGeometry(0.8, 1.05, 0.04), lam({ color: 0x2a2a2a }), 0, 0.5, 1.31, g, false);
    for (const sx of [-1, 1]) { const l = mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.3, 3), lam({ color: 0xdddddd }), sx * 1.5, 0.55, 1.6, g, false); l.rotation.z = sx * 0.9; }
    obstacles.push({ x: p[0], z: p[1], r: 1.35, h: 1.5 }); }
  const vanRing = loopPath(rrect(INNER.hx + 2.1, INNER.hz + 2.1, INNER.r + 2.1, 0.5)), vanAt = [];   // caravans stand on the pitches round the edge of the field
  for (let d = 0; d < vanRing.len && vanAt.length < LOC.camp.vans; d += 1) { const q = vanRing.at(d); if (q.z > -4 && Math.abs(q.x) < INNER.hx - 2) continue; if (Math.abs(q.z) < 4 && Math.abs(q.x) > INNER.hx - 2 && vanAt.length % 2 === 0 && q.z > -4) continue;
    if (pathSamples.some(([x, z]) => Math.hypot(x - q.x, z - q.z) < 4.5) || vanAt.some(v => Math.hypot(v.x - q.x, v.z - q.z) < 9)) continue; vanAt.push(q); }
  for (const q of vanAt) {
    const g = new THREE.Group(); g.position.set(q.x, GROUND_Y, q.z); g.rotation.y = Math.atan2(q.tx, q.tz) + (srand() - 0.5) * 0.3; scene.add(g); const p = [q.x, q.z];
    const body = lam({ color: 0xf4efe4 }), stripe = lam({ color: pick([0x3b7bd6, 0xe0702e, 0x4aa85a]) });
    mesh(new THREE.BoxGeometry(1.9, 1.7, 3.8), body, 0, 1.25, 0, g); mesh(new THREE.BoxGeometry(1.92, 0.25, 3.82), stripe, 0, 1.0, 0, g, false);
    mesh(new THREE.BoxGeometry(1.8, 0.3, 3.6), body, 0, 2.2, 0, g); mesh(new THREE.BoxGeometry(0.9, 0.12, 0.9), lam({ color: 0xbfe0f0 }), 0, 2.4, 0.6, g, false);
    for (const z of [-1, 1]) mesh(new THREE.BoxGeometry(1.94, 0.6, 0.9), lam({ color: 0x3a4a5a }), 0, 1.55, z, g, false);
    mesh(new THREE.BoxGeometry(0.05, 1.3, 0.7), lam({ color: 0xb8a890 }), 0.97, 0.95, 0.2, g, false);
    for (const sx of [-1, 1]) mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 12), lam({ color: 0x222222 }), sx * 0.95, 0.35, 0, g).rotation.z = Math.PI / 2;
    const hitch = mesh(new THREE.BoxGeometry(0.1, 0.1, 1.2), lam({ color: 0x555555 }), 0, 0.4, 2.4, g); hitch.rotation.x = 0.1;
    const aw = mesh(new THREE.BoxGeometry(1.8, 0.05, 2.4), lam({ color: pick([0xe0483a, 0x3b7bd6, 0xf5c842]) }), 2.0, 2.0, 0.2, g, false); aw.rotation.z = -0.25;
    obstacles.push({ x: p[0], z: p[1], r: 1.9, h: 2.8 }); }
}
// ---------- more life around the park ----------
const AMB0 = [];   // little animations out there (smoke, windmill, campfire); run from updateLoose
function deco2(kind, x, z, ry = 0, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g);
  if (kind === 'deer') {
    const fur = lam({ color: 0xa8683a }), lt = lam({ color: 0xe8d2b0 }), ant = lam({ color: 0x6a4a2a });
    legs4(g, 0.2, 0.42, 0.9, 0.05, fur); mesh(new THREE.BoxGeometry(0.5, 0.5, 1.1), fur, 0, 1.1, 0, g); mesh(new THREE.BoxGeometry(0.3, 0.2, 0.2), lt, 0, 1.25, -0.6, g, false);
    const n = mesh(new THREE.BoxGeometry(0.22, 0.6, 0.24), fur, 0, 1.5, 0.5, g); n.rotation.x = 0.35; mesh(new THREE.BoxGeometry(0.24, 0.26, 0.46), fur, 0, 1.85, 0.72, g);
    for (const sx of [-1, 1]) { const e = mesh(new THREE.BoxGeometry(0.04, 0.18, 0.12), fur, sx * 0.16, 2.0, 0.6, g, false); e.rotation.z = sx * 0.6;
      const a = mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.5, 5), ant, sx * 0.1, 2.2, 0.62, g, false); a.rotation.z = sx * 0.4; const b = mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.22, 5), ant, sx * 0.17, 2.35, 0.72, g, false); b.rotation.x = 0.8; }
  } else if (kind === 'penguin') {
    mesh(new THREE.SphereGeometry(0.28, 10, 8), lam({ color: 0x1d1d26 }), 0, 0.42, 0, g).scale.set(1, 1.5, 0.95); mesh(new THREE.SphereGeometry(0.22, 10, 8), lam({ color: 0xf6f4ee }), 0, 0.4, 0.1, g, false).scale.set(0.9, 1.4, 0.8);
    mesh(new THREE.SphereGeometry(0.17, 10, 8), lam({ color: 0x1d1d26 }), 0, 0.9, 0.02, g); const bk = mesh(new THREE.ConeGeometry(0.05, 0.14, 6), lam({ color: 0xf0a020 }), 0, 0.88, 0.2, g, false); bk.rotation.x = Math.PI / 2;
    for (const sx of [-1, 1]) { const w = mesh(new THREE.SphereGeometry(0.12, 8, 6), lam({ color: 0x1d1d26 }), sx * 0.27, 0.45, 0, g, false); w.scale.set(0.25, 1.2, 0.6); w.rotation.z = sx * 0.3; }
  } else if (kind === 'lion') {
    const fur = lam({ color: 0xd8a04a }), mane = lam({ color: 0x9a5a22 });
    legs4(g, 0.28, 0.55, 0.7, 0.1, fur); mesh(new THREE.BoxGeometry(0.75, 0.7, 1.5), fur, 0, 1.0, 0, g);
    mesh(new THREE.SphereGeometry(0.62, 12, 10), mane, 0, 1.45, 0.75, g); mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), fur, 0, 1.4, 1.1, g); mesh(new THREE.BoxGeometry(0.26, 0.18, 0.2), lam({ color: 0xe8c890 }), 0, 1.28, 1.38, g, false);
    const t = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 5), fur, 0, 1.1, -0.95, g, false); t.rotation.x = -0.9; mesh(new THREE.SphereGeometry(0.09, 6, 5), mane, 0, 0.85, -1.3, g, false);
  } else if (kind === 'bike') {
    const fr = lam({ color: pick([0xe0483a, 0x3b7bd6, 0x3d8a4a, 0xf5c842]) }), blk = lam({ color: 0x222222 });
    for (const zz of [-0.5, 0.5]) mesh(new THREE.TorusGeometry(0.33, 0.035, 5, 16), blk, 0, 0.35, zz, g).rotation.y = Math.PI / 2;
    const a = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 5), fr, 0, 0.55, 0, g); a.rotation.x = Math.PI / 2; const b = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 5), fr, 0, 0.5, -0.12, g); b.rotation.x = 0.5;
    mesh(new THREE.BoxGeometry(0.12, 0.05, 0.22), blk, 0, 0.8, -0.25, g); mesh(new THREE.BoxGeometry(0.5, 0.04, 0.04), blk, 0, 0.85, 0.45, g);
  } else if (kind === 'lantern') {
    mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 6), lam({ color: 0x2a2a30 }), 0, 1.1, 0, g); mesh(new THREE.BoxGeometry(0.3, 0.38, 0.3), new THREE.MeshBasicMaterial({ color: 0xffc46a }), 0, 2.35, 0, g, false);
    mesh(new THREE.ConeGeometry(0.26, 0.22, 4), lam({ color: 0x2a2a30 }), 0, 2.65, 0, g).rotation.y = Math.PI / 4;
  } else if (kind === 'campfire') {
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; mesh(new THREE.DodecahedronGeometry(0.2, 0), lam({ color: 0x8a8680 }), Math.cos(a) * 0.6, 0.12, Math.sin(a) * 0.6, g); }
    for (let k = 0; k < 3; k++) { const l = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 6), lam({ color: 0x5d4330 }), 0, 0.15, 0, g); l.rotation.set(Math.PI / 2, k * 1.05, 0); }
    const fl = []; for (const [c, h, s2] of [[0xff8a20, 0.7, 0.28], [0xffd040, 0.45, 0.16]]) { const f = mesh(new THREE.ConeGeometry(s2, h, 7), new THREE.MeshBasicMaterial({ color: c }), 0, 0.2 + h / 2, 0, g, false); fl.push(f); }
    AMB0.push((dt, t) => fl.forEach((f, i) => { f.scale.set(1, 0.8 + Math.sin(t * 13 + i * 2) * 0.2, 1); f.rotation.y = t * (i ? -3 : 2); }));
    for (const sx of [-1, 1]) { const b = mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 8), lam({ color: 0x6a4a34 }), sx * 1.6, 0.2, 0.3, g); b.rotation.z = Math.PI / 2; b.rotation.y = sx * 0.4; }
  } else if (kind === 'tent') {
    const col = lam({ color: pick([0xe0702e, 0x3d8a4a, 0x3b7bd6]) }); const r = gableRoof(2.4, 1.7, 2.8, col); g.add(r);
    mesh(new THREE.BoxGeometry(0.9, 1.2, 0.05), lam({ color: 0x2a2a2a }), 0, 0.55, 1.41, g, false);
  } else if (kind === 'smoke') {   // a column of smoke puffs that rise and fade
    const puffs = []; for (let k = 0; k < 6; k++) { const m = mesh(new THREE.SphereGeometry(0.4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd8d4cc, transparent: true, opacity: 0.6, depthWrite: false }), 0, 0, 0, g, false); m.userData.noOutline = true; puffs.push(m); }
    AMB0.push((dt, t) => puffs.forEach((m, i) => { const u = (t * 0.25 + i / 6) % 1; m.position.set(Math.sin(u * 4 + i) * 0.3 + u * 1.2, u * 5, 0); m.scale.setScalar(0.5 + u * 1.6); m.material.opacity = 0.6 * (1 - u); }));
  }
  return g;
}
function makeSign(text, w, h, bg, fg) {
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const x2 = c.getContext('2d');
  x2.fillStyle = bg; x2.fillRect(0, 0, c.width, c.height); x2.fillStyle = fg; x2.font = `bold ${Math.round(c.height * 0.62)}px sans-serif`; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText(text, c.width / 2, c.height / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}
// the farm: windmill, chicken coop, a pumpkin patch with a scarecrow and a hay wagon
if (LOC.around === 'farm') {
  const wood = lam({ color: 0x9a6a3e }), white = lam({ color: 0xf4efe4 }), red = lam({ color: 0xb8352a }), BZ = -PB - 14;
  { const g = new THREE.Group(); g.position.set(PA + 22, 0, -PB - 20); scene.add(g);
    mesh(new THREE.CylinderGeometry(2.0, 3.0, 10, 8), white, 0, 5, 0, g); mesh(new THREE.ConeGeometry(2.4, 2.6, 8), lam({ color: 0x4a4a52 }), 0, 11.3, 0, g);
    mesh(new THREE.BoxGeometry(1.2, 2, 0.1), lam({ color: 0x3d8a4a }), 0, 1, 2.75, g, false);
    const hub = new THREE.Group(); hub.position.set(0, 9.6, 2.4); g.add(hub);
    for (let k = 0; k < 4; k++) { const arm = new THREE.Group(); arm.rotation.z = k * Math.PI / 2; hub.add(arm); mesh(new THREE.BoxGeometry(0.25, 6, 0.12), wood, 0, 3, 0, arm); mesh(new THREE.BoxGeometry(1.3, 4.6, 0.06), lam({ color: 0xe8dcc0 }), 0.7, 3.6, 0.05, arm, false); }
    AMB0.push(dt => { hub.rotation.z -= dt * 0.7; });
  }
  { const g = new THREE.Group(); g.position.set(-PA - 3.5, 0, -PB - 7.5); g.rotation.y = 0.3; scene.add(g);   // chicken coop with a run
    legs4(g, 1.1, 0.8, 0.8, 0.08, wood); mesh(new THREE.BoxGeometry(2.6, 1.4, 2.0), red, 0, 1.5, 0, g); const rf = gableRoof(3.0, 1.0, 2.4, lam({ color: 0x5a4a42 })); rf.rotation.y = Math.PI / 2; rf.position.y = 2.2; g.add(rf);
    const ramp = mesh(new THREE.BoxGeometry(0.5, 0.05, 1.4), wood, 0.6, 0.45, 1.5, g); ramp.rotation.x = 0.55; mesh(new THREE.BoxGeometry(0.5, 0.55, 0.05), lam({ color: 0x2a1a10 }), 0.6, 1.2, 1.01, g, false);
    railFence(-PA - 6.5, -PB - 4, -PA - 6.5, -PB - 2, wood);
  }
  for (let k = 0; k < 14; k++) { const x = -PA - 30 + (k % 5) * 1.6 + srand() * 0.4, z = 9 + Math.floor(k / 5) * 1.8 + srand() * 0.4, s = 0.9 + srand() * 0.6;   // pumpkin patch
    const p = mesh(new THREE.SphereGeometry(0.4 * s, 12, 8), lam({ color: 0xe8782a }), x, 0.32 * s, z); p.scale.y = 0.75; mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.15, 5), lam({ color: 0x4a6e30 }), x, 0.6 * s, z, scene, false); }
  { const g = new THREE.Group(); g.position.set(-PA - 26, 0, 11); scene.add(g);   // scarecrow
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), wood, 0, 1.3, 0, g); const arm = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 6), wood, 0, 1.9, 0, g); arm.rotation.z = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.8, 0.9, 0.35), lam({ color: 0x5a7ab8 }), 0, 1.75, 0, g); mesh(new THREE.BoxGeometry(1.8, 0.28, 0.3), lam({ color: 0xc8463a }), 0, 1.98, 0, g);
    mesh(new THREE.SphereGeometry(0.3, 10, 8), lam({ color: 0xe8d6a0 }), 0, 2.5, 0, g); mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 12), lam({ color: 0xd6b85a }), 0, 2.72, 0, g); mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.3, 10), lam({ color: 0xd6b85a }), 0, 2.88, 0, g);
  }
  { const g = new THREE.Group(); g.position.set(4, 0, BZ + 5.5); g.rotation.y = -0.4; scene.add(g);   // hay wagon
    mesh(new THREE.BoxGeometry(2.4, 0.2, 3.6), wood, 0, 0.9, 0, g); for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.1, 0.5, 3.6), wood, sx * 1.15, 1.25, 0, g);
    for (const sx of [-1, 1]) for (const sz of [-1.2, 1.2]) mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.15, 14), lam({ color: 0x5a3a22 }), sx * 1.25, 0.5, sz, g).rotation.z = Math.PI / 2;
    for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(1.0, 0.6, 1.5), lam({ color: 0xe0c060 }), (k % 2 - 0.5) * 1.05, 1.35 + (k > 1 ? 0.6 : 0), (k > 1 ? 0 : (k - 0.5) * 1.6) * 0.5, g);
    const shaft = mesh(new THREE.BoxGeometry(0.1, 0.1, 2), wood, 0, 0.7, 2.6, g); shaft.rotation.x = 0.2;
  }
}
// the zoo: an entrance with a sign, a ticket booth, a balloon seller, penguins and a lion on a rock
if (LOC.around === 'zoo') {
  const OUTZ = INNER.hz + ROAD_W + OUTER_W, stone = lam({ color: 0xb8ae9c }), green = lam({ color: 0x3d8a4a });
  { const g = new THREE.Group(); g.position.set(0, 0, OUTZ + 2); scene.add(g);
    for (const sx of [-1, 1]) { mesh(new THREE.BoxGeometry(1.4, 6, 1.4), stone, sx * 4, 3, 0, g); mesh(new THREE.SphereGeometry(0.6, 10, 8), green, sx * 4, 6.5, 0, g); }
    mesh(new THREE.BoxGeometry(9.4, 1.6, 0.6), green, 0, 5.4, 0, g); const s = makeSign('ZOO', 6, 1.2, '#f5c842', '#2f3b2a'); s.position.set(0, 5.4, -0.32); s.rotation.y = Math.PI; g.add(s);
    const tb = new THREE.Group(); tb.position.set(7.5, 0, 0.5); g.add(tb); mesh(new THREE.BoxGeometry(2.4, 2.6, 2), lam({ color: 0xe0702e }), 0, 1.3, 0, tb); mesh(new THREE.BoxGeometry(2.8, 0.3, 2.4), lam({ color: 0xf4efe4 }), 0, 2.75, 0, tb);
    mesh(new THREE.BoxGeometry(1.4, 0.9, 0.05), lam({ color: 0x2f3b46 }), 0, 1.6, -1.01, tb, false); const tk = makeSign('TICKETS', 2.2, 0.5, '#f4efe4', '#b8352a'); tk.position.set(0, 2.3, -1.02); tk.rotation.y = Math.PI; tb.add(tk);
  }
  { const g = new THREE.Group(); g.position.set(-9, 0, OUTZ - 1); scene.add(g);   // balloon seller
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 5), lam({ color: 0x555555 }), 0, 1.3, 0, g);
    const bl = []; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28, b = mesh(new THREE.SphereGeometry(0.32, 10, 8), lam({ color: [0xe0483a, 0xf5c842, 0x3b7bd6, 0x4aa85a, 0xd65ab8, 0xf06a1e, 0x8a4ad6][k] }), Math.cos(a) * 0.55, 3.5 + (k % 3) * 0.3, Math.sin(a) * 0.55, g); b.scale.y = 1.2; bl.push(b);
      const str = mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.1, 3), lam({ color: 0xeeeeee }), Math.cos(a) * 0.27, 2.9, Math.sin(a) * 0.27, g, false); str.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); }
    AMB0.push((dt, t) => bl.forEach((b, i) => { b.position.y = 3.5 + (i % 3) * 0.3 + Math.sin(t * 1.5 + i) * 0.08; }));
    const man = new THREE.Group(); man.position.set(0.5, 0, 0.4); g.add(man); for (const sx of [-1, 1]) mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 6), lam({ color: 0x34558a }), sx * 0.12, 0.4, 0, man);
    mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.75, 10), lam({ color: 0xe0483a }), 0, 1.15, 0, man); mesh(new THREE.SphereGeometry(0.2, 10, 8), lam({ color: 0xf2c29b }), 0, 1.75, 0, man); mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10), lam({ color: 0xf4efe4 }), 0, 1.95, 0, man);
  }
  { const x = -PA - 14, z = -PB - 11, pool = new THREE.Mesh(new THREE.CircleGeometry(4, 28), tm({ color: 0x6ab8d8 })); pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.05, z); scene.add(pool);   // penguins
    mesh(new THREE.TorusGeometry(4, 0.35, 6, 28), lam({ color: 0xf4f4f0 }), x, 0.1, z).rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(3, 1.2, 2.4), lam({ color: 0xf4f4f0 }), x + 2.2, 0.6, z - 2.6); for (let k = 0; k < 6; k++) deco2('penguin', x + 1 + (k % 3) * 0.8 + srand() * 0.3, z - 2.4 + Math.floor(k / 3) * 0.7, srand() * 2 - 1).position.y = k < 3 ? 1.2 : 0.1;
  }
  { const x = PA + 14, z = -PB - 11, rk = lam({ color: 0xb89a6a });   // the lion rock
    for (const [dx, dz, s] of [[0, 0, 2.4], [1.8, 1, 1.6], [-1.6, 1.2, 1.4]]) mesh(new THREE.DodecahedronGeometry(s, 0), rk, x + dx, s * 0.55, z + dz).rotation.set(0.3, dx, 0.2);
    deco2('lion', x, z - 0.2, 0.5, 1).position.y = 2.1; deco('tree', x + 3.5, z - 3);
  }
}
// the zoo plaza in front of the park: hippos, an aviary, an ice-cream kiosk, trees, benches, lamps and visitors strolling about
if (LOC.around === 'zoo') {
  const IZ = INNER.hz, IX = INNER.hx, trunk = lam({ color: 0x6a4a34 }), planter = lam({ color: 0xb8ae9c }), crowns = [0xd18a32, 0xc74a2c, 0xa3ab42, 0xe0702e, 0x6a9a3a].map(c => tm({ color: c }));
  const tree = (x, z, s = 1) => { mesh(new THREE.CylinderGeometry(0.9 * s, 0.9 * s, 0.5, 12), planter, x, 0.25, z); mesh(new THREE.CylinderGeometry(0.15 * s, 0.22 * s, 2.4 * s, 8), trunk, x, 1.2 * s, z); mesh(new THREE.SphereGeometry(1.4 * s, 12, 10), pick(crowns), x, 2.9 * s, z); };
  const bench = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const w = lam({ color: 0x9a6a3e }), ir = lam({ color: 0x2a2a2a });
    mesh(new THREE.BoxGeometry(1.8, 0.08, 0.5), w, 0, 0.45, 0, g); mesh(new THREE.BoxGeometry(1.8, 0.4, 0.06), w, 0, 0.75, -0.24, g); for (const sx of [-0.8, 0.8]) mesh(new THREE.BoxGeometry(0.06, 0.45, 0.5), ir, sx, 0.22, 0, g); };
  const lamp = (x, z) => { mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 6), lam({ color: 0x2f4a3a }), x, 1.6, z); mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c8 }), x, 3.3, z, scene, false); };
  // rows of trees, benches and lamps along the plaza (with a lane open to the gate)
  for (const z of [IZ + 3.2, IZ + 8.6]) for (let x = -13; x <= 13; x += 6.5) { if (Math.abs(x) < 4) continue; tree(x, z, 0.85 + srand() * 0.3); }
  for (const x of [-9.75, 9.75]) { bench(x, IZ + 3.2, Math.PI); bench(x, IZ + 8.6, 0); lamp(x - 2, IZ + 5.9); lamp(x + 2, IZ + 5.9); }
  // the hippo pool
  { const x = -IX - 1, z = IZ + 7, pool = new THREE.Mesh(new THREE.CircleGeometry(1, 32), tm({ color: 0x5a8a7a })); pool.scale.set(6.5, 3.6, 1); pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.16, z); scene.add(pool);
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; mesh(new THREE.DodecahedronGeometry(0.6 + srand() * 0.4, 0), lam({ color: 0x9a948a }), x + Math.cos(a) * 6.7, 0.3, z + Math.sin(a) * 3.8); }
    const grey = lam({ color: 0x8a7c88 }), pink = lam({ color: 0xd8a0a0 }), hips = [];
    for (const [dx, dz, s] of [[-2, 0.5, 1], [1.5, -0.6, 1.2], [3.5, 1, 0.7]]) { const g = new THREE.Group(); g.position.set(x + dx, 0, z + dz); g.scale.setScalar(s); g.rotation.y = srand() * 6; scene.add(g);
      mesh(new THREE.SphereGeometry(0.8, 12, 8), grey, 0, 0, 0, g).scale.set(1, 0.5, 1.5); mesh(new THREE.BoxGeometry(0.8, 0.45, 0.6), grey, 0, 0.25, 1.1, g); mesh(new THREE.BoxGeometry(0.7, 0.12, 0.3), pink, 0, 0.18, 1.3, g, false);
      for (const sx of [-1, 1]) { mesh(new THREE.SphereGeometry(0.08, 6, 5), lam({ color: 0x1d1d1d }), sx * 0.25, 0.5, 0.95, g, false); mesh(new THREE.SphereGeometry(0.1, 6, 5), grey, sx * 0.3, 0.55, 0.75, g, false); }
      hips.push(g); }
    AMB0.push((dt, t) => hips.forEach((g, i) => { g.position.y = -0.1 + Math.sin(t * 0.9 + i * 2) * 0.1; }));
    const s = makeSign('HIPPOS', 2, 0.5, '#3d8a4a', '#fff6e8'); s.position.set(x + 4, 1.4, z + 4.4); scene.add(s); mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 5), trunk, x + 4, 0.7, z + 4.35);
  }
  // the aviary: a dome of bars with colourful birds
  { const x = IX + 1.5, z = IZ + 7, bar = lam({ color: 0x3a4a3a });
    mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.3, 24), lam({ color: 0x8aa84e }), x, 0.15, z);
    for (let k = 0; k < 12; k++) { const r = mesh(new THREE.TorusGeometry(3.5, 0.04, 4, 32, Math.PI), bar, x, 0.3, z, scene, false); r.rotation.y = k * Math.PI / 12; }
    mesh(new THREE.TorusGeometry(3.5, 0.06, 4, 32), bar, x, 0.3, z, scene, false).rotation.x = Math.PI / 2;
    deco('tree', x, z, 0, 0.75); const birds = [];
    for (let k = 0; k < 7; k++) { const b = mesh(new THREE.SphereGeometry(0.18, 8, 6), lam({ color: [0xe0483a, 0x3b7bd6, 0xf5c842, 0x4aa85a, 0xd65ab8, 0xf06a1e, 0x40c0d0][k] }), x, 1.5, z, scene, false); b.scale.set(1, 0.8, 1.6); birds.push(b); }
    AMB0.push((dt, t) => birds.forEach((b, i) => { const a = t * (0.6 + i * 0.13) + i; b.position.set(x + Math.cos(a) * (1.4 + i % 3 * 0.6), 1.2 + i % 4 * 0.5 + Math.sin(t * 3 + i) * 0.15, z + Math.sin(a) * (1.4 + i % 3 * 0.6)); b.rotation.y = -a; }));
  }
  // an ice-cream kiosk
  { const g = new THREE.Group(); g.position.set(9.5, 0, IZ + 11.4); g.rotation.y = Math.PI; scene.add(g);
    mesh(new THREE.BoxGeometry(2.6, 2.2, 1.8), lam({ color: 0xf4efe4 }), 0, 1.1, 0, g); mesh(new THREE.BoxGeometry(3.2, 0.25, 2.4), lam({ color: 0xd65ab8 }), 0, 2.6, 0.2, g);
    for (let k = 0; k < 6; k++) mesh(new THREE.BoxGeometry(0.53, 0.35, 0.05), lam({ color: k % 2 ? 0xd65ab8 : 0xf4efe4 }), -1.33 + k * 0.53, 2.35, 1.42, g, false);
    const cone = mesh(new THREE.ConeGeometry(0.35, 1, 10), lam({ color: 0xd8a860 }), 0, 3.3, 0, g); cone.rotation.x = Math.PI; mesh(new THREE.SphereGeometry(0.42, 10, 8), lam({ color: 0xf0b8d0 }), 0, 3.9, 0, g);
    const s = makeSign('ICE CREAM', 2.4, 0.45, '#d65ab8', '#ffffff'); s.position.set(0, 1.7, 0.92); g.add(s);
  }
  // the entrance plaza is paved; a row of trees lines the promenade all the way round
  { const t = tileTex('#d6cdb8', 'rgba(90,80,70,0.14)'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 4);
    const pz = new THREE.Mesh(new THREE.PlaneGeometry(28, 15.5), tm({ map: t })); pz.rotation.x = -Math.PI / 2; pz.position.set(0, 0.035, IZ + 7.75); pz.receiveShadow = true; scene.add(pz); }
  { const prom = loopPath(rrect(IX + 5.6, IZ + 5.6, INNER.r + 5.6, 0.5)), skip = [[-21, IZ + 7, 8], [21, IZ + 7, 6], [-31, -PB - 11, 6], [31, -PB - 11, 6]];
    for (let d = 2; d < prom.len; d += 6.5) { const q = prom.at(d); if (q.z > IZ - 2 && Math.abs(q.x) < 17) continue; if (Math.abs(q.z) < 9 && Math.abs(q.x) > IX) continue; if (q.z < -IZ - 2 && Math.abs(q.x) < 22) continue;
      if (skip.some(([x, z, r]) => Math.hypot(q.x - x, q.z - z) < r)) continue; deco('tree', q.x, q.z, 0, 0.8 + srand() * 0.3); } }
  for (const [x, z, t] of [[-PA - 14 + 4.6, -PB - 11 + 3, 'PENGUINS'], [PA + 14 - 4.2, -PB - 11 + 3, 'LION'], [5.5, -PB - 13 - 4 + 5.4, 'MONKEYS']]) { const sg = makeSign(t, 2.2, 0.55, '#3d6a3a', '#fff6e8'); sg.position.set(x, 1.5, z); scene.add(sg); mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 5), trunk, x, 0.75, z - 0.05); }
  // visitors walking round the plaza, and a few standing at the hippos
  const walk = loopPath([[-11, IZ + 5.9], [11, IZ + 5.9], [11, IZ + 10.6], [-11, IZ + 10.6]]), shirts = [0xe0483a, 0x3b7bd6, 0xf5c842, 0x4aa85a, 0xd65ab8, 0xf06a1e, 0xf4efe4, 0x8a4ad6];
  const person = (kid) => { const g = new THREE.Group(), s = kid ? 0.65 : 1; scene.add(g); const legs = [];
    for (const sx of [-1, 1]) { const l = new THREE.Group(); l.position.set(sx * 0.12 * s, 0.8 * s, 0); g.add(l); mesh(new THREE.CylinderGeometry(0.09 * s, 0.08 * s, 0.8 * s, 6), lam({ color: pick([0x34558a, 0x3a3a3a, 0x8a6a4a]) }), 0, -0.4 * s, 0, l); legs.push(l); }
    mesh(new THREE.CylinderGeometry(0.24 * s, 0.22 * s, 0.75 * s, 10), lam({ color: pick(shirts) }), 0, 1.17 * s, 0, g); mesh(new THREE.SphereGeometry(0.19 * s, 10, 8), lam({ color: pick([0xf2c29b, 0xc68a5e, 0x8a5a3a, 0xf6d8b8]) }), 0, 1.75 * s, 0, g);
    if (srand() < 0.4) mesh(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.1, 10), lam({ color: pick(shirts) }), 0, 1.92 * s, 0, g);
    if (kid && srand() < 0.6) { mesh(new THREE.CylinderGeometry(0.005, 0.005, 1.4, 3), lam({ color: 0xeeeeee }), 0.25, 1.6, 0, g, false); mesh(new THREE.SphereGeometry(0.25, 8, 6), lam({ color: pick(shirts) }), 0.25, 2.4, 0, g).scale.y = 1.2; }
    return { g, legs }; };
  const people = [];
  for (let k = 0; k < 16; k++) { const p = person(srand() < 0.35); p.s = srand() * walk.len; p.v = (srand() < 0.5 ? -1 : 1) * (0.9 + srand() * 0.5); p.off = (srand() - 0.5) * 1.6; people.push(p); }
  AMB0.push((dt, t) => { for (const p of people) { p.s += p.v * dt; const q = walk.at(p.s), sg = Math.sign(p.v); p.g.position.set(q.x - q.tz * p.off, 0, q.z + q.tx * p.off); p.g.rotation.y = Math.atan2(q.tx * sg, q.tz * sg);
    const sw = Math.sin(t * 7 * Math.abs(p.v) + p.off * 5) * 0.5; p.legs[0].rotation.x = sw; p.legs[1].rotation.x = -sw; } });
  for (const [x, z, ry] of [[-IX + 6.3, IZ + 6.5, -1.4], [-IX + 6.6, IZ + 7.4, -1.7], [-IX - 1, IZ + 11.6, Math.PI], [IX - 2.9, IZ + 6.8, 1.5], [IX - 2.7, IZ + 7.7, 1.7]]) { const p = person(srand() < 0.5); p.g.position.set(x, 0, z); p.g.rotation.y = ry + Math.PI; }
}
// houses: wheelie bins, bikes, trampolines and washing lines in the gardens
if (LOC.around === 'houses') {
  const OUT = INNER.hx + ROAD_W + OUTER_W + 2, OUTZ = INNER.hz + ROAD_W + OUTER_W + 2;
  const binC = [0x3a6a3a, 0x3a4a6a, 0x5a5a5a, 0x6a4a2a].map(c => lam({ color: c }));
  const spots = [];
  for (let x = -OUT - 14; x < OUT + 14; x += 8 + srand() * 4) spots.push([x, -OUTZ - 0.8, 0], [-x, OUTZ + 0.8, Math.PI]);
  for (let z = -OUTZ + 4; z < OUTZ - 4; z += 9 + srand() * 4) spots.push([-OUT - 0.8, -z, Math.PI / 2], [OUT + 0.8, z, -Math.PI / 2]);
  for (const [x, z, ry] of spots) {
    if (LOC.school && z < 0 && Math.abs(x) < 26) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const r = srand();
    if (r < 0.55) { const m = pick(binC); for (const dx of r < 0.25 ? [0] : [0, 0.75]) { mesh(new THREE.BoxGeometry(0.62, 1.0, 0.66), m, dx, 0.5, 0, g); mesh(new THREE.BoxGeometry(0.68, 0.08, 0.72), m, dx, 1.04, 0.02, g); } }
    else if (r < 0.8) { const b = deco2('bike', 0, 0, Math.PI / 2 + 0.2); scene.remove(b); g.add(b); }
    else { mesh(new THREE.BoxGeometry(0.1, 1.2, 0.1), lam({ color: 0xf4efe4 }), 0, 0.6, 0, g); mesh(new THREE.BoxGeometry(0.5, 0.35, 0.3), lam({ color: pick([0xe0483a, 0x2a4a6b, 0x3d8a4a]) }), 0, 1.3, 0, g); }   // a letterbox
  }
  // back gardens between the rows (only on the far side, where you can see them)
  for (let x = -OUT - 10; x < OUT + 10; x += 7 + srand() * 5) {
    if (LOC.school && Math.abs(x) < 26) continue;
    const z = -OUTZ - 7 - 3.5, r = srand();
    if (r < 0.4) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);   // trampoline
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 5), lam({ color: 0x888888 }), Math.cos(a) * 1.3, 0.35, Math.sin(a) * 1.3, g); }
      mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.05, 20), lam({ color: 0x1d1d1d }), 0, 0.72, 0, g); mesh(new THREE.TorusGeometry(1.35, 0.1, 5, 24), lam({ color: 0x3b7bd6 }), 0, 0.74, 0, g).rotation.x = Math.PI / 2;
    } else if (r < 0.75) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = srand() - 0.5; scene.add(g);   // washing line
      for (const sx of [-1.8, 1.8]) mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 5), lam({ color: 0x888888 }), sx, 0.95, 0, g);
      mesh(new THREE.BoxGeometry(3.6, 0.02, 0.02), lam({ color: 0xeeeeee }), 0, 1.85, 0, g, false);
      for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.55, 0.6 + srand() * 0.3, 0.03), lam({ color: pick([0xe0483a, 0xf5c842, 0x3b7bd6, 0xf4efe4, 0x4aa85a, 0xd65ab8]) }), -1.3 + k * 0.85, 1.5, 0, g);
    } else { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);   // a little garden shed
      mesh(new THREE.BoxGeometry(2, 1.8, 1.6), lam({ color: pick([0x6a8a5a, 0x9a6a3e, 0x5a6a8a]) }), 0, 0.9, 0, g); const rf = gableRoof(2.3, 0.7, 1.9, lam({ color: 0x4a4a52 })); rf.rotation.y = Math.PI / 2; rf.position.y = 1.8; g.add(rf); }
  }
  if (LOC.school) for (let k = 0; k < 6; k++) deco2('bike', -14 + k * 0.7, -OUTZ + 1.4, 0.05 * k);   // the bike rack in front of the school
}
// the old estate: a manor house behind the wall, with a gardener's shed
if (LOC.icon === 'ruin') {
  const g = new THREE.Group(); g.position.set(0, 0, -INNER.hz - 17); scene.add(g);
  const wallM = lam({ color: 0xd8c8a8 }), roofM = lam({ color: 0x4a4a52 }), winM = lam({ color: 0x2f3b46 }), trimM = lam({ color: 0xf4efe4 });
  mesh(new THREE.BoxGeometry(22, 8, 9), wallM, 0, 4, 0, g); const rf = gableRoof(10, 3.5, 22.6, roofM); rf.rotation.y = Math.PI / 2; rf.position.y = 8; g.add(rf);
  for (const sx of [-1, 1]) { mesh(new THREE.BoxGeometry(6, 10, 10), wallM, sx * 13, 5, 0.5, g); const r2 = gableRoof(11, 3.5, 6.6, roofM); r2.position.set(sx * 13, 10, 0.5); g.add(r2); mesh(new THREE.BoxGeometry(1, 3, 1), lam({ color: 0x8e4a35 }), sx * 13, 13, -1, g); }
  for (let f = 0; f < 2; f++) for (let x = -14; x <= 14; x += 2.6) { if (Math.abs(x) < 2) continue; mesh(new THREE.BoxGeometry(1.3, 1.9, 0.1), trimM, x, 2.2 + f * 4, 5.02 + (Math.abs(x) > 9 ? 0.5 : 0), g, false); mesh(new THREE.BoxGeometry(1.0, 1.6, 0.12), winM, x, 2.2 + f * 4, 5.04 + (Math.abs(x) > 9 ? 0.5 : 0), g, false); }
  for (const sx of [-2.5, -1, 1, 2.5]) mesh(new THREE.CylinderGeometry(0.3, 0.35, 6, 10), trimM, sx, 3, 5.6, g);
  mesh(new THREE.BoxGeometry(6.4, 0.6, 1.6), trimM, 0, 6.2, 5.4, g); const ped = gableRoof(6.6, 1.4, 1.6, trimM); ped.position.set(0, 6.5, 5.4); g.add(ped);
  mesh(new THREE.BoxGeometry(1.8, 3, 0.1), lam({ color: 0x3a2414 }), 0, 1.5, 5.05, g, false);
  for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(6 - k * 0.6, 0.18, 1), trimM, 0, 0.09 + k * 0.18, 6.8 - k * 0.5, g);
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const t = mesh(new THREE.ConeGeometry(0.7, 2.4, 10), lam({ color: 0x3e6a32 }), sx * (5 + k * 3), 1.2, 7.5, g); mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.4, 10), lam({ color: 0xb8ae9c }), sx * (5 + k * 3), 0.2, 7.5, g); }
  const sh = new THREE.Group(); sh.position.set(-INNER.hx - 6, 0, -INNER.hz - 3); sh.rotation.y = 0.5; scene.add(sh);
  mesh(new THREE.BoxGeometry(3, 2.4, 2.4), lam({ color: 0x7a5a3a }), 0, 1.2, 0, sh); const r3 = gableRoof(2.8, 1, 3.4, roofM); r3.rotation.y = Math.PI / 2; r3.position.y = 2.4; sh.add(r3);
  const wb = new THREE.Group(); wb.position.set(1.4, 0, 2); sh.add(wb); mesh(new THREE.BoxGeometry(0.8, 0.35, 1.1), lam({ color: 0x3d8a4a }), 0, 0.5, 0, wb); mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 10), lam({ color: 0x222222 }), 0, 0.2, 0.6, wb).rotation.z = Math.PI / 2;
  for (let k = 0; k < 3; k++) mesh(new THREE.SphereGeometry(0.2, 6, 5), tm({ color: pick([0xd18a32, 0xc74a2c, 0xeab040]) }), (k - 1) * 0.2, 0.75, (k - 1) * 0.25, wb, false);
}
// the forest: a cabin with smoke from the chimney, a camp with tents and a fire, a hunting stand, deer
if (LOC.icon === 'tree') {
  const OUT = INNER.hx + 3.5, OUTZ = INNER.hz + 3.5, wood = lam({ color: 0x7a5232 }), dark = lam({ color: 0x5a3a22 });
  { const g = new THREE.Group(); g.position.set(-OUT - 5, 0, -OUTZ - 3); g.rotation.y = 0.5; scene.add(g);
    for (let k = 0; k < 9; k++) for (const [w, d, x, z] of [[6, 0.4, 0, 2.2], [6, 0.4, 0, -2.2], [0.4, 4.8, 3, 0], [0.4, 4.8, -3, 0]]) { const l = mesh(new THREE.CylinderGeometry(0.2, 0.2, Math.max(w, d) + 0.4, 7), k % 2 ? wood : dark, x, 0.2 + k * 0.36, z, g); l.rotation.set(w > d ? 0 : Math.PI / 2, 0, w > d ? Math.PI / 2 : 0); }
    const rf = gableRoof(5.6, 2.2, 7, lam({ color: 0x4a3a32 })); rf.rotation.y = Math.PI / 2; rf.position.y = 3.3; g.add(rf);
    mesh(new THREE.BoxGeometry(1.1, 1.8, 0.1), lam({ color: 0x3a2414 }), 0.8, 0.9, 2.45, g, false); mesh(new THREE.BoxGeometry(0.9, 0.8, 0.1), new THREE.MeshBasicMaterial({ color: 0xffc46a }), -1.6, 1.8, 2.45, g, false);
    mesh(new THREE.BoxGeometry(0.8, 2.6, 0.8), lam({ color: 0x8a8680 }), 2, 4.2, -1, g); deco2('smoke', 0, 0, 0).position.set(-OUT - 5 + Math.cos(0.5) * 2 + Math.sin(0.5) * -1, 5.6, -OUTZ - 3 - Math.sin(0.5) * 2 + Math.cos(0.5) * -1);
    const st = mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), wood, 2.8, 0.3, 3.4, g); for (let k = 0; k < 5; k++) mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.9, 6), dark, -2.5 + (k % 3) * 0.3, 0.15 + Math.floor(k / 3) * 0.3, 3.4, g).rotation.z = Math.PI / 2;
  }
  { const cx = OUT + 5.5, cz = -OUTZ - 2; deco2('campfire', cx, cz); deco2('tent', cx - 2.8, cz - 2.4, 0.5); deco2('tent', cx + 2.6, cz - 2.2, -0.6); }
  { const g = new THREE.Group(); g.position.set(OUT + 2.6, 0, OUTZ * 0.3); g.rotation.y = -1.2; scene.add(g);   // hunting stand
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(new THREE.CylinderGeometry(0.1, 0.12, 4, 6), wood, sx * 0.8, 2, sz * 0.8, g);
    mesh(new THREE.BoxGeometry(2, 0.15, 2), wood, 0, 4, 0, g); mesh(new THREE.BoxGeometry(2, 0.9, 0.1), dark, 0, 4.5, 1, g); for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.1, 0.9, 2), dark, sx, 4.5, 0, g);
    mesh(new THREE.BoxGeometry(2.4, 0.12, 2.4), lam({ color: 0x4a3a32 }), 0, 5.8, 0, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 5), wood, sx * 0.9, 4.9, sz * 0.9, g, false);
    for (let k = 0; k < 7; k++) mesh(new THREE.BoxGeometry(0.7, 0.06, 0.08), wood, 0, 0.5 + k * 0.5, -1.3 - k * 0.06, g, false);
  }
  { const g = new THREE.Group(); g.position.set(-INNER.hx - 1.2, 0, INNER.hz * 0.2); scene.add(g);   // signpost
    mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 6), wood, 0, 1.2, 0, g);
    for (const [y, a, t] of [[2.0, 0.4, 'LAKE'], [1.6, -0.5, 'RECEPTION'], [1.2, 2.6, 'SHOWERS']]) { const b = new THREE.Group(); b.position.y = y; b.rotation.y = a; g.add(b); mesh(new THREE.BoxGeometry(1.1, 0.28, 0.05), lam({ color: 0xc8a06a }), 0.5, 0, 0, b); const s = makeSign(t, 0.95, 0.22, '#c8a06a', '#3a2414'); s.position.set(0.5, 0, 0.03); b.add(s); }
  }
  for (const [x, z, ry] of [[-OUT - 1, -OUTZ - 9, 0.6], [-OUT + 3, -OUTZ - 10, -0.4], [0, -OUTZ - 6.5, 2.4], [2.2, -OUTZ - 7.5, 1.4], [-OUT - 3, 5, 1.2]]) deco2('deer', x, z, ry, 0.9 + srand() * 0.2);
}
// the cemetery: a mausoleum and lanterns along the paths
if (LOC.icon === 'pumpkin') {
  const stone = lam({ color: 0x8a8690 }), dark = lam({ color: 0x4a4852 });
  { const g = new THREE.Group(); g.position.set(-INNER.hx - 7, 0, -INNER.hz * 0.4); g.rotation.y = Math.PI / 2; scene.add(g);
    mesh(new THREE.BoxGeometry(5, 0.4, 5.6), stone, 0, 0.2, 0, g); mesh(new THREE.BoxGeometry(4, 3.4, 4), stone, 0, 2.1, -0.4, g); const rf = gableRoof(4.8, 1.6, 4.8, dark); rf.position.set(0, 3.8, -0.4); g.add(rf);
    for (const sx of [-1.6, 1.6]) mesh(new THREE.CylinderGeometry(0.22, 0.25, 3.4, 10), lam({ color: 0xb8b4bc }), sx, 2.1, 2.0, g);
    mesh(new THREE.BoxGeometry(4.2, 0.4, 0.6), stone, 0, 3.95, 2.0, g); mesh(new THREE.BoxGeometry(1.5, 2.4, 0.1), lam({ color: 0x2a2a30 }), 0, 1.6, 1.62, g, false);
    const tag = makeSign('R.I.P.', 1.6, 0.4, '#8a8690', '#2a2a30'); tag.position.set(0, 3.1, 1.63); g.add(tag);
  }
  const lw = loopPath(rrect(INNER.hx + 1.6, INNER.hz + 1.6, INNER.r + 1.6, 0.5));
  for (let s = 3; s < lw.len; s += 11) { const p = lw.at(s); deco2('lantern', p.x, p.z); }
  for (let k = 0; k < 16; k++) { const x = (srand() * 2 - 1) * (INNER.hx + 12), z = -INNER.hz - 3 - srand() * 8; if (Math.abs(x - 3) < 7) continue;   // more old graves among the trees
    const t = mesh(new THREE.BoxGeometry(0.8, 1 + srand() * 0.5, 0.2), stone, x, 0.5, z); t.rotation.set((srand() - 0.5) * 0.3, (srand() - 0.5) * 0.4, (srand() - 0.5) * 0.3); }
}
// the church at the cemetery
if (LOC.church) {
  const g = new THREE.Group(); g.position.set(3, 0, -INNER.hz - 12); scene.add(g);
  const stoneM = lam({ color: 0x6e6a74 }), roofM = lam({ color: 0x2e2c36 }), glowM = new THREE.MeshBasicMaterial({ color: 0xffc46a });
  mesh(new THREE.BoxGeometry(9, 7, 16), stoneM, 0, 3.5, 0, g);
  const sh = new THREE.Shape(); sh.moveTo(-5, 0); sh.lineTo(5, 0); sh.lineTo(0, 5); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 16.6, bevelEnabled: false }); rg.translate(0, 0, -8.3); const roof = new THREE.Mesh(rg, roofM); roof.position.y = 7; roof.castShadow = true; g.add(roof);
  mesh(new THREE.BoxGeometry(4.6, 15, 4.6), stoneM, 0, 7.5, 9, g); const sp = mesh(new THREE.ConeGeometry(3.4, 9, 4), roofM, 0, 19.5, 9, g); sp.rotation.y = Math.PI / 4;
  mesh(new THREE.CylinderGeometry(1, 1, 0.1, 20), glowM, 0, 11.5, 11.33, g, false).rotation.x = Math.PI / 2;
  for (const z of [-5, -1.5, 2, 5.5]) for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.12, 2.6, 1.1), glowM, sx * 4.52, 3.8, z, g, false);
  mesh(new THREE.BoxGeometry(1.8, 3.2, 0.12), lam({ color: 0x3a2414 }), 0, 1.6, 11.33, g, false);
}
// night sky: a big moon
if (LOC.night) {
  const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf6f0d6, fog: false })); moon.position.set(-90, 95, -210); scene.add(moon);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 16), new THREE.MeshBasicMaterial({ color: 0x8090c0, transparent: true, opacity: 0.18, fog: false })); halo.position.copy(moon.position); scene.add(halo);
}
// the roof: a tall building in the middle of a city of towers
if (LOC.around === 'roof') {
  const Y0 = -40;
  const street = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), tm({ color: 0x55524e })); street.rotation.x = -Math.PI / 2; street.position.y = Y0; scene.add(street);
  const winTex = (base, win, lit) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = Math.random() < 0.15 ? lit : win; g.fillRect(x * 16 + 3, y * 16 + 3, 10, 10); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; };
  const STY = [['#5d7f99', '#86a8c1', '#ffe3a3'], ['#c9bba2', '#4f5d6a', '#ffe3a3'], ['#8a5a44', '#2f3b46', '#ffd98a'], ['#d8d4cc', '#5a7a94', '#ffe3a3'], ['#3e4a56', '#6f90aa', '#ffe9b0']].map(([b, w, l]) => winTex(b, w, l));
  const roofTop = lam({ color: 0x6a6a70 });
  let n = 0;
  for (let k = 0; k < 400 && n < 46; k++) {
    const a = srand() * Math.PI * 2, r = 34 + srand() * 70, x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r;
    if (z > 20 && Math.abs(x) < 30) continue;   // keep the view from the camera open
    const w = 8 + srand() * 9, d = 8 + srand() * 9, h = 20 + srand() * (r < 55 ? 75 : 50);
    const t = pick(STY).clone(); t.needsUpdate = true; t.repeat.set(w / 12, h / 12);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [lam({ map: t }), lam({ map: t }), roofTop, roofTop, lam({ map: t }), lam({ map: t })]);
    b.position.set(x, Y0 + h / 2, z); b.castShadow = h > 45; b.receiveShadow = true; scene.add(b); n++;
    if (srand() < 0.4) mesh(new THREE.CylinderGeometry(0.1, 0.1, 6, 6), lam({ color: 0x888888 }), x, Y0 + h + 3, z, scene, false);
  }
  // little things on the roof itself: vents and a stair house
  const ventM = lam({ color: 0xa8acb0 });
  const stair = mesh(new THREE.BoxGeometry(4, 2.8, 3), lam({ color: 0xc9c0b0 }), 0, -0.2 + 1.4, -PB - 6, scene); stair.visible = false;
}
// the harbour: water on three sides, warehouses and cranes on the land behind
if (LOC.around === 'harbour') {
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), tm({ color: 0x3f7d9a })); water.rotation.x = -Math.PI / 2; water.position.y = -0.7; scene.add(water);
  const foamM = new THREE.MeshBasicMaterial({ color: 0xe8f4fa, transparent: true, opacity: 0.6 });
  fountain.foam = [];
  for (let i = 0; i < 30; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(2 + srand() * 4, 0.25), foamM); f.rotation.x = -Math.PI / 2; const a = srand() * Math.PI, r = 26 + srand() * 40; f.position.set(Math.cos(a) * r * 1.3, -0.66, Math.sin(a) * r * 0.9); f.userData.p = srand() * 6; scene.add(f); fountain.foam.push(f); }
  const BZ = -PB * 0.55;   // the land behind the quay
  const land = new THREE.Mesh(new THREE.BoxGeometry(400, 1.6, 120), lam({ color: 0x8a8478 })); land.position.set(0, -0.8 + 0.001, BZ - 60); land.receiveShadow = true; scene.add(land);
  const lt = noiseTex('#9a958a', ['#8e897e', '#a6a196', '#878276'], 256, 2); lt.repeat.set(40, 12);
  const landTop = new THREE.Mesh(new THREE.PlaneGeometry(400, 120), tm({ map: lt })); landTop.rotation.x = -Math.PI / 2; landTop.position.set(0, 0.005, BZ - 60); landTop.receiveShadow = true; scene.add(landTop);
  const wallsM = [0xb0472e, 0x3f6e8a, 0xc9bba2, 0x6a7a5a].map(c => lam({ color: c })), roofM = lam({ color: 0x5a5e64 });
  for (let x = -70; x < 70; x += 17 + srand() * 4) {
    const w = 14, d = 14, h = 7 + srand() * 4, g = new THREE.Group(); g.position.set(x, 0, -PB - 14 - srand() * 4); scene.add(g);
    mesh(new THREE.BoxGeometry(w, h, d), pick(wallsM), 0, h / 2, 0, g); mesh(new THREE.BoxGeometry(w + 0.4, 0.4, d + 0.4), roofM, 0, h + 0.2, 0, g);
    mesh(new THREE.BoxGeometry(5, 5, 0.1), lam({ color: 0x4a4a4a }), 0, 2.5, d / 2 + 0.05, g, false);
  }
  // a row of autumn trees along the street behind the quay: that is where the leaves come from
  for (let x = -40; x <= 40; x += 6 + srand() * 3) {
    if (Math.abs(x) < 9) continue;
    const h = 2.6 + srand(), z = -PB - 6.5;
    mesh(new THREE.CylinderGeometry(0.2, 0.3, h, 8), lam({ color: 0x6a4a34 }), x, h / 2, z);
    mesh(new THREE.SphereGeometry(1.5 + srand() * 0.5, 12, 10), tm({ color: pick([0xd18a32, 0xc74a2c, 0xeab040, 0xe0702e]) }), x, h + 1.1, z);
  }
  // containers and two cranes
  const contM = [0xc8321e, 0x1f5d8a, 0x2f7a3c, 0xe0a030, 0x8a8f94].map(c => lam({ color: c }));
  for (let k = 0; k < 14; k++) { const x = (srand() < 0.5 ? -1 : 1) * (26 + srand() * 30), z = -PB - 2 + srand() * 6; for (let s2 = 0; s2 < 1 + (srand() * 3 | 0); s2++) mesh(new THREE.BoxGeometry(6, 2.5, 2.4), pick(contM), x, 1.25 + s2 * 2.5, z + (srand() - 0.5) * 0.2); }
  const craneM = lam({ color: 0xe0a030 });
  for (const cx of [-34, 30]) {
    const g = new THREE.Group(); g.position.set(cx, 0, -PB - 3); scene.add(g);
    for (const sx of [-3, 3]) for (const sz of [-2, 2]) mesh(new THREE.BoxGeometry(0.5, 20, 0.5), craneM, sx, 10, sz, g);
    mesh(new THREE.BoxGeometry(7, 1.2, 5), craneM, 0, 20, 0, g); mesh(new THREE.BoxGeometry(1.2, 1.2, 34), craneM, 0, 21, 10, g); mesh(new THREE.BoxGeometry(3, 2.5, 3), lam({ color: 0xf4efe4 }), 0, 22.6, -1, g);
  }
  // a boat moored off the quay and one further out
  for (const [x, z, s2, ry] of [[-6, PB + 9, 1, 0.1], [30, 45, 1.5, -0.4], [-45, 30, 1.2, 0.6]]) {
    const g = new THREE.Group(); g.position.set(x, -0.7, z); g.scale.setScalar(s2); g.rotation.y = ry; scene.add(g);
    mesh(new THREE.BoxGeometry(12, 1.6, 4), lam({ color: 0x2f4a6a }), 0, 0.5, 0, g); mesh(new THREE.BoxGeometry(12.2, 0.3, 4.2), lam({ color: 0xf4efe4 }), 0, 1.4, 0, g);
    mesh(new THREE.BoxGeometry(4, 2.4, 3), lam({ color: 0xf4efe4 }), -2, 2.7, 0, g); mesh(new THREE.BoxGeometry(0.2, 5, 0.2), lam({ color: 0x5a5e64 }), 1.5, 4, 0, g);
    mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.4, 12), lam({ color: 0xc8321e }), -2.5, 4.4, 0, g);
  }
}
function updateCars(dt) {
  for (const c of cars) {
    c.s += c.speed * c.dir * dt;
    const p = c.path.at(c.s);
    c.g.position.set(p.x, 0.03, p.z);
    c.g.rotation.y = Math.atan2(p.tx * c.dir, p.tz * c.dir);
  }
}

// ---------- obstacle grid for leaves ----------
const GX = 48, GZ = 36;
const cellOf = (x, z) => {
  let gx = Math.floor(x + GX / 2), gz = Math.floor(z + GZ / 2);
  gx = gx < 0 ? 0 : gx >= GX ? GX - 1 : gx; gz = gz < 0 ? 0 : gz >= GZ ? GZ - 1 : gz;
  return gz * GX + gx;
};
// the bin stands just as far from your tarp as from Hank's, and well away from both, so emptying there is a real trip for either of you
function placeBin() {
  let best = null, bs = 1e9;
  for (const [edge, pathGap, treeGap, obsGap] of [[2.6, 1.8, 3.2, 1.7], [2.0, 0.9, 2.2, 1.2]]) { if (bs < 2 - 13) break;
  for (let z = -PB; z <= PB; z += 0.5) for (let x = -PA; x <= PA; x += 0.5) {
    if (!insidePark(x, z, edge) || distToPath(x, z) < pathGap) continue;
    const d1 = Math.hypot(x - PILE_HOME.x, z - PILE_HOME.z), d2 = Math.hypot(x - PILE_ALT.x, z - PILE_ALT.z);
    if (Math.min(d1, d2) < PILE.r + 4) continue;
    if (obstacles.some(o => o !== BIN.obs && Math.hypot(x - o.x, z - o.z) < o.r + obsGap)) continue;
    if (trees.some(t => Math.hypot(x - t.x, z - t.z) < treeGap)) continue;
    const sc = Math.abs(d1 - d2) * 4 - Math.min(Math.min(d1, d2), 13) + Math.hypot(x - LOC.binPref[0], z - LOC.binPref[1]) * 0.05;
    if (sc < bs) { bs = sc; best = [x, z]; }
  } }
  if (best) {
    BIN.x = BIN.obs.x = best[0]; BIN.z = BIN.obs.z = best[1];
    BIN.group.position.x = BIN.x; BIN.group.position.z = BIN.z; BIN.group.rotation.y = 0.3;
    BIN.marker.position.set(BIN.x, GROUND_Y, BIN.z);
  }
}
placeBin();
const obsGrid = Array.from({ length: GX * GZ }, () => []);
for (const o of obstacles) {
  for (let x = Math.floor(o.x - o.r); x <= Math.floor(o.x + o.r); x++)
    for (let z = Math.floor(o.z - o.r); z <= Math.floor(o.z + o.r); z++) {
      const gx = x + GX / 2, gz = z + GZ / 2; if (gx >= 0 && gx < GX && gz >= 0 && gz < GZ) obsGrid[gz * GX + gx].push(o);
    }
}
// the same, a little wider, for leaves tucked against things (not the bin: that one moves and you walk up to it)
const tuckGrid = Array.from({ length: GX * GZ }, () => []);
for (const o of obstacles) {
  if (o === BIN.obs || o.h < 0.25) continue; const R = o.r + 0.35;
  for (let x = Math.floor(o.x - R); x <= Math.floor(o.x + R); x++) for (let z = Math.floor(o.z - R); z <= Math.floor(o.z + R); z++) { const gx = x + GX / 2, gz = z + GZ / 2; if (gx >= 0 && gx < GX && gz >= 0 && gz < GZ) tuckGrid[gz * GX + gx].push(o); }
}
function regridBin() { return;
  for (const c of obsGrid) { const k = c.indexOf(BIN.obs); if (k >= 0) c.splice(k, 1); }
  const o = BIN.obs; for (let x = Math.floor(o.x - o.r); x <= Math.floor(o.x + o.r); x++) for (let z = Math.floor(o.z - o.r); z <= Math.floor(o.z + o.r); z++) { const gx = x + GX / 2, gz = z + GZ / 2; if (gx >= 0 && gx < GX && gz >= 0 && gz < GZ) obsGrid[gz * GX + gx].push(o); }
}
const _pcart = { x: 0, z: 0 };
function pushCart(x, z, fx, fz, front, back, out) {
  for (let it = 0; it < 2; it++) for (const [o, r] of [[front, 0.55], [0, 0.7], [-back, 0.6]]) {
    const px = x + fx * o, pz = z + fz * o; pushOut(px, pz, r, _pcart); x += _pcart.x - px; z += _pcart.z - pz;
  }
  out.x = x; out.z = z;
}
function pushOut(x, z, rad, out, npc) {
  for (const o of obstacles) {
    if (npc && o.wall) continue;
    const dx = x - o.x, dz = z - o.z, rr = o.r * 0.8 + rad, d = Math.hypot(dx, dz);
    if (d < rr && d > 1e-4) { x = o.x + dx / d * rr; z = o.z + dz / d * rr; }
  }
  parkClamp(x, z, 1.35, out);   // stay out of the hedge, but still able to get behind leaves lying in front of it
}

