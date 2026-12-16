// ---------- park shape ----------
const parkR = th => 1 + WOB * (0.05 * Math.sin(3 * th + 0.7) + 0.035 * Math.sin(5 * th + 2.1) + 0.02 * Math.sin(2 * th + 4));
// a rounded "squircle" with a wobbly edge: organic, but it fills the block
const sqn = (c, s) => Math.pow(Math.abs(c) ** SHAPE_N + Math.abs(s) ** SHAPE_N, 1 / SHAPE_N);
function parkEdge(th) { const c = Math.cos(th), s = Math.sin(th), n = sqn(c, s), r = parkR(th); return [PA * c / n * r, PB * s / n * r]; }
const edgeReff = th => { const c = Math.cos(th), s = Math.sin(th); return Math.hypot(PA * c, PB * s) / sqn(c, s); };
// pull a point back inside the park, `inset` metres from the edge; returns true when it moved
function parkClamp(x, z, inset, out) {
  const nx = x / PA, nz = z / PB, q = sqn(nx, nz);
  if (q < 0.75) { out.x = x; out.z = z; return false; }
  const th = Math.atan2(nz, nx), lim = parkR(th) - inset / edgeReff(th);
  if (q <= lim) { out.x = x; out.z = z; return false; }
  const f = lim / q; out.x = x * f; out.z = z * f; return true;
}
const insidePark = (x, z, inset) => !parkClamp(x, z, inset, { x: 0, z: 0 });

// rounded rectangle polyline with even spacing (clockwise when seen from above)
function rrect(hx, hz, r, step = 0.5) {
  const pts = [];
  const line = (x0, z0, x1, z1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / step)); for (let i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]); };
  const arc = (cx, cz, a0) => { const n = Math.max(2, Math.round(r * Math.PI / 2 / step)); for (let i = 0; i < n; i++) { const a = a0 + (Math.PI / 2) * i / n; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } };
  line(-hx + r, -hz, hx - r, -hz); arc(hx - r, -hz + r, -Math.PI / 2);
  line(hx, -hz + r, hx, hz - r); arc(hx - r, hz - r, 0);
  line(hx - r, hz, -hx + r, hz); arc(-hx + r, hz - r, Math.PI / 2);
  line(-hx, hz - r, -hx, -hz + r); arc(-hx + r, -hz + r, Math.PI);
  return pts;
}
function loopPath(pts) {
  const cum = [0];
  for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const len = cum[pts.length];
  return {
    len, at(s) {
      s = ((s % len) + len) % len;
      let lo = 0, hi = pts.length; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
      const a = pts[lo], b = pts[(lo + 1) % pts.length], f = (s - cum[lo]) / (cum[lo + 1] - cum[lo] || 1);
      const tx = b[0] - a[0], tz = b[1] - a[1], tl = Math.hypot(tx, tz) || 1;
      return { x: a[0] + tx * f, z: a[1] + tz * f, tx: tx / tl, tz: tz / tl };
    }
  };
}
function shapeFrom(pts) { const s = new THREE.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); s.closePath(); return s; }

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.getElementById('game').appendChild(renderer.domElement);

const scene = new THREE.Scene();
{
  const c = document.createElement('canvas'); c.width = 2; c.height = 256; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; scene.background = tex;
  seasonHooks.push(() => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, SEAS.sky[0]); gr.addColorStop(0.55, SEAS.sky[1]); gr.addColorStop(1, SEAS.sky[2]);
    g.fillStyle = gr; g.fillRect(0, 0, 2, 256); tex.needsUpdate = true;
    scene.fog.color.set(SEAS.fog);
  });
}
scene.fog = new THREE.Fog(0xf1d2a2, 90, 280);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 700);
const hemi = new THREE.HemisphereLight(0xffe8c8, 0x4b5a35, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffc68a, 2.3);
sun.position.set(-75, 95, 40); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 42, bottom: -42, near: 20, far: 300 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun);
seasonHooks.push(() => { hemi.color.set(SEAS.hemi[0]); hemi.groundColor.set(SEAS.hemi[1]); hemi.intensity = SEAS.hemi[2]; sun.color.set(SEAS.sun[0]); sun.intensity = SEAS.sun[1]; });

// ---------- helpers ----------
function noiseTex(base, specks, size = 256, dot = 2) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < size * 18; i++) { g.fillStyle = specks[(Math.random() * specks.length) | 0]; g.fillRect(Math.random() * size, Math.random() * size, dot, dot); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function tileTex(base, line, size = 128, n = 4) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < 600; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.05)'; g.fillRect(Math.random() * size, Math.random() * size, 2, 2); }
  g.strokeStyle = line; g.lineWidth = 2; const s = size / n;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, size); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(size, i * s); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// one comic look for everything: toon shading (three flat light bands) plus ink outlines added at the end
const toonGrad = (() => { const t = new THREE.DataTexture(new Uint8Array([105, 185, 255]), 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
function tm(o = {}) { const { roughness, metalness, ...rest } = o; return new THREE.MeshToonMaterial({ gradientMap: toonGrad, ...rest }); }
const lam = (o) => tm(o);
const std = (color) => tm({ color });
const toon = (color) => tm({ color });
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  if (shadow) { m.castShadow = true; m.receiveShadow = true; }
  parent.add(m); return m;
}
function limb(len, r, mat, parent) {
  const g = new THREE.CapsuleGeometry(r, len, 6, 12); g.translate(0, -len / 2, 0);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; parent.add(m); return m;
}

// ink outlines: inverted hull, pushed out along smoothed normals by a constant number of pixels
const outlineCache = new Map();
function makeOutlineMat(transparent) {
  const m = new THREE.MeshBasicMaterial({ color: 0x2b2418, side: THREE.BackSide, transparent, opacity: 1 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute vec3 onormal;\n' + sh.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition = vec4( transformed, 1.0 );
      vec3 on = onormal;
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
        on = mat3( instanceMatrix ) * on;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      vec3 vn = normalize( normalMatrix * on );
      mvPosition.xyz += vn * 0.0021 * max( 2.5, -mvPosition.z );
      gl_Position = projectionMatrix * mvPosition;`);
  };
  return m;
}
const OUTLINE = makeOutlineMat(false);
function outlineNormals(geo) {
  if (geo.attributes.onormal) return;
  const pos = geo.attributes.position, nor = geo.attributes.normal, n = pos.count, map = new Map(), keys = new Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.round(pos.getX(i) * 500) + ',' + Math.round(pos.getY(i) * 500) + ',' + Math.round(pos.getZ(i) * 500);
    keys[i] = k; let a = map.get(k); if (!a) { a = [0, 0, 0]; map.set(k, a); }
    if (nor) { a[0] += nor.getX(i); a[1] += nor.getY(i); a[2] += nor.getZ(i); }
  }
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = map.get(keys[i]), l = Math.hypot(a[0], a[1], a[2]) || 1; out[i * 3] = a[0] / l; out[i * 3 + 1] = a[1] / l; out[i * 3 + 2] = a[2] / l; }
  geo.setAttribute('onormal', new THREE.BufferAttribute(out, 3));
}
function addOutlines(root) {
  const list = []; root.traverse(o => { if (o.isMesh && o.castShadow && !o.userData.noOutline) list.push(o); });
  for (const m of list) {
    outlineNormals(m.geometry);
    let mat = OUTLINE;
    if (!Array.isArray(m.material) && m.material.transparent) {
      mat = outlineCache.get(m.material); if (!mat) { mat = makeOutlineMat(true); outlineCache.set(m.material, mat); }
    }
    let o;
    if (m.isInstancedMesh) { o = new THREE.InstancedMesh(m.geometry, mat, m.count); o.instanceMatrix = m.instanceMatrix; o.count = m.count; o.frustumCulled = m.frustumCulled; }
    else o = new THREE.Mesh(m.geometry, mat);
    o.userData.noOutline = true; m.add(o);
  }
}
const obstacles = [];   // {x, z, r, h}
const keepOut = [];     // no trees here: {x, z, r}

