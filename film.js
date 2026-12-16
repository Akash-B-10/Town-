import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { WORDS, CHUNKS, ENV, AUDIO_DUR, LINES } from './data.js';
let T = 0;

const W = 720, H = 1280, V3 = THREE.Vector3, PI = Math.PI;
const out = document.getElementById('out'), octx = out.getContext('2d');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W * 1.5, H * 1.5); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, W / H, 0.05, 800);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- look ----------
const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([95, 165, 225, 255]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const mc = {}; const toon = c => mc[c] ??= new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
const oc = {};
function olMat(th) {
  if (oc[th]) return oc[th];
  const m = new THREE.MeshBasicMaterial({ color: 0x17181f, side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${th.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'ol' + th; return oc[th] = m;
}
function M(geo, c, th = 0.025, mat) {
  const m = new THREE.Mesh(geo, mat || toon(c)); m.castShadow = true; m.receiveShadow = true;
  if (th > 0) { const o = new THREE.Mesh(geo, olMat(th)); o.castShadow = false; o.userData.ol = true; m.add(o); }
  return m;
}
const RB = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002));
const SPH = (r, s = 18) => new THREE.SphereGeometry(r, s, Math.round(s * 0.75));
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// ---------- expressive 2D Roblox decal faces ----------
function drawFace(g, o, lidCol) {
  g.clearRect(0, 0, 256, 256);
  const ey = o.ey ?? 104, ex = o.ex ?? 50, k = o.k ?? 1;
  const eye = (x, s) => {
    const t = o.eyes ?? 'normal';
    g.fillStyle = '#16161c'; g.strokeStyle = '#16161c'; g.lineCap = 'round';
    if (t === 'happy') { g.lineWidth = 11 * k; g.beginPath(); g.arc(x, ey + 10, 18 * k, PI * 1.1, PI * 1.9); g.stroke(); return; }
    if (t === 'closed') { g.lineWidth = 10 * k; g.beginPath(); g.moveTo(x - 18 * k, ey); g.lineTo(x + 18 * k, ey); g.stroke(); return; }
    if (t === 'statue') { g.fillStyle = '#09090d'; g.beginPath(); g.ellipse(x, ey, 18 * k, 22 * k, 0, 0, 2 * PI); g.fill(); return; }
    if (t === 'panic') {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, 30 * k, 34 * k, 0, 0, 2 * PI); g.fill(); g.lineWidth = 6; g.stroke();
      const jx = (hash(T * 60 + s) - 0.5) * 6, jy = (hash(T * 60 + s + 9) - 0.5) * 6;
      g.fillStyle = '#16161c'; g.beginPath(); g.arc(x + jx, ey + jy, 6 * k, 0, 2 * PI); g.fill(); return;
    }
    if (t === 'wide') {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, 27 * k, 31 * k, 0, 0, 2 * PI); g.fill(); g.lineWidth = 5; g.stroke();
      g.fillStyle = '#16161c'; g.beginPath(); g.arc(x + (o.lx ?? 0) * 8, ey + (o.ly ?? 0) * 8, 11 * k, 0, 2 * PI); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + (o.lx ?? 0) * 8 + 4, ey + (o.ly ?? 0) * 8 - 4, 3.5 * k, 0, 2 * PI); g.fill(); return;
    }
    if (t === 'squint') {
      g.fillStyle = '#16161c'; g.beginPath(); g.ellipse(x + (o.lx ?? 0) * 5, ey + 2, 16 * k, 10 * k, 0, 0, 2 * PI); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, ey - 2, 3.5 * k, 0, 2 * PI); g.fill(); return;
    }
    g.beginPath(); g.ellipse(x + (o.lx ?? 0) * 5, ey + (o.ly ?? 0) * 5, 14 * k, 21 * k, 0, 0, 2 * PI); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + (o.lx ?? 0) * 5 + 4 * k, ey - 8 * k, 5 * k, 0, 2 * PI); g.fill();
    if (t === 'half') { g.fillStyle = lidCol; g.fillRect(x - 24 * k, ey - 30 * k, 48 * k, 28 * k); g.fillStyle = '#16161c'; g.fillRect(x - 20 * k, ey - 4 * k, 40 * k, 7 * k); }
  };
  eye(128 - ex, -1); eye(128 + ex, 1);
  const br = o.brow; g.strokeStyle = '#16161c'; g.lineWidth = 10 * k; g.lineCap = 'round';
  const by = ey - 42 * k;
  if (br) {
    for (const s of [-1, 1]) {
      const x = 128 + s * ex; let yi = 0, yo = 0;
      if (br === 'up') yi = yo = -12;
      if (br === 'angry') { yi = 12; yo = -6; }
      if (br === 'sad' || br === 'worried') { yi = -14; yo = 8; }
      if (br === 'flat') yi = yo = 6;
      g.beginPath(); g.moveTo(x - s * 20 * k, by + yi); g.lineTo(x + s * 20 * k, by + yo); g.stroke();
    }
  }
  if (o.blush) { g.fillStyle = 'rgba(255,110,130,0.55)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 72, ey + 40, 18, 10, 0, 0, 2 * PI); g.fill(); } }
  const my = o.my ?? 176, m = o.mouth ?? 'smile';
  g.fillStyle = '#3a1418'; g.strokeStyle = '#16161c'; g.lineWidth = 9 * k;
  if (m === 'smile') { g.beginPath(); g.arc(128, my - 22, 30 * k, PI * 0.2, PI * 0.8); g.stroke(); }
  if (m === 'smirk') { g.beginPath(); g.moveTo(128 - 22 * k, my + 4); g.quadraticCurveTo(128 + 6 * k, my + 6, 128 + 28 * k, my - 12); g.stroke(); }
  if (m === 'frown') { g.beginPath(); g.arc(128, my + 24, 28 * k, PI * 1.2, PI * 1.8); g.stroke(); }
  if (m === 'flat') { g.beginPath(); g.moveTo(128 - 26 * k, my); g.lineTo(128 + 26 * k, my); g.stroke(); }
  if (m === 'wavy') { g.beginPath(); for (let i = 0; i <= 6; i++) { const x = 128 - 30 * k + i * 10 * k, y = my + (i % 2 ? -6 : 6); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  if (m === 'o') { g.beginPath(); g.ellipse(128, my, 15 * k, 20 * k, 0, 0, 2 * PI); g.fill(); g.stroke(); }
  if (m === 'talk') { g.beginPath(); g.ellipse(128, my, 22 * k, 12 * k, 0, 0, 2 * PI); g.fill(); g.stroke(); }
  if (m === 'grin' || m === 'laugh' || m === 'open') {
    const hgt = m === 'grin' ? 20 : m === 'laugh' ? 40 : 32;
    g.beginPath(); g.moveTo(128 - 40 * k, my - 10); g.quadraticCurveTo(128, my - 16, 128 + 40 * k, my - 10); g.quadraticCurveTo(128 + 30 * k, my + hgt * k, 128, my + hgt * k); g.quadraticCurveTo(128 - 30 * k, my + hgt * k, 128 - 40 * k, my - 10); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(128 - 30 * k, my - 10, 60 * k, 9 * k);
    if (m !== 'grin') { g.fillStyle = '#e0606a'; g.beginPath(); g.ellipse(128, my + hgt * k - 9, 16 * k, 7 * k, 0, 0, 2 * PI); g.fill(); }
  }
  if (o.tear) { g.fillStyle = 'rgba(80,180,255,0.95)'; for (const s of [-1, 1]) { g.fillRect(128 + s * ex - 7, ey + 16, 14, 72); } }
  if (o.sweat) { g.fillStyle = '#7cc8ff'; g.strokeStyle = '#16161c'; g.lineWidth = 4; g.beginPath(); g.moveTo(208, 36); g.quadraticCurveTo(224, 70, 208, 78); g.quadraticCurveTo(192, 70, 208, 36); g.fill(); g.stroke(); }
}
function faceSlot(size, z, y = 0, lid = '#f1c27d') {
  const c = document.createElement('canvas'); c.width = c.height = 256; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), basic(0xffffff, { map: tex, transparent: true, alphaTest: 0.05 }));
  mesh.position.set(0, y, z);
  const set = (o = {}) => { drawFace(c.getContext('2d'), o, lid); tex.needsUpdate = true; };
  set(); return { mesh, set };
}

// ---------- characters ----------
const hex = c => '#' + c.toString(16).padStart(6, '0');
const ACT = [];
function human(o) {
  const skin = o.skin ?? 0xf1c27d, root = new THREE.Group(); root.name = o.name || 'npc';
  const hips = new THREE.Group(); hips.position.y = 1.05; root.add(hips);
  const legs = [];
  for (const s of [1, -1]) {
    const p = new THREE.Group(); p.position.set(0.25 * s, 0, 0); hips.add(p);
    const leg = M(RB(0.46, 1.0, 0.48, 0.1), o.pants); leg.position.y = -0.46; p.add(leg);
    const sh = M(RB(0.5, 0.2, 0.64, 0.08), o.shoe ?? 0x222228); sh.position.set(0, -0.95, 0.07); p.add(sh); legs.push(p);
  }
  const torso = new THREE.Group(); hips.add(torso);
  const body = M(RB(1.02, 1.0, 0.58, 0.14), o.shirt); body.position.y = 0.5; torso.add(body);
  if (o.sash) { const sa = M(RB(0.16, 1.2, 0.62, 0.04), o.sash, 0.015); sa.position.set(0, 0.5, 0.01); sa.rotation.z = 0.7; torso.add(sa); }
  const arms = [], hands = [];
  for (const s of [1, -1]) {
    const p = new THREE.Group(); p.position.set(0.74 * s, 0.9, 0); torso.add(p);
    const a = M(RB(0.42, 0.88, 0.44, 0.12), o.sleeve ?? o.shirt); a.position.y = -0.36; p.add(a);
    const h = M(RB(0.38, 0.26, 0.4, 0.1), skin); h.position.y = -0.9; p.add(h);
    const mk = new THREE.Group(); mk.position.y = -1.0; p.add(mk); arms.push(p); hands.push(mk);
  }
  const head = new THREE.Group(); head.position.y = 1.0; torso.add(head);
  const hm = M(RB(0.86, 0.82, 0.82, 0.22), skin); hm.position.y = 0.43; head.add(hm);
  const face = faceSlot(0.78, 0.418, 0.42, hex(skin)); head.add(face.mesh);
  const hair = o.hair ?? 0x4a2e1a, hs = o.hairStyle ?? 'messy';
  if (hs !== 'none') {
    const top = M(RB(0.94, 0.26, 0.9, 0.12), hair); top.position.set(0, 0.88, -0.02); head.add(top);
    const back = M(RB(0.94, 0.56, 0.24, 0.1), hair); back.position.set(0, 0.62, -0.36); head.add(back);
    if (hs === 'messy') for (let i = 0; i < 4; i++) { const f = M(RB(0.26, 0.22, 0.22, 0.08), hair); f.position.set(-0.33 + i * 0.22, 0.8, 0.36); f.rotation.z = (i - 1.5) * 0.15; head.add(f); }
    if (hs === 'slick') { const f = M(RB(0.94, 0.14, 0.3, 0.06), hair); f.position.set(0, 0.84, 0.3); head.add(f); }
    if (hs === 'long') { for (const s of [1, -1]) { const l = M(RB(0.2, 1.0, 0.5, 0.08), hair); l.position.set(0.47 * s, 0.32, -0.12); head.add(l); } const bk = M(RB(0.94, 1.1, 0.24, 0.1), hair); bk.position.set(0, 0.28, -0.38); head.add(bk); const fr = M(RB(0.94, 0.16, 0.24, 0.06), hair); fr.position.set(0, 0.8, 0.34); head.add(fr); }
    if (hs === 'bun') { const b = M(SPH(0.24), hair); b.position.set(0, 1.0, -0.3); head.add(b); const fr = M(RB(0.94, 0.16, 0.24, 0.06), hair); fr.position.set(0, 0.8, 0.34); head.add(fr); }
  }
  if (o.hat === 'top') {
    const hat = new THREE.Group();
    hat.add(M(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 20), 0x1d1d26));
    const cr = M(new THREE.CylinderGeometry(0.4, 0.42, 0.62, 20), 0x1d1d26); cr.position.y = 0.32; hat.add(cr);
    const bd = M(new THREE.CylinderGeometry(0.425, 0.425, 0.12, 20), 0xc0392b, 0); bd.position.y = 0.1; hat.add(bd);
    hat.position.y = 0.88; head.add(hat);
  }
  if (o.hat === 'alien') {
    // Signature Green Hat Kid lime-green three-eyed alien beanie with ear flaps & antenna
    const gh = new THREE.Group();
    const dome = M(RB(0.98, 0.44, 0.96, 0.2), 0x76e83a, 0.025); dome.position.set(0, 0.86, -0.02); gh.add(dome);
    const back = M(RB(0.96, 0.56, 0.26, 0.1), 0x76e83a, 0.02); back.position.set(0, 0.56, -0.38); gh.add(back);
    for (const s of [-1, 1]) {
      const ear = M(new THREE.ConeGeometry(0.14, 0.38, 10), 0x76e83a, 0.02);
      ear.position.set(s * 0.56, 0.98, 0.0); ear.rotation.z = -s * 0.65; gh.add(ear);
    }
    const stem = M(new THREE.CylinderGeometry(0.035, 0.04, 0.26, 8), 0x76e83a, 0.015); stem.position.set(0, 1.18, 0); gh.add(stem);
    const bulb = M(SPH(0.1, 12), 0x76e83a, 0.015); bulb.position.set(0, 1.33, 0); gh.add(bulb);
    for (const ex of [-0.22, 0, 0.22]) {
      const ew = new THREE.Mesh(SPH(0.1, 12), basic(0xffffff)); ew.position.set(ex, 0.9, 0.46); gh.add(ew);
      const ep = new THREE.Mesh(SPH(0.048, 10), basic(0x111116)); ep.position.set(ex, 0.9, 0.54); gh.add(ep);
    }
    head.add(gh);
  }
  const rig = { root, hips, torso, head, hm, arms, hands, legs, kind: 'human' };
  rig.pose = (p = {}) => {
    arms[0].rotation.set(p.aLx ?? 0, 0, p.aLz ?? 0.07); arms[1].rotation.set(p.aRx ?? 0, 0, -(p.aRz ?? 0.07));
    legs[0].rotation.set(p.lL ?? 0, 0, p.lLz ?? 0); legs[1].rotation.set(p.lR ?? 0, 0, -(p.lRz ?? 0));
    torso.rotation.set(p.tx ?? 0, p.ty ?? 0, p.tz ?? 0); head.rotation.set(p.hx ?? 0, p.hy ?? 0, p.hz ?? 0);
    hips.position.y = 1.05 + (p.y ?? 0);
  };
  const bs = hash(ACT.length + 11);
  rig.face = o2 => { o2 = { ...(o2 || {}) }; if ((!o2.eyes || o2.eyes === 'normal') && ((T * 0.45 + bs) % 1) < 0.045) o2.eyes = 'closed'; face.set(o2); };
  rig.pose(); ACT.push(rig); scene.add(root); return rig;
}

// ---------- sky & lighting ----------
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), basic(0xffffff, { side: THREE.BackSide, fog: false })); scene.add(sky);
const skyTex = {};
for (const [k, top, mid, bot] of [
  ['day', '#3e98e6', '#8fcaf2', '#e4f4fb'],
  ['gold', '#e9774a', '#f6a865', '#ffe2b0'],
  ['night', '#0a1226', '#162442', '#26385a'],
  ['storm', '#080c18', '#152036', '#24314a'],
  ['maze', '#04060c', '#090e1a', '#0f1624']
]) {
  skyTex[k] = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.45, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}
const hemi = new THREE.HemisphereLight(0xffffff, 0x806a50, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 120 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; scene.add(sun); scene.add(sun.target);
const flashLight3D = new THREE.PointLight(0xfff4c2, 0, 14, 1.4); scene.add(flashLight3D);
const blueGlow3D = new THREE.PointLight(0x38b6ff, 0, 10, 1.6); scene.add(blueGlow3D);

function mood(k) {
  sky.material.map = skyTex[k]; sky.material.needsUpdate = true;
  const L = {
    day:   [0xd6ecff, 0x7c8a5a, 1.15, 0xffffff, 2.3, [18, 30, 16], 1.12],
    gold:  [0xffd3a0, 0x6a4c36, 1.0,  0xffc07c, 2.2, [-22, 14, 14], 1.10],
    night: [0x4c6aa0, 0x1a2033, 0.65, 0x88aaff, 1.1, [-16, 24, 12], 0.96],
    storm: [0x2a3b5c, 0x101420, 0.48, 0x6688cc, 0.85, [-10, 20, 10], 0.90],
    maze:  [0x1e2c44, 0x0b0e16, 0.42, 0x446699, 0.65, [0, 12, 10], 0.88]
  }[k];
  hemi.color.set(L[0]); hemi.groundColor.set(L[1]); hemi.intensity = L[2];
  sun.color.set(L[3]); sun.intensity = L[4]; sun.position.set(...L[5]); sun.target.position.set(0, 0, 0);
  renderer.toneMappingExposure = L[6];
}

// ---------- SETS (all interiors are open-front cutaways so camera NEVER gets blocked) ----------
const SETS = [];
const makeSet = () => { const g = new THREE.Group(); scene.add(g); SETS.push(g); return g; };

// 1. BLOXBURG-STYLE TOWN SET
const townSet = makeSet();
const grassGround = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), toon(0x6ec454)); grassGround.rotation.x = -PI / 2; grassGround.receiveShadow = true; townSet.add(grassGround);
const road = new THREE.Mesh(new THREE.PlaneGeometry(180, 7.5), toon(0x464a52)); road.rotation.x = -PI / 2; road.position.set(0, 0.02, 2.0); road.receiveShadow = true; townSet.add(road);
for (let i = -8; i <= 8; i++) {
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.25), basic(0xf5d142)); stripe.rotation.x = -PI / 2; stripe.position.set(i * 4.5, 0.03, 2.0); townSet.add(stripe);
}
const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(180, 3.0), toon(0xc8c2b4)); sidewalk.rotation.x = -PI / 2; sidewalk.position.set(0, 0.025, -3.2); townSet.add(sidewalk);

function makeHouse(x, z, col, roofCol, roofDoor = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const body = M(RB(7.2, 5.2, 5.6, 0.2), col, 0.05); body.position.y = 2.6; g.add(body);
  const roof = M(new THREE.ConeGeometry(5.6, 2.8, 4), roofCol, 0.05); roof.rotation.y = PI / 4; roof.position.y = 6.6; g.add(roof);
  const door = M(RB(1.4, 2.5, 0.22, 0.05), 0x8b4c2a, 0.03);
  if (roofDoor) { door.position.set(0, 6.2, 1.9); door.rotation.x = -0.35; } else { door.position.set(0, 1.25, 2.85); }
  g.add(door);
  for (const wx of [-2.1, 2.1]) {
    const win = M(RB(1.3, 1.3, 0.16, 0.04), 0x8cd4ff, 0.02); win.position.set(wx, 3.0, 2.84); g.add(win);
  }
  townSet.add(g); return g;
}
const houseL = makeHouse(-9.5, -10.5, 0xf2c97d, 0xc84b3a, false);
const houseC = makeHouse(0, -11.0, 0xe8a08a, 0x3b608c, false);
const houseR = makeHouse(9.5, -10.5, 0xa8d89a, 0x7a4c32, false);
const roofDoorMesh = M(RB(1.5, 2.6, 0.25, 0.05), 0x8b4c2a, 0.03);
roofDoorMesh.position.set(0, 6.3, -8.8); roofDoorMesh.rotation.x = -0.3; townSet.add(roofDoorMesh);

// Clock tower behind town
const clockTower = new THREE.Group(); clockTower.position.set(0, 0, -21); townSet.add(clockTower);
{ const tb = M(RB(4.6, 13, 4.6, 0.25), 0xeadfc8, 0.05); tb.position.y = 6.5; clockTower.add(tb);
  const tr = M(new THREE.ConeGeometry(3.8, 3.2, 4), 0xb8473a, 0.05); tr.rotation.y = PI / 4; tr.position.y = 14.6; clockTower.add(tr); }
const clockCanvas = document.createElement('canvas'); clockCanvas.width = clockCanvas.height = 256;
const clockTex = new THREE.CanvasTexture(clockCanvas); clockTex.colorSpace = THREE.SRGBColorSpace;
function drawClock(h, m) {
  const g = clockCanvas.getContext('2d'); g.clearRect(0, 0, 256, 256);
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 120, 0, 2 * PI); g.fill();
  g.lineWidth = 12; g.strokeStyle = '#22222c'; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.fillStyle = '#22222c'; g.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 5, 10, 10); }
  const hand = (a, l, w) => { g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); };
  hand(h / 12 * 2 * PI, 56, 12); hand(m / 60 * 2 * PI, 88, 8); clockTex.needsUpdate = true;
}
drawClock(12, 0);
const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.75, 36), basic(0xffffff, { map: clockTex }));
clockFace.position.set(0, 10.2, 2.38); clockTower.add(clockFace);

// 2. BEDROOM CUTAWAY SET (Open front at +Z so camera is 100% unobstructed!)
const roomSet = makeSet();
const roomFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), toon(0xb88454)); roomFloor.rotation.x = -PI / 2; roomFloor.receiveShadow = true; roomSet.add(roomFloor);
const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 3.6), toon(0xd94b5a)); rug.rotation.x = -PI / 2; rug.position.set(0, 0.02, 0.5); roomSet.add(rug);
const wallBack = M(RB(11.0, 6.2, 0.5, 0.05), 0xf0d8b8, 0.04); wallBack.position.set(0, 3.1, -3.5); roomSet.add(wallBack);
const wallLeft = M(RB(0.5, 6.2, 9.0, 0.05), 0xe6cca8, 0.04); wallLeft.position.set(-4.6, 3.1, 0.5); roomSet.add(wallLeft);
const wallRight = M(RB(0.5, 6.2, 9.0, 0.05), 0xe6cca8, 0.04); wallRight.position.set(4.6, 3.1, 0.5); roomSet.add(wallRight);
const roomDoor = M(RB(0.24, 3.4, 1.8, 0.05), 0x8b4c2a, 0.03); roomDoor.position.set(4.32, 1.7, 0.2); roomSet.add(roomDoor);
const brickPatch = M(RB(0.32, 3.6, 2.2, 0.04), 0xa84a3a, 0.03); brickPatch.position.set(4.3, 1.8, 0.2); roomSet.add(brickPatch);
const roomWin = M(RB(2.2, 2.0, 0.2, 0.04), 0x7ec8f2, 0.03); roomWin.position.set(-2.0, 3.3, -3.22); roomSet.add(roomWin);
const bed = new THREE.Group(); bed.position.set(0, 0, -2.0); roomSet.add(bed);
{ const fr = M(RB(2.8, 0.65, 2.0, 0.08), 0x7a4c2a, 0.03); fr.position.y = 0.35; bed.add(fr);
  const mat = M(RB(2.6, 0.35, 1.8, 0.1), 0x4ca6e8, 0.02); mat.position.y = 0.8; bed.add(mat);
  const pil = M(RB(0.85, 0.25, 0.6, 0.1), 0xffffff, 0.02); pil.position.set(-0.75, 1.05, 0); bed.add(pil); }
const desk = new THREE.Group(); desk.position.set(-3.1, 0, 0.8); roomSet.add(desk);
{ const top = M(RB(1.4, 0.18, 2.2, 0.04), 0x9c6438, 0.03); top.position.y = 1.4; desk.add(top);
  for (const lz of [-0.9, 0.9]) { const lg = M(RB(1.2, 1.4, 0.16, 0.03), 0x7a4c2a, 0.02); lg.position.set(0, 0.7, lz); desk.add(lg); } }
const splinters = new THREE.Group(); splinters.position.set(-2.6, 0.8, 0.8); roomSet.add(splinters);
for (let i = 0; i < 16; i++) {
  const sp = M(RB(0.18 + hash(i) * 0.45, 0.08, 0.12 + hash(i + 5) * 0.3, 0.02), 0x9c6438, 0.015);
  sp.position.set((hash(i + 1) - 0.5) * 1.4, (hash(i + 2) - 0.5) * 1.2, (hash(i + 3) - 0.5) * 1.4);
  sp.rotation.set(hash(i + 4) * 3, hash(i + 5) * 3, hash(i + 6) * 3); splinters.add(sp);
}
const redString = M(new THREE.CylinderGeometry(0.035, 0.035, 7.0, 8), 0xe82a3a, 0);
redString.rotation.z = PI / 2; redString.position.set(0, 1.4, -0.5); roomSet.add(redString);
const blueCrack = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.1), basic(0x4ad8ff, { transparent: true, opacity: 0.92 }));
blueCrack.position.set(0.2, 1.2, -3.22); roomSet.add(blueCrack);
const secretPanel = M(RB(1.6, 2.2, 0.16, 0.03), 0xd8ba92, 0.03);
secretPanel.position.set(0.2, 1.2, -3.14); roomSet.add(secretPanel);

// 3. MAYOR'S CLOSET SET
const closetSet = makeSet();
const cFloor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), toon(0x8c623c)); cFloor.rotation.x = -PI / 2; closetSet.add(cFloor);
const cBack = M(RB(4.4, 5.4, 0.4, 0.05), 0xd8c6a8, 0.04); cBack.position.set(0, 2.7, -1.8); closetSet.add(cBack);
const cLeft = M(RB(0.4, 5.4, 4.0, 0.05), 0xc8b496, 0.04); cLeft.position.set(-2.0, 2.7, 0); closetSet.add(cLeft);
const cRight = M(RB(0.4, 5.4, 4.0, 0.05), 0xc8b496, 0.04); cRight.position.set(2.0, 2.7, 0); closetSet.add(cRight);
for (let i = 0; i < 4; i++) {
  const coat = M(RB(0.55, 1.6, 0.35, 0.08), [0x2c3e50, 0x8e44ad, 0xc0392b, 0x2980b9][i], 0.02);
  coat.position.set(-1.1 + i * 0.75, 3.2, -1.25); closetSet.add(coat);
}

// 4. SCHOOL HALLWAY SET
const schoolSet = makeSet();
const sFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 24), toon(0xd8dce0)); sFloor.rotation.x = -PI / 2; schoolSet.add(sFloor);
const sBack = M(RB(12, 6, 0.5, 0.05), 0xe6eef6, 0.04); sBack.position.set(0, 3, -8); schoolSet.add(sBack);
for (let i = 0; i < 5; i++) {
  const lkL = M(RB(0.8, 3.6, 1.4, 0.06), 0x3b7ad9, 0.03); lkL.position.set(-3.8, 1.8, -6 + i * 2.2); schoolSet.add(lkL);
  const lkR = M(RB(0.8, 3.6, 1.4, 0.06), 0x3b7ad9, 0.03); lkR.position.set(3.8, 1.8, -6 + i * 2.2); schoolSet.add(lkR);
}
const chalkArrows = new THREE.Group(); schoolSet.add(chalkArrows);
for (let i = 0; i < 5; i++) {
  const ar = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 3), basic(0xffffff));
  ar.rotation.x = -PI / 2; ar.rotation.z = (i % 2 ? 0.5 : -0.5); ar.position.set((i % 2 ? -0.9 : 0.9), 0.04, 2.5 - i * 2.0);
  chalkArrows.add(ar);
}

// 5. WOODEN GEAR MAZE SET (Behind the walls!)
const mazeSet = makeSet();
const mFloor = new THREE.Mesh(new THREE.PlaneGeometry(18, 22), toon(0x3a2618)); mFloor.rotation.x = -PI / 2; mazeSet.add(mFloor);
const mBack = M(RB(16, 8, 0.6, 0.05), 0x2b1b10, 0.04); mBack.position.set(0, 4, -6.5); mazeSet.add(mBack);
const mWallL = M(RB(0.6, 8, 14, 0.05), 0x362214, 0.04); mWallL.position.set(-5.8, 4, -0.5); mazeSet.add(mWallL);
const mWallR = M(RB(0.6, 8, 14, 0.05), 0x362214, 0.04); mWallR.position.set(5.8, 4, -0.5); mazeSet.add(mWallR);
const GEARS = [];
function makeGear(x, y, z, r, teeth, col) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const wheel = M(new THREE.CylinderGeometry(r, r, 0.35, 18), col, 0.03); wheel.rotation.x = PI / 2; g.add(wheel);
  for (let i = 0; i < teeth; i++) {
    const a = i / teeth * 2 * PI;
    const t = M(RB(0.32, 0.45, 0.36, 0.04), col, 0.02);
    t.position.set(Math.cos(a) * (r + 0.15), Math.sin(a) * (r + 0.15), 0); t.rotation.z = a; g.add(t);
  }
  mazeSet.add(g); GEARS.push(g); return g;
}
makeGear(-2.6, 4.2, -5.8, 1.7, 10, 0x6e472b);
makeGear(1.2, 4.8, -5.8, 2.1, 12, 0x5c3a22);
makeGear(3.8, 2.4, -5.8, 1.3, 8, 0x7a5030);
// Empty kid-shaped wooden slot beside the statues
const kidSlot = new THREE.Group(); kidSlot.position.set(2.4, 0, -3.8); mazeSet.add(kidSlot);
{ const frame = M(RB(2.2, 3.6, 0.5, 0.06), 0x5a3820, 0.04); frame.position.y = 1.8; kidSlot.add(frame);
  const cutoutBody = new THREE.Mesh(RB(1.08, 2.1, 0.56, 0.06), basic(0x0b0806)); cutoutBody.position.set(0, 1.15, 0.04); kidSlot.add(cutoutBody);
  const cutoutHead = new THREE.Mesh(RB(0.95, 1.1, 0.56, 0.12), basic(0x0b0806)); cutoutHead.position.set(0, 2.65, 0.04); kidSlot.add(cutoutHead); }

// ---------- CAST ----------
const kid = human({ name: 'greenHatKid', shirt: 0x6ce838, pants: 0x1e2028, hairStyle: 'none', hat: 'alien', skin: 0xf6cf92 });
const mayor = human({ name: 'mayor', shirt: 0x222234, pants: 0x222234, hair: 0xa0a0a8, hairStyle: 'slick', hat: 'top', sash: 0xd63031, skin: 0xf0c49a });
const mom = human({ name: 'mom', shirt: 0xe86ca0, pants: 0x3b5b8a, hair: 0x5c3318, hairStyle: 'long', skin: 0xf4c89a });
const dad = human({ name: 'dad', shirt: 0x3a72c4, pants: 0x2d343e, hair: 0x3a2414, hairStyle: 'slick', skin: 0xeec092 });
const bully1 = human({ name: 'bully1', shirt: 0xe84a3a, pants: 0x2b2f3a, hair: 0x1a1a22, hairStyle: 'messy', skin: 0xd8a072 });
const bully2 = human({ name: 'bully2', shirt: 0xf2c94c, pants: 0x3b5b8a, hair: 0x7a3a1a, hairStyle: 'bun', skin: 0xf4cfa8 });
const statues = [
  human({ name: 'statue1', shirt: 0x5a6068, pants: 0x383c44, hair: 0x2c2e34, hairStyle: 'slick', skin: 0x8a8d94 }),
  human({ name: 'statue2', shirt: 0x625a68, pants: 0x3a3642, hair: 0x26242c, hairStyle: 'long', skin: 0x84878e }),
  human({ name: 'statue3', shirt: 0x56645e, pants: 0x343c3a, hair: 0x222826, hairStyle: 'messy', skin: 0x80848a })
];

// Props held by Green Hat Kid
const flashlight = new THREE.Group();
{ const body = M(new THREE.CylinderGeometry(0.1, 0.1, 0.55, 12), 0xf5c82a, 0.02); body.rotation.x = PI / 2; flashlight.add(body);
  const head = M(new THREE.CylinderGeometry(0.16, 0.1, 0.16, 12), 0x222228, 0.02); head.rotation.x = PI / 2; head.position.z = 0.32; flashlight.add(head);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), basic(0xfff9c4)); lens.position.z = 0.41; flashlight.add(lens); }
scene.add(flashlight);

const notebook = M(RB(0.55, 0.7, 0.08, 0.02), 0xe84a5a, 0.02);
scene.add(notebook);

// ---------- helpers ----------
function put(a, x, y, z, ry = 0, s = 1) { const o = a.root || a; o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); return a; }
function showSet(s) { SETS.forEach(x => x.visible = (x === s)); }
function ptsBox(pts, pad = 0) { const b = new THREE.Box3(); pts.forEach(p => b.expandByPoint(Array.isArray(p) ? new V3(...p) : p)); return b.expandByScalar(pad); }
const SAFE = { x: 0.86, top: 0.86, bot: -0.31 }, SHIFT = (SAFE.top + SAFE.bot) / 2, HALFY = (SAFE.top - SAFE.bot) / 2;
function setProj(fov) { camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.projectionMatrix.elements[9] = -SHIFT; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); }
function basis(f, roll) { let up = new V3(0, 1, 0); if (Math.abs(f.y) > 0.995) up.set(0, 0, -1); const r = new V3().crossVectors(f, up).normalize(); const u = new V3().crossVectors(r, f).normalize(); if (roll) { r.applyAxisAngle(f, roll); u.applyAxisAngle(f, roll); } return { r, u }; }
const MIN_CAM_Y = 0.4;
function fit0(box, { yaw = 0, pitch = 0.1, zoom = 1, fov = 35, roll = 0 } = {}) {
  const c = box.getCenter(new V3()); const dir = new V3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)); const f = dir.clone().negate(); const { r, u } = basis(f, roll);
  const cs = []; for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) cs.push(new V3(x, y, z));
  const ty = Math.tan(fov * PI / 360), tx = ty * W / H;
  const ok = d => { const cp = c.clone().addScaledVector(dir, d); for (const p of cs) { const v = p.clone().sub(cp); const z = v.dot(f); if (z < 0.05) return false; if (Math.abs(v.dot(r) / (z * tx)) > SAFE.x || Math.abs(v.dot(u) / (z * ty)) > HALFY) return false; } return true; };
  let lo = 0.05, hi = 200; for (let i = 0; i < 45; i++) { const m = (lo + hi) / 2; ok(m) ? hi = m : lo = m; }
  return { pos: c.clone().addScaledVector(dir, hi * Math.max(1, zoom)), look: c, up: u, fov };
}
function fit(box, opts = {}) {
  let o = { ...opts }, r;
  for (let i = 0; i < 30; i++) { r = fit0(box, o); if (r.pos.y >= MIN_CAM_Y || (o.pitch ?? 0.1) >= 0.02) break; o.pitch = (o.pitch ?? 0.1) * 0.88 + 0.004; }
  if (r.pos.y < MIN_CAM_Y) r.pos.y = MIN_CAM_Y;
  return r;
}
function applyCam(c) { camera.position.copy(c.pos); camera.up.copy(c.up); camera.lookAt(c.look); setProj(c.fov); }
const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const cl = x => Math.max(0, Math.min(1, x));
const lerp = (a, b, k) => a + (b - a) * k;
const DEF = { yaw: 0, pitch: 0.1, zoom: 1, fov: 38, roll: 0 };
function mv(box, k, a, b = {}, hand = 0) {
  const q = ss(k), o = {};
  for (const key in DEF) { const va = a[key] ?? DEF[key], vb = b[key] ?? va; o[key] = va + (vb - va) * q; }
  if (hand) { o.yaw += Math.sin(T * 1.4) * 0.025 * hand; o.pitch += Math.sin(T * 1.8 + 1) * 0.018 * hand; }
  return fit(box, o);
}
function shk(c, amp) { if (amp > 0) c.pos.add(new V3((hash(T * 97.3) - 0.5) * amp, (hash(T * 89.1 + 3) - 0.5) * amp, (hash(T * 83.7 + 7) - 0.5) * amp)); return c; }
const envAt = t => ENV[Math.min(ENV.length - 1, Math.max(0, Math.round(t * 30)))];
const talk = t => { const e = envAt(t); return e > 0.40 ? 'talk' : e > 0.14 ? 'o' : 'flat'; };
const walk = (t, amp = 0.55, f = 9) => ({ lL: Math.sin(t * f) * amp, lR: -Math.sin(t * f) * amp, aLx: -Math.sin(t * f) * amp * 0.8, aRx: Math.sin(t * f) * amp * 0.8 });

// ---------- EXTRA VFX OVERLAYS ----------
function vignette(alpha = 0.34) {
  const g = octx, gr = g.createRadialGradient(W / 2, H * 0.45, H * 0.24, W / 2, H * 0.45, H * 0.72);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${alpha})`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function poofCloud(cx, cy, k, scale = 1.0) {
  if (k <= 0 || k >= 1) return;
  const g = octx, a = Math.sin(k * PI);
  g.save(); g.globalAlpha = a * 0.92; g.fillStyle = '#ffffff'; g.strokeStyle = '#181820'; g.lineWidth = 5;
  for (let i = 0; i < 8; i++) {
    const ang = i / 8 * 2 * PI + k * 0.4;
    const dist = (30 + k * 95) * scale;
    const r = (44 - k * 20) * scale;
    g.beginPath(); g.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, Math.max(8, r), 0, 2 * PI); g.fill(); g.stroke();
  }
  g.restore();
}
function sparkles(cx, cy, t, n = 10) {
  const g = octx; g.save(); g.fillStyle = '#ffe44a'; g.strokeStyle = '#181820'; g.lineWidth = 3;
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * PI + t * 1.2, r = 90 + Math.sin(t * 4 + i) * 35;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, s = 10 + Math.sin(t * 7 + i * 2) * 6;
    g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.35, y - s * 0.35); g.lineTo(x + s, y); g.lineTo(x + s * 0.35, y + s * 0.35);
    g.lineTo(x, y + s); g.lineTo(x - s * 0.35, y + s * 0.35); g.lineTo(x - s, y); g.lineTo(x - s * 0.35, y - s * 0.35); g.closePath();
    g.fill(); g.stroke();
  }
  g.restore();
}
function rainStorm(t, lightning = false) {
  const g = octx; g.save(); g.strokeStyle = 'rgba(180,215,255,0.52)'; g.lineWidth = 3;
  for (let i = 0; i < 75; i++) {
    const x = ((hash(i * 3.1) * W + t * 280) % (W + 80)) - 40;
    const y = ((hash(i * 7.7) * H + t * 1400) % (H + 80)) - 40;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 16, y + 48); g.stroke();
  }
  if (lightning && Math.sin(t * 17) > 0.92) { g.fillStyle = 'rgba(220,238,255,0.42)'; g.fillRect(0, 0, W, H); }
  g.restore();
}
function flashlightOverlay(cx, cy, radius = 260, darkness = 0.72) {
  const g = octx;
  const gr = g.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius * 1.45);
  gr.addColorStop(0, 'rgba(255,248,200,0.16)');
  gr.addColorStop(0.55, 'rgba(0,0,0,0.08)');
  gr.addColorStop(1, `rgba(4,6,14,${darkness})`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function blueGlowOverlay(t, alpha = 0.38) {
  const g = octx, pulse = 0.75 + 0.25 * Math.sin(t * 6);
  const gr = g.createRadialGradient(W * 0.52, H * 0.48, 20, W * 0.52, H * 0.48, 360);
  gr.addColorStop(0, `rgba(60,210,255,${alpha * pulse})`);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function speedLines(cx = W / 2, cy = H * 0.44, col = 'rgba(255,255,255,0.45)') {
  const g = octx; g.strokeStyle = col;
  for (let i = 0; i < 38; i++) {
    const a = hash(i + 200) * 2 * PI, r0 = 240 + hash(i + 300) * 180, r1 = r0 + 180 + hash(i + 400) * 220;
    g.lineWidth = 2 + hash(i + 500) * 4; g.beginPath();
    g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke();
  }
}
function flash(a, col = '255,250,230') { octx.fillStyle = `rgba(${col},${a})`; octx.fillRect(0, 0, W, H); }

function caption(t) {
  let ci = -1; for (let i = 0; i < CHUNKS.length; i++) if (CHUNKS[i][0] <= t + 0.02) ci = i; if (ci < 0) return;
  const [c0, c1, idx] = CHUNKS[ci]; if (t > c1 + 0.6 && (ci + 1 >= CHUNKS.length || CHUNKS[ci + 1][0] > t + 0.6)) return;
  const words = idx.map(i => WORDS[i]); let act = 0; words.forEach((w, i) => { if (w[0] <= t) act = i; });
  let px = 60; const g = octx;
  const meas = () => { g.font = `900 ${px}px InterB, Arial Black, sans-serif`; return words.map(w => g.measureText(w[2].toUpperCase()).width); };
  let ws = meas(), gap = 30, tot = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
  while (tot > W - 70) { px -= 4; ws = meas(); tot = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); }
  let x = (W - tot) / 2; const y = 945; g.textBaseline = 'middle'; g.lineJoin = 'round';
  words.forEach((w, i) => {
    const s = i === act ? 1.08 : 1; g.save(); g.translate(x + ws[i] / 2, y); g.scale(s, s); g.textAlign = 'center';
    g.lineWidth = 16; g.strokeStyle = '#121218'; g.strokeText(w[2].toUpperCase(), 0, 0);
    g.fillStyle = i === act ? '#ffd21f' : '#ffffff'; g.fillText(w[2].toUpperCase(), 0, 0); g.restore(); x += ws[i] + gap;
  });
}

// ---------- reset ----------
function reset() {
  ACT.forEach(a => { a.root.visible = false; a.root.position.set(0, 0, 0); a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1); a.pose(); a.face({}); });
  SETS.forEach(s => s.visible = false);
  flashlight.visible = false; notebook.visible = false;
  flashLight3D.intensity = 0; blueGlow3D.intensity = 0;
  roofDoorMesh.visible = false; brickPatch.visible = false; roomDoor.visible = true;
  desk.visible = true; splinters.visible = false; redString.visible = false;
  blueCrack.visible = false; secretPanel.visible = false; secretPanel.position.set(0.2, 1.2, -3.14); secretPanel.rotation.set(0, 0, 0);
  wallLeft.position.set(-4.6, 3.1, 0.5); wallRight.position.set(4.6, 3.1, 0.5); wallBack.position.set(0, 3.1, -3.5);
  roomWin.position.set(-2.0, 3.3, -3.22);
  houseL.position.set(-9.5, 0, -10.5); houseC.position.set(0, 0, -11.0); houseR.position.set(9.5, 0, -10.5);
  drawClock(12, 0); mood('day');
}

// ---------- 26 SHOTS synced to LINES (open-front unobstructed angles + rich emotions + VFX) ----------
const L = (i, fb) => (typeof LINES !== 'undefined' && LINES[i]) ? LINES[i][0] : fb;
const S = [];
const shot = (t0, t1, fn) => S.push({ t0, t1, fn });

// 0. "In this town, the walls move every single night."
shot(L(0, 0.0), L(1, 3.14), (u, t, k) => {
  showSet(roomSet); mood('night');
  const shift = ss(cl((k - 0.35) * 2.5));
  wallLeft.position.x = lerp(-4.6, -3.2, shift);
  wallRight.position.x = lerp(4.6, 3.2, shift);
  put(kid, 0, 0, -0.4, 0);
  kid.pose({ aLx: -0.4 * shift, aRx: -0.4 * shift });
  kid.face({ eyes: k < 0.35 ? 'closed' : 'wide', mouth: k < 0.35 ? 'flat' : 'o', brow: 'up', sweat: k > 0.4 });
  return {
    cam: shk(mv(ptsBox([[-3.8, 0, -2.5], [3.8, 4.2, 1.5]]), k, { yaw: 0.06, pitch: 0.14, zoom: 1.0, fov: 46 }, { yaw: -0.06, pitch: 0.10, zoom: 0.96, fov: 46 }), shift > 0 && shift < 1 ? 0.12 : 0),
    fx: () => { poofCloud(W * 0.22, H * 0.46, (k - 0.32) * 2.4, 0.9); poofCloud(W * 0.78, H * 0.46, (k - 0.32) * 2.4, 0.9); }
  };
});

// 1. "Every time the clock hits midnight, the whole neighborhood shifts like a giant puzzle."
shot(L(1, 3.14), L(2, 8.02), (u, t, k) => {
  showSet(townSet); mood('night');
  drawClock(12, Math.floor(lerp(55, 60, cl(k * 2))) % 60);
  const sh = ss(cl((k - 0.28) * 2.2));
  houseL.position.x = lerp(-9.5, -5.5, sh); houseR.position.x = lerp(9.5, 5.5, sh);
  houseC.position.z = lerp(-11.0, -7.5, sh);
  put(kid, 0, 0, 3.2, PI);
  kid.face({ eyes: 'wide', mouth: 'o', brow: 'up' });
  return {
    cam: shk(mv(ptsBox([[-9, 0, -14], [9, 11, 4]]), k, { yaw: -0.14, pitch: 0.16, zoom: 1.0, fov: 48 }, { yaw: 0.14, pitch: 0.12, zoom: 1.0, fov: 48 }), sh > 0 && sh < 1 ? 0.15 : 0),
    fx: () => { poofCloud(W * 0.5, H * 0.42, (k - 0.25) * 2.0, 1.3); sparkles(W * 0.5, H * 0.35, t, 8); }
  };
});

// 2. "You fall asleep in your bedroom, and by morning, your front door is on the roof."
shot(L(2, 8.02), L(3, 13.60), (u, t, k) => {
  showSet(townSet); mood('day');
  roofDoorMesh.visible = true;
  put(kid, -1.6, 0, -3.0, 0.35);
  kid.pose({ aRx: -1.8, aLx: 0.2 });
  kid.face({ eyes: 'wide', mouth: 'o', brow: 'up', sweat: true });
  return {
    cam: mv(ptsBox([[-3.5, 0, -10], [3.5, 8.2, -2]]), k, { yaw: 0.18, pitch: 0.08, zoom: 1.0, fov: 46 }, { yaw: -0.12, pitch: 0.14, zoom: 0.96, fov: 46 }),
    fx: () => { sparkles(W * 0.52, H * 0.34, t, 10); }
  };
});

// 3. "The mayor built a mansion with twelve hallways, and he still got trapped in his own closet until Tuesday."
shot(L(3, 13.60), L(4, 20.22), (u, t, k) => {
  showSet(closetSet); mood('day');
  put(mayor, 0, 0, -0.2, 0);
  mayor.pose({ aLx: -1.4 + Math.sin(t * 14) * 0.35, aRx: -1.4 - Math.sin(t * 14) * 0.35, hx: 0.1 });
  mayor.face({ eyes: 'panic', mouth: 'open', brow: 'angry', sweat: true });
  return {
    cam: shk(mv(ptsBox([[-1.6, 0, -1.4], [1.6, 3.6, 0.8]]), k, { yaw: -0.15, pitch: 0.1, zoom: 1.0, fov: 42 }, { yaw: 0.15, pitch: 0.08, zoom: 0.95, fov: 42 }), 0.06),
    fx: () => { speedLines(W / 2, H * 0.44, 'rgba(255,255,255,0.35)'); }
  };
});

// 4. "At school, kids draw chalk arrows on the floor just to find lunch."
shot(L(4, 20.22), L(5, 24.75), (u, t, k) => {
  showSet(schoolSet); mood('day');
  put(kid, -0.9, 0, 1.2 - k * 2.2, PI);
  kid.pose(walk(t, 0.5, 8));
  kid.face({ eyes: 'normal', mouth: 'flat', brow: 'worried' });
  put(bully1, 1.2, 0, -1.0, 0.4); bully1.face({ eyes: 'normal', mouth: 'smile' });
  put(bully2, -1.4, 0, -2.5, -0.3); bully2.face({ eyes: 'happy', mouth: 'grin' });
  return {
    cam: mv(ptsBox([[-3.0, 0, -3.5], [3.0, 3.6, 2.5]]), k, { yaw: 0.16, pitch: 0.24, zoom: 1.0, fov: 46 }, { yaw: -0.12, pitch: 0.20, zoom: 0.98, fov: 46 }),
    fx: () => { sparkles(W * 0.5, H * 0.64, t, 6); }
  };
});

// 5. "Everyone laughs about it."
shot(L(5, 24.75), L(6, 26.15), (u, t, k) => {
  showSet(townSet); mood('day');
  put(bully1, -1.3, 0, -2.5, 0.25); bully1.pose({ aLx: -0.6, aRx: -0.6, y: Math.abs(Math.sin(t * 10)) * 0.12 }); bully1.face({ eyes: 'happy', mouth: 'laugh', blush: true });
  put(bully2, 1.3, 0, -2.5, -0.25); bully2.pose({ aLx: -0.5, aRx: -0.5, y: Math.abs(Math.cos(t * 10)) * 0.12 }); bully2.face({ eyes: 'happy', mouth: 'laugh', blush: true });
  return {
    cam: mv(ptsBox([[-2.6, 0, -3.2], [2.6, 3.2, -1.8]]), k, { yaw: 0.08, pitch: 0.08, zoom: 1.0, fov: 40 }, { yaw: -0.08, pitch: 0.08, zoom: 0.96, fov: 40 })
  };
});

// 6. "Adults say the town is just alive, and you should never stay awake to watch."
shot(L(6, 26.15), L(7, 31.38), (u, t, k) => {
  showSet(townSet); mood('gold');
  put(mom, -1.4, 0, -2.6, 0.25); mom.pose({ aRx: -1.3, hx: 0.08 }); mom.face({ eyes: 'normal', mouth: talk(t), brow: 'worried' });
  put(dad, 1.4, 0, -2.6, -0.25); dad.pose({ aLx: -1.1 }); dad.face({ eyes: 'half', mouth: 'flat', brow: 'angry' });
  put(kid, 0, 0, -1.0, PI); kid.face({ eyes: 'wide', mouth: 'flat', brow: 'up' });
  return {
    cam: mv(ptsBox([[-2.6, 0, -3.2], [2.6, 3.3, -0.5]]), k, { yaw: -0.18, pitch: -0.04, zoom: 1.0, fov: 42 }, { yaw: 0.16, pitch: 0.04, zoom: 1.0, fov: 42 })
  };
});

// 7. "But me? I stayed awake."
shot(L(7, 31.38), L(8, 33.12), (u, t, k) => {
  showSet(roomSet); mood('night');
  put(kid, 0, 0, -0.4, 0);
  kid.pose({ aLx: -0.35, aRx: -0.35 });
  kid.face({ eyes: 'squint', mouth: 'smirk', brow: 'flat' });
  return {
    cam: mv(ptsBox([[-1.2, 1.2, -1.0], [1.2, 3.4, 0.4]]), k, { yaw: 0.0, pitch: 0.04, zoom: 1.05, fov: 36 }, { yaw: 0.0, pitch: 0.02, zoom: 0.85, fov: 34 }),
    fx: () => { vignette(0.55); }
  };
});

// 8. "Every morning, I measured my room with red string."
shot(L(8, 33.12), L(9, 36.26), (u, t, k) => {
  showSet(roomSet); mood('day');
  redString.visible = true;
  put(kid, lerp(-1.8, 1.4, k), 0, -0.2, 0.2);
  kid.pose({ aLx: -1.1, aRx: -1.1, ...walk(t, 0.35, 7) });
  kid.face({ eyes: 'squint', mouth: 'flat', brow: 'angry' });
  return {
    cam: mv(ptsBox([[-3.6, 0, -2.0], [3.6, 3.4, 1.2]]), k, { yaw: -0.16, pitch: 0.14, zoom: 1.0, fov: 46 }, { yaw: 0.16, pitch: 0.12, zoom: 0.98, fov: 46 })
  };
});

// 9. "At first, the shifts looked harmless. A window swapped sides, the stairs twisted backward."
shot(L(9, 36.26), L(10, 41.14), (u, t, k) => {
  showSet(roomSet); mood('day');
  const sw = ss(cl((k - 0.25) * 2.5));
  roomWin.position.x = lerp(-2.2, 2.2, sw);
  put(kid, 0, 0, 0.2, 0);
  kid.pose({ aRx: -1.2, hy: lerp(-0.35, 0.35, sw) });
  kid.face({ eyes: 'wide', mouth: 'o', brow: 'up' });
  return {
    cam: mv(ptsBox([[-3.4, 0, -3.2], [3.4, 4.4, 1.2]]), k, { yaw: 0.1, pitch: 0.1, zoom: 1.0, fov: 46 }, { yaw: -0.1, pitch: 0.1, zoom: 1.0, fov: 46 }),
    fx: () => { poofCloud(W * 0.65, H * 0.36, (k - 0.25) * 2.4, 0.85); }
  };
});

// 10. "Then I stacked my drawings together, and my stomach dropped."
shot(L(10, 41.14), L(11, 44.63), (u, t, k) => {
  showSet(roomSet); mood('gold');
  put(kid, 0, 0, 0.0, 0);
  put(notebook, 0.55, 1.55, 0.65, -0.3);
  kid.pose({ aLx: -1.1, aRx: -1.1, hx: 0.2 });
  kid.face({ eyes: k < 0.45 ? 'normal' : 'panic', mouth: k < 0.45 ? 'flat' : 'wavy', brow: 'sad', sweat: k > 0.4 });
  return {
    cam: mv(ptsBox([[-1.4, 0.8, -0.8], [1.4, 3.3, 1.0]]), k, { yaw: 0.14, pitch: 0.08, zoom: 1.0, fov: 38 }, { yaw: -0.05, pitch: 0.04, zoom: 0.86, fov: 34 }),
    fx: () => { if (k > 0.45) vignette(0.55); }
  };
});

// 11. "The walls were not moving at random. Every night, my bedroom was shrinking two inches closer."
shot(L(11, 44.63), L(12, 50.21), (u, t, k) => {
  showSet(roomSet); mood('night');
  redString.visible = true;
  wallLeft.position.x = lerp(-4.4, -2.5, ss(k));
  wallRight.position.x = lerp(4.4, 2.5, ss(k));
  put(kid, 0, 0, -0.2, 0);
  kid.pose({ aLx: -0.5, aRx: -0.5 });
  kid.face({ eyes: 'wide', mouth: 'wavy', brow: 'worried', sweat: true });
  return {
    cam: shk(mv(ptsBox([[-3.6, 0, -2.2], [3.6, 4.0, 1.2]]), k, { yaw: 0.0, pitch: 0.18, zoom: 1.0, fov: 46 }, { yaw: 0.0, pitch: 0.10, zoom: 0.92, fov: 44 }), 0.04),
    fx: () => { vignette(0.52); }
  };
});

// 12. "I showed my parents the notebook. They just patted my green hat and told me to sleep."
shot(L(12, 50.21), L(13, 56.13), (u, t, k) => {
  showSet(roomSet); mood('gold');
  put(kid, 0, 0, 0.2, 0); put(notebook, 0.5, 1.5, 0.75, -0.2);
  kid.pose({ aRx: -1.1, aLx: -0.8 }); kid.face({ eyes: 'wide', mouth: 'frown', brow: 'sad' });
  put(mom, -1.5, 0, -0.4, 0.45); mom.pose({ aLx: -0.9 + Math.sin(t * 7) * 0.2 }); mom.face({ eyes: 'happy', mouth: 'smile', blush: true });
  put(dad, 1.5, 0, -0.4, -0.45); dad.pose({ aRx: -0.4 }); dad.face({ eyes: 'happy', mouth: 'grin' });
  return {
    cam: mv(ptsBox([[-2.6, 0, -1.2], [2.6, 3.4, 1.2]]), k, { yaw: -0.14, pitch: 0.10, zoom: 1.0, fov: 44 }, { yaw: 0.14, pitch: 0.08, zoom: 0.98, fov: 44 })
  };
});

// 13. "Kids on my street teased me for carrying a flashlight in broad daylight."
shot(L(13, 56.13), L(14, 60.67), (u, t, k) => {
  showSet(townSet); mood('day');
  put(kid, -1.2, 0, -2.4, 0.35); put(flashlight, -0.55, 1.45, -1.7, 0.35);
  kid.pose({ aRx: -1.0 }); kid.face({ eyes: 'normal', mouth: 'frown', brow: 'sad', sweat: true });
  put(bully1, 1.1, 0, -2.5, -0.4); bully1.pose({ aLx: -1.2 }); bully1.face({ eyes: 'happy', mouth: 'laugh' });
  put(bully2, 2.3, 0, -2.9, -0.5); bully2.pose({ aLx: -1.0 }); bully2.face({ eyes: 'happy', mouth: 'grin' });
  return {
    cam: mv(ptsBox([[-2.4, 0, -3.4], [3.0, 3.2, -1.5]]), k, { yaw: 0.12, pitch: 0.08, zoom: 1.0, fov: 42 }, { yaw: -0.12, pitch: 0.08, zoom: 0.98, fov: 42 })
  };
});

// 14. "Nobody believed me. Until the night the storm hit."
shot(L(14, 60.67), L(15, 63.80), (u, t, k) => {
  showSet(townSet); mood('storm');
  put(kid, 0, 0, -2.5, 0);
  kid.face({ eyes: 'wide', mouth: 'flat', brow: 'worried' });
  return {
    cam: mv(ptsBox([[-2.6, 0, -6.5], [2.6, 5.5, -1.5]]), k, { yaw: -0.12, pitch: 0.08, zoom: 1.0, fov: 44 }, { yaw: 0.12, pitch: 0.04, zoom: 0.92, fov: 44 }),
    fx: () => { rainStorm(t, true); vignette(0.56); }
  };
});

// 15. "At midnight, the power died. The house groaned."
shot(L(15, 63.80), L(16, 66.59), (u, t, k) => {
  showSet(roomSet); mood('storm');
  flashLight3D.intensity = k > 0.45 ? 1.8 : 0; flashLight3D.position.set(0, 2.2, 2.0);
  put(kid, 0, 0, -0.2, 0);
  kid.face({ eyes: 'panic', mouth: 'o', brow: 'worried', sweat: true });
  return {
    cam: shk(mv(ptsBox([[-3.4, 0, -2.5], [3.4, 4.0, 1.4]]), k, { yaw: 0.08, pitch: 0.12, zoom: 1.0, fov: 46 }, { yaw: -0.08, pitch: 0.10, zoom: 0.95, fov: 46 }), 0.12),
    fx: () => { rainStorm(t, true); flashlightOverlay(W * 0.5, H * 0.48, 280, k > 0.3 ? 0.78 : 0.45); }
  };
});

// 16. "My door slid sideways and vanished into solid brick."
shot(L(16, 66.59), L(17, 69.73), (u, t, k) => {
  showSet(roomSet); mood('storm');
  const sl = ss(cl(k * 1.4));
  roomDoor.position.z = lerp(0.2, -3.2, sl);
  roomDoor.visible = sl < 0.85;
  brickPatch.visible = sl > 0.35;
  put(kid, 1.2, 0, 0.2, 1.2);
  kid.pose({ aLx: -1.4, aRx: -1.4 });
  kid.face({ eyes: 'panic', mouth: 'open', brow: 'worried', sweat: true });
  return {
    cam: shk(mv(ptsBox([[0.0, 0, -1.8], [4.6, 3.8, 1.8]]), k, { yaw: -0.35, pitch: 0.10, zoom: 1.0, fov: 44 }, { yaw: -0.20, pitch: 0.08, zoom: 0.95, fov: 44 }), 0.10),
    fx: () => { poofCloud(W * 0.7, H * 0.48, (k - 0.35) * 2.2, 1.0); flashlightOverlay(W * 0.65, H * 0.48, 260, 0.65); }
  };
});

// 17. "Outside, my parents pounded on a wall that was gone."
shot(L(17, 69.73), L(18, 73.22), (u, t, k) => {
  showSet(townSet); mood('storm');
  put(mom, -1.1, 0, -7.8, PI); mom.pose({ aLx: -1.5 + Math.sin(t * 16) * 0.4, aRx: -1.5 - Math.sin(t * 16) * 0.4 }); mom.face({ eyes: 'panic', mouth: 'open', brow: 'worried' });
  put(dad, 1.1, 0, -7.8, PI); dad.pose({ aLx: -1.5 - Math.sin(t * 16) * 0.4, aRx: -1.5 + Math.sin(t * 16) * 0.4 }); dad.face({ eyes: 'wide', mouth: 'open', brow: 'angry' });
  return {
    cam: shk(mv(ptsBox([[-2.6, 0, -9.2], [2.6, 3.6, -6.5]]), k, { yaw: 0.25, pitch: 0.12, zoom: 1.0, fov: 44 }, { yaw: -0.25, pitch: 0.10, zoom: 0.96, fov: 44 }), 0.08),
    fx: () => { rainStorm(t, true); vignette(0.60); }
  };
});

// 18. "My room began closing in fast, crushing my desk into splinters."
shot(L(18, 73.22), L(19, 77.05), (u, t, k) => {
  showSet(roomSet); mood('storm');
  const cr = ss(cl(k * 1.2));
  wallLeft.position.x = lerp(-4.2, -1.9, cr);
  wallRight.position.x = lerp(4.2, 1.9, cr);
  desk.visible = cr < 0.55; splinters.visible = cr >= 0.45;
  splinters.scale.setScalar(lerp(0.6, 1.4, cr));
  put(kid, 0.3, 0, 0.2, -0.4);
  kid.pose({ aLx: -1.8, aRx: -1.8 });
  kid.face({ eyes: 'panic', mouth: 'open', brow: 'worried', tear: true, sweat: true });
  return {
    cam: shk(mv(ptsBox([[-3.0, 0, -1.8], [3.0, 3.8, 1.8]]), k, { yaw: 0.12, pitch: 0.12, zoom: 1.0, fov: 46 }, { yaw: -0.10, pitch: 0.08, zoom: 0.92, fov: 46 }), 0.18),
    fx: () => { poofCloud(W * 0.28, H * 0.52, (k - 0.45) * 2.5, 1.0); speedLines(W / 2, H * 0.45, 'rgba(255,190,120,0.45)'); vignette(0.62); }
  };
});

// 19. "Panic froze my feet. Then I spotted a faint blue glow cracking behind my bed."
shot(L(19, 77.05), L(20, 82.28), (u, t, k) => {
  showSet(roomSet); mood('storm');
  wallLeft.position.x = -2.2; wallRight.position.x = 2.2; desk.visible = false; splinters.visible = true;
  blueCrack.visible = true; secretPanel.visible = true;
  blueGlow3D.intensity = lerp(0.5, 3.2, ss(k)); blueGlow3D.position.set(0.2, 1.4, -2.5);
  put(kid, 0, 0, 0.6, PI);
  kid.face({ eyes: 'wide', mouth: 'o', brow: 'up', sweat: true });
  return {
    cam: mv(ptsBox([[-2.2, 0, -3.4], [2.2, 3.4, 1.2]]), k, { yaw: 0.18, pitch: 0.14, zoom: 1.0, fov: 44 }, { yaw: -0.14, pitch: 0.10, zoom: 0.90, fov: 42 }),
    fx: () => { blueGlowOverlay(t, 0.45); vignette(0.65); }
  };
});

// 20. "I pried the panel open and crawled inside. My flashlight shook."
shot(L(20, 82.28), L(21, 86.12), (u, t, k) => {
  showSet(roomSet); mood('maze');
  wallLeft.position.x = -2.2; wallRight.position.x = 2.2;
  blueCrack.visible = true; secretPanel.visible = true;
  secretPanel.position.x = lerp(0.2, 1.9, ss(cl(k * 1.6))); secretPanel.rotation.y = lerp(0, 0.8, ss(cl(k * 1.6)));
  blueGlow3D.intensity = 2.8; blueGlow3D.position.set(0.2, 1.4, -2.8);
  put(kid, 0.2, 0, lerp(0.2, -2.2, ss(k)), PI);
  put(flashlight, 0.65, 1.25, lerp(-0.3, -2.7, ss(k)), PI);
  kid.pose({ tx: 0.45, aRx: -1.3, aLx: -1.0 });
  kid.face({ eyes: 'panic', mouth: 'wavy', brow: 'worried', sweat: true });
  return {
    cam: shk(mv(ptsBox([[-2.2, 0, -3.4], [2.2, 3.2, 0.8]]), k, { yaw: -0.22, pitch: 0.14, zoom: 1.0, fov: 44 }, { yaw: 0.10, pitch: 0.10, zoom: 0.88, fov: 42 }), 0.08),
    fx: () => { blueGlowOverlay(t, 0.42); flashlightOverlay(W * 0.5, H * 0.48, 250, 0.68); }
  };
});

// 21. "Behind our walls was a massive wooden maze of turning gears."
shot(L(21, 86.12), L(22, 89.95), (u, t, k) => {
  showSet(mazeSet); mood('maze');
  GEARS.forEach((g, i) => g.rotation.z = t * (i % 2 ? -0.9 : 0.7));
  flashLight3D.intensity = 2.8; flashLight3D.position.set(0, 2.5, 1.0);
  put(kid, 0, 0, 1.6, PI); put(flashlight, 0.6, 1.5, 1.0, PI);
  kid.pose({ aRx: -1.4 }); kid.face({ eyes: 'wide', mouth: 'o', brow: 'up' });
  return {
    cam: mv(ptsBox([[-4.5, 0, -6.2], [4.5, 6.4, 2.2]]), k, { yaw: -0.18, pitch: 0.08, zoom: 1.0, fov: 50 }, { yaw: 0.18, pitch: 0.14, zoom: 0.96, fov: 50 }),
    fx: () => { flashlightOverlay(W * 0.5, H * 0.42, 310, 0.68); }
  };
});

// 22. "And standing in the shadows were all the neighbors who had ever moved away, frozen like statues, pushing the walls forward."
shot(L(22, 89.95), L(23, 97.28), (u, t, k) => {
  showSet(mazeSet); mood('maze');
  GEARS.forEach((g, i) => g.rotation.z = t * (i % 2 ? -0.9 : 0.7));
  flashLight3D.intensity = 2.6; flashLight3D.position.set(0, 2.4, 0.5);
  statues.forEach((st, i) => {
    put(st, -2.6 + i * 1.8, 0, -3.6, PI);
    st.pose({ aLx: -1.55, aRx: -1.55, tx: 0.18 });
    st.face({ eyes: 'statue', mouth: 'flat', brow: 'flat' });
  });
  put(kid, -0.5, 0, 1.4, PI);
  kid.face({ eyes: 'panic', mouth: 'open', brow: 'worried', sweat: true });
  return {
    cam: shk(mv(ptsBox([[-3.8, 0, -4.6], [2.4, 3.8, 1.8]]), k, { yaw: 0.24, pitch: 0.12, zoom: 1.0, fov: 46 }, { yaw: -0.20, pitch: 0.08, zoom: 0.94, fov: 44 }), 0.05),
    fx: () => { flashlightOverlay(W * 0.48, H * 0.46, 290, 0.72); }
  };
});

// 23. "Then my beam hit an empty wooden slot right beside them, shaped just like me."
shot(L(23, 97.28), L(24, 102.50), (u, t, k) => {
  showSet(mazeSet); mood('maze');
  GEARS.forEach((g, i) => g.rotation.z = t * (i % 2 ? -0.9 : 0.7));
  flashLight3D.intensity = 3.4; flashLight3D.position.set(2.4, 2.2, -1.6);
  statues.forEach((st, i) => { put(st, -2.6 + i * 1.8, 0, -3.6, PI); st.pose({ aLx: -1.55, aRx: -1.55, tx: 0.18 }); st.face({ eyes: 'statue', mouth: 'flat' }); });
  return {
    cam: shk(mv(ptsBox([[0.8, 0, -4.4], [4.0, 3.8, -2.6]]), k, { yaw: -0.14, pitch: 0.06, zoom: 1.05, fov: 42 }, { yaw: 0.04, pitch: 0.04, zoom: 0.82, fov: 36 }), 0.06),
    fx: () => { flashlightOverlay(W * 0.52, H * 0.46, 240, 0.78); }
  };
});

// 24. "Behind me, the panel slammed shut."
shot(L(24, 102.50), L(25, 104.60), (u, t, k) => {
  showSet(mazeSet); mood('maze');
  put(kid, 0, 0, 0.4, 0);
  kid.pose({ aLx: -1.5, aRx: -1.5 });
  kid.face({ eyes: 'panic', mouth: 'open', brow: 'worried', sweat: true, tear: true });
  return {
    cam: shk(mv(ptsBox([[-1.4, 0.6, -0.6], [1.4, 3.4, 1.4]]), k, { yaw: 0.12, pitch: 0.04, zoom: 0.96, fov: 38 }, { yaw: -0.12, pitch: 0.02, zoom: 0.84, fov: 36 }), 0.22),
    fx: () => {
      if (k < 0.25) flash((0.25 - k) * 2.5, '255,255,255');
      speedLines(W / 2, H * 0.45, 'rgba(255,60,60,0.45)');
      vignette(0.80);
    }
  };
});

// 25. "In this town, the walls move every single night, because they are always looking for someone new to push them."
shot(L(25, 104.60), 999.0, (u, t, k) => {
  showSet(mazeSet); mood('maze');
  GEARS.forEach((g, i) => g.rotation.z = t * (i % 2 ? -1.1 : 0.9));
  flashLight3D.intensity = lerp(2.2, 0.4, ss(k)); flashLight3D.position.set(0, 2.2, 1.2);
  statues.forEach((st, i) => { put(st, -2.6 + i * 1.8, 0, -3.6, PI); st.pose({ aLx: -1.55, aRx: -1.55, tx: 0.18 }); st.face({ eyes: 'statue', mouth: 'flat' }); });
  put(kid, 2.4, 0, -3.5, 0);
  kid.pose({ aLx: -0.4, aRx: -0.4 });
  kid.face({ eyes: 'panic', mouth: 'wavy', brow: 'worried', sweat: true });
  return {
    cam: mv(ptsBox([[1.0, 0.4, -4.4], [3.8, 3.6, -2.2]]), k, { yaw: 0.06, pitch: 0.04, zoom: 1.0, fov: 40 }, { yaw: -0.06, pitch: 0.02, zoom: 0.84, fov: 36 }),
    fx: () => {
      flashlightOverlay(W * 0.5, H * 0.46, lerp(260, 140, ss(k)), lerp(0.70, 0.92, ss(k)));
      if (k > 0.88) flash((k - 0.88) / 0.12, '0,0,0');
    }
  };
});

const END = AUDIO_DUR, DUR = Math.round((AUDIO_DUR + 0.5) * 100) / 100;
window.SHOT_COUNT = S.length;
window.SHOTS = S.map(s => [s.t0, s.t1]);
window.DUR = DUR;

function draw(t) {
  T = t; octx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  if (t >= END) { octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); return; }
  let s = S.find(s => t >= s.t0 && t < s.t1) || S[S.length - 1];
  reset(); const u = t - s.t0, k = cl(u / Math.max(0.01, s.t1 - s.t0)); const r = s.fn(u, t, k);
  ACT.forEach((a, i) => { if (a.kind === 'human' && a.root.visible && !a.root.name.startsWith('statue')) a.head.rotation.z += Math.sin(t * 1.6 + i) * 0.03; });
  applyCam(r.cam); renderer.render(scene, camera);
  octx.drawImage(renderer.domElement, 0, 0, W, H); vignette(0.28); r.fx && r.fx(); caption(t);
}
window.renderFrame = t => { draw(t); return out.toDataURL('image/jpeg', 0.92); };
window.renderShot = (i, tt) => { const s = S[i - 1]; return window.renderFrame(tt ?? (s.t0 + s.t1) / 2); };
document.fonts.load('900 60px InterB').then(() => { window.ready = true; });
