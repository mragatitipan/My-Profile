import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {WORLD, MODELS} from './config.js';
import {createLegoMinifig} from './player.js';

const gltfLoader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();

function makeLogoBoard(url, w = 2.6, h = 1.4) {
  const g = new THREE.Group();
  // Backdrop 3D bertingkat (2-step)
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h + 0.5, 0.16), pbr(0x1e293b, 0.4, 0.4));
  step1.position.z = -0.1;
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, h + 0.25, 0.12), pbr(0xffffff, 0.35, 0.05));
  step2.position.z = -0.02;
  const tex = texLoader.load(encodeURI(url));
  tex.colorSpace = THREE.SRGBColorSpace;
  const fg = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({map: tex, transparent: true})
  );
  fg.position.z = 0.06;
  g.add(step1, step2, fg);
  return g;
}

/** Halte Bus modern untuk ruang tunggu di celah antar bangunan */
function makeBusStop() {
  const g = new THREE.Group();
  const metal = pbr(0x334155, 0.35, 0.65);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.24, 3.8), pbr(0xcbd5e1, 0.7, 0.1));
  deck.position.y = 0.12; deck.receiveShadow = true;
  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(8.0, 2.8, 0.12), glassMat(0xbae6fd, 0.55));
  backGlass.position.set(0, 1.6, -1.5);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.24, 3.6), pbr(0x0284c7, 0.35, 0.3));
  roof.position.set(0, 3.25, -0.2); roof.castShadow = true;
  [-3.8, 0, 3.8].forEach(px => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.1, 8), metal);
    post.position.set(px, 1.65, -1.5);
    g.add(post);
  });
  [-2.0, 2.0].forEach(bx => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.48, 0.75), pbr(0xf59e0b, 0.45, 0.1));
    bench.position.set(bx, 0.48, -0.5);
    g.add(bench);
  });
  const led = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.08, 0.3), new THREE.MeshBasicMaterial({color: 0xfef08a}));
  led.position.set(0, 3.1, 0.2);
  g.add(deck, backGlass, roof, led, makeLabel('BUS STOP · TRANSJAKARTA', 4.3, '#0284c7'));
  return g;
}

/** Papan nama beton permanen besar & megah di ujung kanan depan gedung */
function makeConcreteSign(text, accent = '#dc2626') {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.65, 1.8), pbr(0x475569, 0.8, 0.1));
  base.position.y = 0.32; base.castShadow = true;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.2, 0.65), pbr(0xcbd5e1, 0.7, 0.1));
  slab.position.y = 1.75; slab.castShadow = true;

  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#1e293b'; x.fillRect(0, 0, 512, 128);
  x.fillStyle = accent; x.fillRect(0, 110, 512, 18);
  x.fillStyle = '#ffffff'; x.font = 'bold 42px Inter, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 256, 56);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.9), new THREE.MeshBasicMaterial({map: tex}));
  face.position.set(0, 1.75, 0.34);
  g.add(base, slab, face);
  return g;
}

// Konfigurasi galeri proyek di dalam Portfolio Library (mudah diisi imageUrl, techStack, & liveUrl)
export const PORTFOLIO_PROJECTS = [
  {id: 'ispga', title: 'IS-PGA System', subtitle: 'Enterprise Web & Mobile', imageUrl: '', description: 'Integrated System for Purchasing & General Affairs at PT. Nutech Integrasi.', techStack: 'Laravel, React Native, MySQL', liveUrl: 'https://github.com/mragatitipan'},
  {id: 'ndn', title: 'NDN Security ML', subtitle: 'Master Thesis Research', imageUrl: '', description: 'Python MiniNDN simulation & ML mitigation for Interest Flooding Attacks.', techStack: 'Python, MiniNDN, Ubuntu, ML', liveUrl: 'https://github.com/mragatitipan'},
  {id: 'village', title: 'Village Digitalization', subtitle: 'Sindangresmi Platform', imageUrl: '', description: 'Web-based public service platform deployed during COVID-19 (HKI registered).', techStack: 'PHP, Laravel, MySQL', liveUrl: 'https://github.com/mragatitipan'},
  {id: 'iot', title: 'IoT Monitoring', subtitle: 'Real-time Telemetry', imageUrl: '', description: 'MQTT/CoAP & Node-RED sensor dashboard with edge computing.', techStack: 'MQTT, Node-RED, React', liveUrl: 'https://github.com/mragatitipan'},
  {id: 'face', title: 'Face Recognition', subtitle: 'Smart Attendance', imageUrl: '', description: 'High-accuracy attendance system for 1000+ concurrent users.', techStack: 'Python, OpenCV, Web', liveUrl: 'https://github.com/mragatitipan'},
  {id: 'soon', title: 'Coming Soon', subtitle: 'Next Project', imageUrl: '', description: 'Placeholder slot ready for upcoming project screenshots.', techStack: 'Full-Stack', liveUrl: 'https://github.com/mragatitipan'},
];

/**
 * Helper modular untuk memuat aset .glb dari assets/models/.
 * Jika file .glb belum tersedia, otomatis menjalankan fallback prosedural.
 */
export function loadOptionalGLB(url, targetGroup, onFallback) {
  gltfLoader.load(
    url,
    gltf => {
      gltf.scene.traverse(obj => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      targetGroup.add(gltf.scene);
    },
    undefined,
    () => { if (onFallback) onFallback(targetGroup); }
  );
}

const pbr = (color, roughness = 0.72, metalness = 0.08, extra = {}) =>
  new THREE.MeshStandardMaterial({color, roughness, metalness, ...extra});

const glassMat = (color = 0x38bdf8, opacity = 0.82) =>
  new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.08,
    metalness: 0.15,
    transmission: 0.25,
    transparent: true,
    opacity,
    reflectivity: 0.9,
  });

function makeLabel(text, y = 7.4, accent = '#fb7185') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(15, 23, 42, 0.92)';
  x.beginPath(); x.roundRect(8, 16, 496, 96, 22); x.fill();
  x.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  x.lineWidth = 4; x.stroke();
  x.fillStyle = accent;
  x.beginPath(); x.roundRect(48, 102, 416, 8, 4); x.fill();
  x.fillStyle = '#f8fafc';
  x.font = 'bold 40px Inter, system-ui, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 256, 62);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: tex, transparent: true}));
  s.scale.set(5.4, 1.35, 1);
  s.position.y = y;
  return s;
}

/** Tekstur PBR prosedural (albedo + roughness + bump) untuk aspal, beton, dan batu */
function makeProceduralPBR(baseHex, speckA, speckB, repeatX = 1, repeatY = 1, size = 256) {
  const albedo = document.createElement('canvas');
  const rough = document.createElement('canvas');
  albedo.width = albedo.height = rough.width = rough.height = size;
  const ax = albedo.getContext('2d');
  const rx = rough.getContext('2d');

  ax.fillStyle = baseHex; ax.fillRect(0, 0, size, size);
  rx.fillStyle = '#b8b8b8'; rx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1800; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    const s = 1 + Math.random() * 2.2;
    ax.fillStyle = Math.random() > 0.5 ? speckA : speckB;
    ax.fillRect(px, py, s, s);
    rx.fillStyle = Math.random() > 0.5 ? '#d4d4d4' : '#8a8a8a';
    rx.fillRect(px, py, s, s);
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);

  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);

  return {map, roughnessMap, bumpMap: roughnessMap, bumpScale: 0.03};
}

function makePavingTexture(repeat = 18) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#94a3b8'; x.fillRect(0, 0, 256, 256);
  const w = 64, h = 32;
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * (w / 2);
    for (let col = -1; col < 5; col++) {
      x.fillStyle = (r + col) % 2 === 0 ? '#cbd5e1' : '#b8c4d4';
      x.fillRect(col * w + off + 2, r * h + 2, w - 4, h - 4);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  return {map, bumpMap: map, bumpScale: 0.03};
}

function makeMerdekaMultiBatik() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const x = c.getContext('2d');
  const bands = [
    {bg: '#d6c7b2', fg: '#92400e', acc: '#b45309'},
    {bg: '#cbd5e1', fg: '#1e3a8a', acc: '#2563eb'},
    {bg: '#fef3c7', fg: '#78350f', acc: '#d97706'},
    {bg: '#dcfce7', fg: '#166534', acc: '#15803d'},
  ];
  const tile = 32; // 16 baris x 16 kolom -> tiap 5 baris ganti pola & warna
  for (let row = 0; row < 16; row++) {
    const b = bands[Math.floor(row / 5) % bands.length];
    for (let col = 0; col < 16; col++) {
      const px = col * tile, py = row * tile;
      x.fillStyle = b.bg; x.fillRect(px, py, tile, tile);
      x.strokeStyle = b.fg; x.lineWidth = 1.5;
      x.strokeRect(px + 2, py + 2, tile - 4, tile - 4);
      if (Math.floor(row / 5) % 2 === 0) {
        x.beginPath(); x.arc(px + 16, py + 16, 8, 0, Math.PI * 2); x.stroke();
        x.fillStyle = b.acc; x.beginPath(); x.arc(px + 16, py + 16, 3, 0, Math.PI * 2); x.fill();
      } else {
        x.beginPath(); x.moveTo(px + 4, py + 4); x.lineTo(px + 28, py + 28); x.stroke();
        x.fillStyle = b.acc; x.fillRect(px + 13, py + 13, 6, 6);
      }
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  return {map, bumpMap: map, bumpScale: 0.02};
}

function makeBatikVariant(variant = 'kawung', repeat = 6) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const x = c.getContext('2d');
  const palettes = {
    kawung: {bg: '#d6c7b2', fg: '#92400e', accent: '#b45309'},
    parang: {bg: '#cbd5e1', fg: '#334155', accent: '#ea580c'},
    megamendung: {bg: '#bae6fd', fg: '#1d4ed8', accent: '#0284c7'},
    geometris: {bg: '#fef3c7', fg: '#78350f', accent: '#d97706'},
  };
  const pal = palettes[variant] || palettes.kawung;
  x.fillStyle = pal.bg; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = pal.fg; x.lineWidth = 3;

  if (variant === 'parang') {
    for (let i = -256; i < 512; i += 48) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.stroke();
      x.fillStyle = pal.accent;
      x.beginPath(); x.arc((i + 128) % 256, 128, 6, 0, Math.PI * 2); x.fill();
    }
  } else if (variant === 'megamendung') {
    for (let y = 32; y < 256; y += 64) {
      for (let cx = 32; cx < 256; cx += 64) {
        x.beginPath(); x.arc(cx, y, 22, Math.PI, 0); x.stroke();
        x.strokeStyle = pal.accent;
        x.beginPath(); x.arc(cx + 16, y + 12, 14, Math.PI, 0); x.stroke();
        x.strokeStyle = pal.fg;
      }
    }
  } else {
    for (let i = 0; i < 256; i += 64) {
      for (let j = 0; j < 256; j += 64) {
        x.strokeRect(i + 4, j + 4, 56, 56);
        x.beginPath(); x.arc(i + 32, j + 32, 16, 0, Math.PI * 2); x.stroke();
        x.fillStyle = pal.accent;
        x.beginPath(); x.arc(i + 32, j + 32, 5, 0, Math.PI * 2); x.fill();
      }
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  return {map, bumpMap: map, bumpScale: 0.02};
}

function createLights(scene) {
  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x64748b, 0.85));

  const sun = new THREE.DirectionalLight(0xfff7ed, 1.85);
  sun.position.set(40, 56, 28);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;
  Object.assign(sun.shadow.camera, {left: -65, right: 65, top: 65, bottom: -65, near: 5, far: 160});
  scene.add(sun);

  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 24, 24),
    new THREE.MeshBasicMaterial({color: 0xfef08a})
  );
  sunMesh.position.set(48, 56, -38);
  scene.add(sunMesh);
}

function createClouds(scene) {
  const clouds = [];
  const mat = pbr(0xffffff, 0.95, 0.0);
  for (let i = 0; i < 10; i++) {
    const c = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(2.2 + (j === 1 ? 0.8 : 0), 12, 10), mat);
      puff.position.set((j - 1) * 2.4, j === 1 ? 0.6 : 0, 0);
      puff.scale.set(1.3, 0.8, 1);
      c.add(puff);
    }
    c.position.set(-65 + i * 14, 54 + (i % 3) * 5, -50 + (i % 4) * 28);
    scene.add(c);
    clouds.push(c);
  }
  return clouds;
}

function createConcreteCityGround(scene) {
  const concretePBR = makeProceduralPBR('#94a3b8', '#a1aebf', '#7e8da1', 18, 18);
  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(WORLD.radius, 64),
    pbr(0xffffff, 0.88, 0.05, concretePBR)
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.receiveShadow = true;
  scene.add(plaza);

  // Lingkaran 1: Taman Kota Hijau Lebih Tinggi (r = 42) + Tepi Rumput Jelas
  const park = new THREE.Mesh(new THREE.CylinderGeometry(42, 42, 0.24, 64), pbr(0x16a34a, 0.88, 0.02));
  park.position.y = 0.12; park.receiveShadow = true;
  scene.add(park);

  // Tepi rumput 8 segmen busur dengan penutup bola di kedua ujungnya (tidak berlubang)
  const rimMat = pbr(0x15803d, 0.85, 0.02);
  const capGeo = new THREE.SphereGeometry(0.52, 10, 10);
  const arcLen = Math.PI / 4 - 0.13;
  for (let i = 0; i < 8; i++) {
    const startA = i * (Math.PI / 4) + 0.065;
    const endA = startA + arcLen;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(41.8, 0.52, 10, 12, arcLen), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.rotation.z = startA;
    rim.position.y = 0.34;
    const cap1 = new THREE.Mesh(capGeo, rimMat);
    cap1.position.set(Math.cos(startA) * 41.8, 0.34, Math.sin(startA) * 41.8);
    const cap2 = new THREE.Mesh(capGeo, rimMat);
    cap2.position.set(Math.cos(endA) * 41.8, 0.34, Math.sin(endA) * 41.8);
    scene.add(rim, cap1, cap2);
  }

  // Jalur Pejalan Kaki Radial + Ubin Batu Putih Rapi (sinkron dengan alas Monas)
  const walkMat = pbr(0xf1f5f9, 0.72, 0.05, makeBatikVariant('geometris', 6));
  [0, Math.PI / 4, Math.PI / 2, (Math.PI * 3) / 4].forEach(ang => {
    const path = new THREE.Mesh(new THREE.BoxGeometry(84, 0.26, 4.0), walkMat);
    path.rotation.y = ang; path.position.y = 0.135; path.receiveShadow = true;
    scene.add(path);
  });

  // Alas Monas marmer diperbesar (r = 16) agar menyatu sempurna dengan Monas baru
  const merdeka = new THREE.Mesh(
    new THREE.CylinderGeometry(16.0, 16.0, 0.28, 48),
    pbr(0xe2e8f0, 0.55, 0.1)
  );
  merdeka.position.y = 0.145; merdeka.receiveShadow = true;
  const merdekaRing = new THREE.Mesh(new THREE.TorusGeometry(15.9, 0.2, 8, 48), pbr(0x475569, 0.5, 0.2));
  merdekaRing.rotation.x = Math.PI / 2; merdekaRing.position.y = 0.26;
  scene.add(merdeka, merdekaRing);

  // 2 Kolam Air Mancur lengkap dengan tiang tengah, semburan air & cipratan
  [-25, 25].forEach(fx => {
    const cx = fx * 0.92, cz = fx * 0.38;
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.0, 0.55, 20), pbr(0xcbd5e1, 0.5, 0.1));
    basin.position.set(cx, 0.28, cz);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.58, 20), glassMat(0x38bdf8, 0.8));
    water.position.set(cx, 0.3, cz);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 1.3, 12), pbr(0xe2e8f0, 0.45, 0.1));
    ped.position.set(cx, 0.8, cz);
    const jet = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.6, 12), glassMat(0xbae6fd, 0.75));
    jet.rotation.x = Math.PI; jet.position.set(cx, 2.0, cz);
    const splash = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.12, 8, 16), glassMat(0xe0f2fe, 0.85));
    splash.rotation.x = Math.PI / 2; splash.position.set(cx, 2.75, cz);
    scene.add(basin, water, ped, jet, splash);
  });

  // 16 Pohon LEGO tepat di tengah sektor rumput (di antara jalur putih, tidak menginjak jalan)
  const treeCount = 16;
  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.3, 2.6, 8), pbr(0x78350f, 0.9, 0.02), treeCount);
  const crownInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.6, 1), pbr(0x15803d, 0.82, 0.02), treeCount);
  trunkInst.castShadow = crownInst.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < treeCount; i++) {
    const sector = i % 8;
    const a = (sector + 0.5) * (Math.PI / 4); // tepat di tengah antar jalur radial!
    const r = i < 8 ? 20 : 34;
    const tx = Math.cos(a) * r, tz = Math.sin(a) * r;
    dummy.position.set(tx, 1.4, tz); dummy.updateMatrix(); trunkInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(tx, 3.2, tz); dummy.updateMatrix(); crownInst.setMatrixAt(i, dummy.matrix);
  }
  scene.add(trunkInst, crownInst);

  // Layer 1: Running Line Merah (r = 42 s/d r = 46)
  const runTrack = new THREE.Mesh(new THREE.RingGeometry(42, 46, 64), pbr(0xdc2626, 0.85, 0.02));
  runTrack.rotation.x = -Math.PI / 2; runTrack.position.y = 0.032; runTrack.receiveShadow = true;
  scene.add(runTrack);
  [42.1, 44.0, 45.9].forEach(rr => {
    const rl = new THREE.Mesh(new THREE.RingGeometry(rr, rr + 0.12, 64), pbr(0xffffff, 0.8));
    rl.rotation.x = -Math.PI / 2; rl.position.y = 0.038;
    scene.add(rl);
  });

  // Layer 2: Jalur Pesepeda (r = 46 s/d r = 50) abu-abu gelap elegan + garis putih pembatas
  const bikeLane = new THREE.Mesh(new THREE.RingGeometry(46, 50, 64), pbr(0x334155, 0.85, 0.04));
  bikeLane.rotation.x = -Math.PI / 2; bikeLane.position.y = 0.032; bikeLane.receiveShadow = true;
  scene.add(bikeLane);
  [46.1, 48.0, 49.88].forEach(br => {
    const bl = new THREE.Mesh(new THREE.RingGeometry(br, br + 0.12, 64), pbr(0xffffff, 0.8));
    bl.rotation.x = -Math.PI / 2; bl.position.y = 0.038;
    scene.add(bl);
  });

  // Layer 3: Ring Road Melingkar Penuh (r = 50 s/d r = 62)
  const roadRing = new THREE.Mesh(new THREE.RingGeometry(50, 62, 64), pbr(0x1e293b, 0.85, 0.04));
  roadRing.rotation.x = -Math.PI / 2; roadRing.position.y = 0.025; roadRing.receiveShadow = true;
  scene.add(roadRing);

  const curbMat = pbr(0xcbd5e1, 0.75, 0.05);
  [50, 62, 68].forEach(cr => {
    const curb = new THREE.Mesh(new THREE.TorusGeometry(cr, 0.25, 8, 64), curbMat);
    curb.rotation.x = Math.PI / 2; curb.position.y = 0.12;
    scene.add(curb);
  });

  // Rumput Hijau di luar trotoar (r = 68 s/d r = 140) + 32 Pohon Beragam (Bulat & Cemara)
  const outerGrass = new THREE.Mesh(new THREE.RingGeometry(68, 140, 64), pbr(0x16a34a, 0.9, 0.02));
  outerGrass.rotation.x = -Math.PI / 2; outerGrass.position.y = 0.01; outerGrass.receiveShadow = true;
  scene.add(outerGrass);

  const oTrees = 32;
  const oTrunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.35, 2.8, 8), pbr(0x78350f, 0.9), oTrees);
  const oRound = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.8, 1), pbr(0x15803d, 0.82), oTrees / 2);
  const oPine = new THREE.InstancedMesh(new THREE.ConeGeometry(1.6, 3.6, 8), pbr(0x166534, 0.82), oTrees / 2);
  oTrunk.castShadow = oRound.castShadow = oPine.castShadow = true;
  for (let i = 0; i < oTrees; i++) {
    const a = (i / oTrees) * Math.PI * 2 + 0.1;
    const r = i % 2 === 0 ? 106 : 116;
    const tx = Math.cos(a) * r, tz = Math.sin(a) * r;
    dummy.position.set(tx, 1.4, tz); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); oTrunk.setMatrixAt(i, dummy.matrix);
    if (i % 2 === 0) {
      dummy.position.set(tx, 3.4, tz); dummy.updateMatrix(); oRound.setMatrixAt(i / 2, dummy.matrix);
    } else {
      dummy.position.set(tx, 3.8, tz); dummy.updateMatrix(); oPine.setMatrixAt((i - 1) / 2, dummy.matrix);
    }
  }
  scene.add(oTrunk, oRound, oPine);

  // Trotoar Lingkaran Luar (r = 62 s/d r = 68) bertekstur paving block
  const outerSidewalk = new THREE.Mesh(
    new THREE.RingGeometry(62, 68, 64),
    pbr(0xffffff, 0.85, 0.04, makePavingTexture(20))
  );
  outerSidewalk.rotation.x = -Math.PI / 2; outerSidewalk.position.y = 0.032; outerSidewalk.receiveShadow = true;
  scene.add(outerSidewalk);

  // Marka jalan putus-putus melingkar (InstancedMesh) di R = 56
  const dashGeo = new THREE.BoxGeometry(2.6, 0.04, 0.26);
  const dashMat = pbr(0xf8fafc, 0.6, 0.02);
  const dashInst = new THREE.InstancedMesh(dashGeo, dashMat, 60);
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 56, 0.035, Math.sin(a) * 56);
    dummy.rotation.set(0, -a + Math.PI / 2, 0);
    dummy.updateMatrix();
    dashInst.setMatrixAt(i, dummy.matrix);
  }
  scene.add(dashInst);

  // Zebra Cross + Lampu Merah Aktif di 4 arah (R = 56)
  const trafficLights = [];
  [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].forEach(ang => {
    const zc = new THREE.Group();
    for (let s = -2.0; s <= 2.0; s += 1.0) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.045, 0.5), dashMat);
      strip.position.set(56, 0.036, s);
      zc.add(strip);
    }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.6, 8), pbr(0x334155, 0.4, 0.7));
    pole.position.set(49.5, 2.3, 2.6);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.3, 0.4), pbr(0x0f172a, 0.5, 0.4));
    box.position.set(49.5, 4.2, 2.6);
    const red = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({color: 0xef4444}));
    red.position.set(49.5, 4.55, 2.82);
    const green = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({color: 0x22c55e}));
    green.position.set(49.5, 3.85, 2.82);
    const redB = red.clone(); redB.position.z = 2.38;
    const greenB = green.clone(); greenB.position.z = 2.38;
    zc.add(pole, box, red, green, redB, greenB);
    zc.rotation.y = ang;
    scene.add(zc);
    trafficLights.push({red, green}, {red: redB, green: greenB});
  });
  return trafficLights;
}

function createMRTViaduct(scene) {
  // Rel MRT Melayang Lingkar Penuh (r = 76) tanpa membelah tengah kota
  const ringTrack = new THREE.Mesh(new THREE.TorusGeometry(76, 1.25, 8, 96), pbr(0x475569, 0.7, 0.25));
  ringTrack.rotation.x = Math.PI / 2; ringTrack.position.y = 7.15;
  scene.add(ringTrack);

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 7.0, 10), pbr(0x475569, 0.82, 0.12));
    pillar.position.set(Math.cos(a) * 76, 3.5, Math.sin(a) * 76); pillar.castShadow = true;
    scene.add(pillar);
  }
}

function createMonas(scene) {
  const m = new THREE.Group();
  const stonePBR = makeProceduralPBR('#e2e8f0', '#f1f5f9', '#cbd5e1', 4, 4);
  const stoneMat = pbr(0xffffff, 0.65, 0.05, stonePBR);

  const step1 = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.8, 12.4), stoneMat);
  step1.position.y = 0.4; step1.castShadow = true; step1.receiveShadow = true;
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.0, 9.8), stoneMat);
  step2.position.y = 1.3; step2.castShadow = true; step2.receiveShadow = true;

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 2.7, 2.2, 4), stoneMat);
  cup.rotation.y = Math.PI / 4; cup.position.y = 2.9; cup.castShadow = true;
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.48, 20, 4), pbr(0xf8fafc, 0.5, 0.08));
  tower.rotation.y = Math.PI / 4; tower.position.y = 14; tower.castShadow = true;

  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.7, 2.3), pbr(0xcbd5e1, 0.55, 0.15));
  deck.position.y = 24.3;

  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 2.7, 16),
    new THREE.MeshStandardMaterial({color: 0xfacc15, metalness: 0.85, roughness: 0.2, emissive: 0xca8a04, emissiveIntensity: 0.45})
  );
  flame.position.y = 26.05;

  m.add(step1, step2, cup, tower, deck, flame);
  m.scale.set(1.5, 1.85, 1.5); // Monas jauh lebih besar & menjulang tinggi tanpa menggeser layout
  scene.add(m);
}

/** Lahan Persiapan Bangunan Baru setelah jalan melingkar kawasan monumen */
export const PREPARATION_LOTS = [
  {id: 'lot-west', x: -18, z: -40, w: 9, d: 6.5, label: 'NEW BUILDING LOT A'},
  {id: 'lot-east', x: 18, z: -40, w: 9, d: 6.5, label: 'NEW BUILDING LOT B'},
];

function createPreparationLots(scene) {
  const gravelPBR = makeProceduralPBR('#78716c', '#a8a29e', '#57534e', 3, 3);
  const lotMat = pbr(0xffffff, 0.92, 0.02, gravelPBR);
  const borderMat = pbr(0xf59e0b, 0.5, 0.2);
  const postMat = pbr(0xea580c, 0.45, 0.3);

  PREPARATION_LOTS.forEach(lot => {
    const g = new THREE.Group();
    g.position.set(lot.x, 0, lot.z);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(lot.w, 0.12, lot.d), pbr(0x64748b, 0.28, 0.05));
    pad.position.y = 0.06; pad.receiveShadow = true;
    g.add(pad);

    // LEGO Baseplate Studs (InstancedMesh) di atas kavling
    const studGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.08, 10);
    const studMat = pbr(0x94a3b8, 0.26, 0.05);
    const cols = Math.floor(lot.w) - 1;
    const rows = Math.floor(lot.d) - 1;
    const studInst = new THREE.InstancedMesh(studGeo, studMat, cols * rows);
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let sx = -cols / 2 + 0.5; sx < cols / 2; sx += 1) {
      for (let sz = -rows / 2 + 0.5; sz < rows / 2; sz += 1) {
        dummy.position.set(sx, 0.16, sz);
        dummy.updateMatrix();
        studInst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    g.add(studInst);

    // Garis batas & patok sudut
    const hw = lot.w / 2, hd = lot.d / 2;
    [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.9, 8), postMat);
      post.position.set(px, 0.45, pz); post.castShadow = true;
      g.add(post);
    });
    [[0, -hd, lot.w, 0.14], [0, hd, lot.w, 0.14], [-hw, 0, 0.14, lot.d], [hw, 0, 0.14, lot.d]].forEach(([bx, bz, bw, bd]) => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.1, bd), borderMat);
      line.position.set(bx, 0.05, bz);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.08, bd), postMat);
      rail.position.set(bx, 0.58, bz);
      g.add(line, rail);
    });

    g.add(makeLabel(lot.label, 2.2, '#f59e0b'));
    scene.add(g);
  });
}

function createJakartaSkyline(scene) {

  // 6 Arketipe Gedung Perkotaan Metaverse Beragam di belakang lahan persiapan & blok luar (diperlebar)
  const towers = [
    {x: -44, z: -44, w: 7.2, h: 25, d: 7.2, c: 0x334155, style: 'stepped'},
    {x: 50, z: -38, w: 7.0, h: 27, d: 7.0, c: 0x1e293b, style: 'cantilever'},
    {x: -58, z: -12, w: 6.8, h: 22, d: 6.8, c: 0x475569, style: 'angled'},
    {x: 58, z: 14, w: 7.0, h: 23, d: 7.0, c: 0x334155, style: 'fins'},
    {x: -20, z: -56, w: 7.6, h: 26, d: 6.8, c: 0x3b495e, style: 'void'},
    {x: 20, z: -56, w: 7.0, h: 28, d: 7.0, c: 0x1e293b, style: 'cylinder'},
  ];
  towers.forEach(t => {
    const g = new THREE.Group();
    g.position.set(t.x, 0, t.z);
    const podium = new THREE.Mesh(new THREE.BoxGeometry(t.w + 1.4, 3.2, t.d + 1.4), pbr(0x334155, 0.7, 0.2));
    podium.position.y = 1.6; podium.castShadow = true;
    g.add(podium);

    if (t.style === 'stepped') {
      [0, 1, 2].forEach(s => {
        const sh = t.h * 0.34;
        const sw = t.w - s * 1.4;
        const blk = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sw), pbr(t.c, 0.5, 0.25));
        blk.position.y = 3.2 + s * sh + sh / 2; blk.castShadow = true;
        const gl = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.1, sh * 0.65, sw - 0.8), glassMat(0x7dd3fc, 0.78));
        gl.position.y = blk.position.y;
        g.add(blk, gl);
      });
    } else if (t.style === 'cantilever') {
      const core = new THREE.Mesh(new THREE.BoxGeometry(t.w * 0.65, t.h * 0.55, t.d * 0.65), pbr(t.c, 0.55, 0.25));
      core.position.y = 3.2 + t.h * 0.275; core.castShadow = true;
      const topBlk = new THREE.Mesh(new THREE.BoxGeometry(t.w * 1.15, t.h * 0.42, t.d * 0.9), glassMat(0x38bdf8, 0.82));
      topBlk.position.set(1.2, 3.2 + t.h * 0.74, 0); topBlk.castShadow = true;
      g.add(core, topBlk);
    } else if (t.style === 'angled') {
      const b = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), pbr(t.c, 0.55, 0.25));
      b.position.y = t.h / 2; b.castShadow = true;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(t.w * 0.72, 5.5, 4), glassMat(0xbae6fd, 0.85));
      crown.rotation.y = Math.PI / 4; crown.position.y = t.h + 2.75;
      g.add(b, crown);
    } else if (t.style === 'fins') {
      const b = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), glassMat(0x7dd3fc, 0.78));
      b.position.y = t.h / 2; b.castShadow = true;
      g.add(b);
      for (let fx = -t.w / 2 + 0.8; fx <= t.w / 2 - 0.8; fx += 1.4) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, t.h - 2, t.d + 0.35), pbr(0xe2e8f0, 0.4, 0.5));
        fin.position.set(fx, t.h / 2 + 1, 0);
        g.add(fin);
      }
    } else if (t.style === 'void') {
      [-t.w * 0.28, t.w * 0.28].forEach(lx => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(t.w * 0.36, t.h, t.d), pbr(t.c, 0.5, 0.25));
        leg.position.set(lx, t.h / 2, 0); leg.castShadow = true;
        g.add(leg);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(t.w, 4.2, t.d * 0.85), glassMat(0x38bdf8, 0.85));
      bridge.position.y = t.h - 2.1;
      g.add(bridge);
    } else {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(t.w * 0.46, t.w * 0.54, t.h, 16), glassMat(0x7dd3fc, 0.8));
      cyl.position.y = t.h / 2; cyl.castShadow = true;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 5, 8), pbr(0xe2e8f0, 0.3, 0.85));
      spire.position.y = t.h + 2.5;
      g.add(cyl, spire);
    }
    scene.add(g);
  });

  // Taman Rumah Hobbit
  [[-36, -28], [-44, -28]].forEach(([hx, hz]) => {
    const h = new THREE.Group(); h.position.set(hx, 0, hz);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), pbr(0x22c55e, 0.85, 0.02));
    dome.scale.set(1.2, 0.85, 1.1); dome.castShadow = true;
    const door = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 16), pbr(0x92400e, 0.75, 0.05));
    door.rotation.x = Math.PI / 2; door.position.set(0, 1.1, 3.2);
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.45, 14), new THREE.MeshBasicMaterial({color: 0xfef08a}));
    win.position.set(1.5, 1.4, 2.9);
    h.add(dome, door, win); scene.add(h);
  });

  // Billboard di pinggir jalan (diposisikan agar tidak menghalangi pintu masuk stadion)
  [[-30, -10, 'WELCOME TO JAKARTA'], [30, 20, 'NDN CYBER SECURITY'], [28, 31, 'PT. NUTECH INTEGRASI']].forEach(([bx, bz, txt]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6, 10), pbr(0x334155, 0.4, 0.7));
    pole.position.set(bx, 3, bz);
    const board = makeLabel(txt, 6.5);
    board.position.set(bx, 6.2, bz); board.scale.set(6, 1.5, 1);
    scene.add(pole, board);
  });

  // IT Infrastructure (dipindah ke blok Tech/Projects di barat daya: -56, 26)
  const dc = new THREE.Group(); dc.position.set(-56, 0, 26);
  for (let i = 0; i < 3; i++) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 1.2), pbr(0x0f172a, 0.4, 0.6));
    rack.position.set((i - 1) * 1.8, 1.6, 0); rack.castShadow = true;
    const led = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.15, 0.08), new THREE.MeshBasicMaterial({color: i % 2 ? 0x22c55e : 0x38bdf8}));
    led.position.set((i - 1) * 1.8, 2.4, 0.62);
    dc.add(rack, led);
  }
  const bts = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.55, 12, 8), pbr(0x64748b, 0.4, 0.75));
  bts.position.set(4, 6, 0); bts.castShadow = true;
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), new THREE.MeshBasicMaterial({color: 0xef4444}));
  beacon.position.set(4, 12.2, 0);
  dc.add(bts, beacon, makeLabel('IT INFRASTRUCTURE', 5.5));
  scene.add(dc);

  // Tech Hub (digeser ke x: -56 agar simetris & bebas dari gedung Telkom University)
  const tech = new THREE.Group(); tech.position.set(-56, 0, 0);
  const baseTech = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5, 1.5, 24), pbr(0x1e293b, 0.5, 0.5));
  baseTech.position.y = 0.75;
  const domeTech = new THREE.Mesh(new THREE.SphereGeometry(4, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), glassMat(0x38bdf8, 0.75));
  domeTech.position.y = 1.5;
  const ringTech = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.18, 10, 36), new THREE.MeshBasicMaterial({color: 0x22d3ee}));
  ringTech.rotation.x = Math.PI / 2; ringTech.position.y = 3.2;
  tech.add(baseTech, domeTech, ringTech, makeLabel('TECH HUB', 7));
  scene.add(tech);

  // Halte Bus TransJakarta rapi di pinggir jalan
  const halte = new THREE.Group();
  halte.position.set(-20.4, 0, 6);
  const hDeck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 6.2), pbr(0x475569, 0.7, 0.1));
  hDeck.position.y = 0.08; hDeck.receiveShadow = true;
  const hRoof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 6.4), pbr(0x0284c7, 0.35, 0.4));
  hRoof.position.y = 2.8; hRoof.castShadow = true;
  [-2.6, 2.6].forEach(hz => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.7, 8), pbr(0xe2e8f0, 0.3, 0.7));
    p.position.set(-0.8, 1.4, hz);
    halte.add(p);
  });
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 3.4), pbr(0xf59e0b, 0.4, 0.2));
  bench.position.set(-0.5, 0.38, 0);
  // Telepon Halte WhatsApp
  const hPhone = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.4, 0.5), pbr(0x22c55e, 0.3, 0.2));
  hPhone.position.set(0.4, 0.9, -2.5);
  halte.add(hDeck, hRoof, bench, hPhone, makeLabel('TRANSJAKARTA BUS STOP', 3.7, '#0284c7'));
  scene.add(halte);

  // Billboard Contact besar resolusi tinggi (1024x384) di depan jalur MRT (z: -15.5, bebas tabrakan kereta)
  const bb = new THREE.Group();
  bb.position.set(0, 12.2, -15.5);
  const bbFrame = new THREE.Mesh(new THREE.BoxGeometry(14.5, 5.2, 0.45), pbr(0x0f172a, 0.4, 0.6));
  [-7.1, 7.1].forEach(px => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 13.8, 10), pbr(0x334155, 0.4, 0.7));
    leg.position.set(px, -6.9, 0);
    bb.add(leg);
  });
  const bbCanvas = document.createElement('canvas');
  bbCanvas.width = 1024; bbCanvas.height = 384;
  const bx = bbCanvas.getContext('2d');
  bx.fillStyle = '#0f172a'; bx.fillRect(0, 0, 1024, 384);
  bx.strokeStyle = '#f59e0b'; bx.lineWidth = 8; bx.strokeRect(10, 10, 1004, 364);
  bx.fillStyle = '#f59e0b'; bx.font = 'bold 28px Inter, sans-serif';
  bx.fillText('PORTFOLIO & CONTACT HUB', 48, 68);
  bx.fillStyle = '#ffffff'; bx.font = 'bold 46px Inter, sans-serif';
  bx.fillText('Muhammad Raga Titipan, S.T., M.T.', 48, 130);
  bx.fillStyle = '#cbd5e1'; bx.font = '26px Inter, sans-serif';
  bx.fillText('Full-Stack Developer & Cyber Security Specialist', 48, 178);
  bx.fillStyle = '#38bdf8'; bx.font = '24px Inter, sans-serif';
  bx.fillText('📧 mragatitipan@gmail.com   ·   📱 +62 852-8406-8684', 48, 240);
  bx.fillStyle = '#f8fafc'; bx.font = 'bold 24px Inter, sans-serif';
  bx.fillText('Visit Contact Building (Press E) for details & socials', 48, 315);
  // Kartu preview foto/profil di sisi kanan
  bx.fillStyle = '#1e293b'; bx.fillRect(790, 48, 190, 288);
  bx.strokeStyle = '#38bdf8'; bx.lineWidth = 4; bx.strokeRect(790, 48, 190, 288);
  bx.fillStyle = '#38bdf8'; bx.font = 'bold 54px Inter, sans-serif';
  bx.fillText('RGA', 828, 195);
  bx.fillStyle = '#94a3b8'; bx.font = '18px Inter, sans-serif';
  bx.fillText('3D PORTFOLIO', 818, 235);

  const bbTex = new THREE.CanvasTexture(bbCanvas);
  bbTex.colorSpace = THREE.SRGBColorSpace;
  const bbScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(13.8, 4.8),
    new THREE.MeshBasicMaterial({map: bbTex})
  );
  bbScreen.position.z = 0.25;
  bb.add(bbFrame, bbScreen);
  scene.add(bb);

  // Stadion Gelora Bung Karno di sisi utara belakang Monas (0, -50) menghadap selatan (0, 0)
  const st = new THREE.Group(); st.position.set(0, 0, -50); st.rotation.y = Math.PI;
  const oval = new THREE.Group(); oval.scale.set(2.8, 1.45, 1.95);
  const track = new THREE.Mesh(new THREE.RingGeometry(6.8, 9.2, 48), pbr(0xdc2626, 0.85, 0.02));
  track.rotation.x = -Math.PI / 2; track.position.y = 0.04;
  // Garis putih pembatas dalam, tengah, dan luar lintasan lari
  [6.82, 7.95, 9.08].forEach(r => {
    const lane = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.1, 48), pbr(0xffffff, 0.8, 0.0));
    lane.rotation.x = -Math.PI / 2; lane.position.y = 0.046;
    oval.add(lane);
  });
  const pitch = new THREE.Mesh(new THREE.BoxGeometry(28, 0.06, 18), pbr(0x16a34a, 0.9, 0.0));
  pitch.position.y = 0.05;
  const lineMat = pbr(0xffffff, 0.8, 0.0);
  const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 18), lineMat);
  centerLine.position.y = 0.06;
  const centerCircle = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.45, 28), lineMat);
  centerCircle.rotation.x = -Math.PI / 2; centerCircle.position.y = 0.065;
  // Kotak penalti kiri & kanan
  [-11.5, 11.5].forEach(px => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(5, 0.07, 9), lineMat);
    box.position.set(px, 0.058, 0);
    box.material = new THREE.MeshBasicMaterial({color: 0xffffff, wireframe: true});
    st.add(box);
  });
  // Gawang proporsional (lebar 4.4m, tinggi 2.1m, dalam 1.4m)
  [-13.6, 13.6].forEach(gx => {
    const goal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.1, 4.4), new THREE.MeshBasicMaterial({color: 0xffffff, wireframe: true}));
    goal.position.set(gx, 1.05, 0);
    st.add(goal);
  });
  // 4 Lampu Sorot Stadion
  [[-19, -13], [19, -13], [-19, 13], [19, 13]].forEach(([lx, lz]) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 11, 8), pbr(0x475569, 0.4, 0.6));
    tower.position.set(lx, 5.5, lz);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 0.7), new THREE.MeshBasicMaterial({color: 0xfef9c3}));
    lamp.position.set(lx, 11.2, lz);
    st.add(tower, lamp);
  });
  // Tribun & dinding luar melingkar dengan celah tepat selebar gerbang masuk (thetaLength)
  const innerSeats = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 9.5, 3.2, 40, 1, true, 0.14, Math.PI * 2 - 0.28), pbr(0xeab308, 0.75, 0.05, {side: THREE.DoubleSide}));
  innerSeats.rotation.y = Math.PI; innerSeats.position.y = 1.6;
  const outerWall = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 12.6, 4.8, 40, 1, true, 0.14, Math.PI * 2 - 0.28), pbr(0xe2e8f0, 0.7, 0.1, {side: THREE.DoubleSide}));
  outerWall.rotation.y = Math.PI; outerWall.position.y = 2.4;
  const blueRoof = new THREE.Mesh(new THREE.RingGeometry(9.4, 13.6, 40), pbr(0x2563eb, 0.5, 0.2, {side: THREE.DoubleSide}));
  blueRoof.rotation.x = -Math.PI / 2; blueRoof.position.y = 5.0;
  oval.add(track, innerSeats, outerWall, blueRoof);

  // Gerbang / Pintu Masuk Utama Stadion di sisi utara (z = -24.5 lokal)
  const gate = new THREE.Group();
  gate.position.set(0, 0, -24.5);
  [-3.2, 3.2].forEach(gx => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.2, 2.2), pbr(0x1e293b, 0.4, 0.4));
    pillar.position.set(gx, 3.1, 0); pillar.castShadow = true;
    gate.add(pillar);
  });
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.4, 2.4), pbr(0x2563eb, 0.35, 0.3));
  lintel.position.set(0, 5.8, 0); lintel.castShadow = true;
  // Gerbang terbuka khusus pintu masuk (tanpa daun pintu penghalang)
  gate.add(lintel, makeLabel('GATE A · ENTRANCE', 7.4, '#38bdf8'));

  st.add(oval, gate, pitch, centerLine, centerCircle, makeLabel('GELORA BUNG KARNO', 10.5, '#2563eb'));
  scene.add(st);

  // Tenda UMKM
  [[-16, 16, 0xef4444], [16, 16, 0x3b82f6], [-16, -16, 0x22c55e], [16, -16, 0xf59e0b]].forEach(([vx, vz, col]) => {
    const stall = new THREE.Group(); stall.position.set(vx, 0, vz);
    const cart = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 1.2), pbr(0x78350f, 0.8, 0.05));
    cart.position.y = 0.55; cart.castShadow = true;
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.8, 0.8, 4), pbr(col, 0.75, 0.05));
    canopy.position.y = 2.4; canopy.rotation.y = Math.PI / 4;
    stall.add(cart, canopy);
    scene.add(stall);
  });

  // Konstruksi + Tower Crane Besar dengan Kabin & Operator di dalamnya
  const site = new THREE.Group();
  site.position.set(34, 0, -34);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(7.5, 13, 7.5), new THREE.MeshStandardMaterial({color: 0x9ca3af, wireframe: true}));
  frame.position.y = 6.5;
  const core = new THREE.Mesh(new THREE.BoxGeometry(5, 9, 5), pbr(0x6b7280, 0.85, 0.1));
  core.position.y = 4.5;
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.65, 19, 0.65), pbr(0xeab308, 0.4, 0.6));
  mast.position.y = 9.5;
  const craneArm = new THREE.Group();
  craneArm.position.y = 19;
  const jib = new THREE.Mesh(new THREE.BoxGeometry(13, 0.55, 0.55), pbr(0xfacc15, 0.4, 0.6));
  jib.position.x = 3.2;

  // Kabin operator + karakter operator terlihat di dalam
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.6, 1.4), glassMat(0x38bdf8, 0.55));
  cabin.position.set(0.8, -0.7, 0.9);
  const opBody = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 8), pbr(0xea580c, 0.4));
  opBody.position.set(0.8, -0.9, 0.9);
  const opHead = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 12), pbr(0xfacc15, 0.3));
  opHead.position.set(0.8, -0.48, 0.9);
  const opHelmet = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), pbr(0xfef08a, 0.3));
  opHelmet.position.set(0.8, -0.38, 0.9);

  const trolley = new THREE.Group();
  trolley.position.set(4.5, -0.35, 0);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.2, 6), pbr(0x0f172a, 0.5, 0.8));
  cable.position.y = -2.1;
  const payload = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.4), pbr(0xf97316, 0.5, 0.2));
  payload.position.y = -4.2; payload.castShadow = true;
  trolley.add(cable, payload);
  craneArm.add(jib, cabin, opBody, opHead, opHelmet, trolley);
  craneArm.userData = {trolley, cable, payload};
  site.add(frame, core, mast, craneArm);

  // Eskavator + Pengemudi LEGO di area konstruksi
  const exc = new THREE.Group();
  exc.position.set(-5.2, 0, 1.5); exc.rotation.y = Math.PI / 4;
  const eTrack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 2.4), pbr(0x1e293b, 0.8));
  eTrack.position.y = 0.2;
  const eBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.8), pbr(0xfacc15, 0.35, 0.3));
  eBody.position.y = 0.85; eBody.castShadow = true;
  const eBoom = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.4, 0.3), pbr(0xeab308, 0.35, 0.3));
  eBoom.position.set(0, 1.8, 1.1); eBoom.rotation.x = Math.PI / 4;
  const eDriver = createLegoMinifig({shirtColor: 0xf97316, pantsColor: 0x0f172a, headStyle: 'cap'});
  eDriver.scale.setScalar(0.8); eDriver.position.set(0, 0.75, 0.2);
  exc.add(eTrack, eBody, eBoom, eDriver);

  // Forklift + Pengemudi LEGO di area konstruksi
  const fork = new THREE.Group();
  fork.position.set(5.2, 0, 1.5); fork.rotation.y = -Math.PI / 5;
  const fBody = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.8), pbr(0xf97316, 0.35, 0.3));
  fBody.position.y = 0.55; fBody.castShadow = true;
  const fMast = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.2, 0.15), pbr(0x1e293b, 0.4, 0.6));
  fMast.position.set(0, 1.1, 1.0);
  const fProng = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 1.0), pbr(0x64748b, 0.4, 0.7));
  fProng.position.set(0, 0.25, 1.5);
  const fDriver = createLegoMinifig({shirtColor: 0xeab308, pantsColor: 0x1e293b, headStyle: 'cap'});
  fDriver.scale.setScalar(0.8); fDriver.position.set(0, 0.5, -0.1);
  fork.add(fBody, fMast, fProng, fDriver);

  site.add(exc, fork);
  scene.add(site);

  // Helikopter Siaran Berita mengelilingi Monas
  const heli = new THREE.Group();
  const hBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 1.6, 8, 12), pbr(0xef4444, 0.3, 0.4));
  hBody.rotation.x = Math.PI / 2;
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 2.2), pbr(0xf8fafc, 0.35, 0.3));
  hTail.position.set(0, 0.15, -1.8);
  const hCam = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.45), pbr(0x0f172a, 0.4, 0.7));
  hCam.position.set(0, -0.65, 0.9);
  const mainRotor = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.06, 0.22), pbr(0x1e293b, 0.4, 0.7));
  mainRotor.position.y = 0.95;
  const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.14), pbr(0x1e293b, 0.4, 0.7));
  tailRotor.position.set(0.15, 0.25, -2.85);
  heli.add(hBody, hTail, hCam, mainRotor, tailRotor, makeLabel('NEWS TV', 1.8, '#ef4444'));
  heli.position.set(16, 22, 0);
  heli.userData = {mainRotor, tailRotor};
  scene.add(heli);

  // Pertandingan Sepak Bola Aktif di dalam Stadion (Bola + 2 Kiper + 6 Pemain)
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), pbr(0xf8fafc, 0.35, 0.1));
  ball.position.set(0, 0.34, 62); ball.castShadow = true;
  scene.add(ball);

  const gkL = createLegoMinifig({shirtColor: 0xfacc15, pantsColor: 0x0f172a, headStyle: 'cap'});
  gkL.position.set(-12.6, 0, 62); gkL.rotation.y = Math.PI / 2;
  const gkR = createLegoMinifig({shirtColor: 0x22c55e, pantsColor: 0x0f172a, headStyle: 'cap'});
  gkR.position.set(12.6, 0, 62); gkR.rotation.y = -Math.PI / 2;
  scene.add(gkL, gkR);

  const players = [
    {x: -5, z: 59, team: 0}, {x: -2, z: 65, team: 0}, {x: 3, z: 61, team: 0},
    {x: 5, z: 65, team: 1}, {x: 2, z: 59, team: 1}, {x: -3, z: 63, team: 1},
  ].map((p, i) => {
    const m = createLegoMinifig({
      shirtColor: p.team === 0 ? 0xef4444 : 0x2563eb,
      pantsColor: 0xffffff,
      headStyle: i % 2 ? 'roundedBox' : 'cylinder',
    });
    m.position.set(p.x, 0, p.z);
    scene.add(m);
    return {mesh: m, bx: p.x, bz: p.z, phase: i * 1.1};
  });

  const stadiumMatch = {
    update(dt, time, playerPos) {
      // Animasi Contact / WhatsApp Booth saat pemain mendekat
      const phoneSpot = (stadiumMatch.spots || []).find(s => s.type === 'phone');
      const pa = phoneSpot?.group?.userData?.phoneAnim;
      if (pa && playerPos) {
        const near = Math.hypot(playerPos.x - phoneSpot.x, playerPos.z - phoneSpot.z) < 8.0;
        pa.handset.position.y = 6.7 + (near ? Math.abs(Math.sin(time * 4)) * 0.4 : Math.sin(time * 1.5) * 0.1);
        pa.handset.rotation.z = near ? Math.sin(time * 16) * 0.14 : 0;
        const rs = near ? 1 + (time * 1.5) % 1.2 : 1;
        pa.ripple.scale.setScalar(rs);
        pa.ripple.material.opacity = near ? Math.max(0.1, 1 - (rs - 1) / 1.2) : 0.35;
      }
      const bx = Math.sin(time * 0.75) * 11.2;
      const bz = 62 + Math.sin(time * 1.15) * 6.5;
      ball.position.set(bx, 0.34 + Math.abs(Math.sin(time * 3.5)) * 0.35, bz);
      ball.rotation.x += dt * 5; ball.rotation.z += dt * 4;

      const gkZ = 62 + Math.max(-1.8, Math.min(1.8, bz - 62));
      gkL.position.z += (gkZ - gkL.position.z) * Math.min(1, dt * 4);
      gkR.position.z += (gkZ - gkR.position.z) * Math.min(1, dt * 4);

      // Pemain mengejar/mengoper bola
      players.forEach(pl => {
        const tx = pl.bx * 0.55 + bx * 0.45;
        const tz = pl.bz * 0.55 + bz * 0.45;
        const dx = tx - pl.mesh.position.x, dz = tz - pl.mesh.position.z;
        pl.mesh.position.x += dx * Math.min(1, dt * 2.2);
        pl.mesh.position.z += dz * Math.min(1, dt * 2.2);
        pl.mesh.rotation.y = Math.atan2(dx, dz);
        const sw = Math.sin(time * 10 + pl.phase) * 0.55;
        pl.mesh.userData.legL.rotation.x = sw; pl.mesh.userData.legR.rotation.x = -sw;
        pl.mesh.userData.armL.rotation.x = -sw * 0.7; pl.mesh.userData.armR.rotation.x = sw * 0.7;
      });
    },
  };

  // Penanda Jalan (CAREER PATH) & Blok Section (Education, Work, Projects)
  [
    [-21, 0, 3.2, 'CAREER PATH · WEST', '#f59e0b'],
    [21, 0, 3.2, 'CAREER PATH · EAST', '#f59e0b'],
    [-38, -22, 4.2, 'EDUCATION BLOCK · CAMPUS', '#dc2626'],
    [42, 6, 13.5, 'WORK & EXPERIENCE BLOCK', '#2563eb'],
    [-38, 22, 4.2, 'PROJECTS & TECH BLOCK', '#38bdf8'],
  ].forEach(([sx, sz, sy, txt, col]) => {
    const lbl = makeLabel(txt, sy, col);
    lbl.position.set(sx, sy, sz);
    scene.add(lbl);
  });

  return {craneArm, heli, stadiumMatch};
}

/** Arsitektur modular berlapis untuk 5 checkpoint Career Quest */
function createBuilding(spot) {
  const g = new THREE.Group();
  g.position.set(spot.x, 0, spot.z);
  g.rotation.y = Math.atan2(-spot.x, -spot.z); // Semua gedung menghadap titik pusat Monas (0, 0)

  const buildProcedural = () => {
    if (spot.type === 'telkom') {
      // Sejajar lurus menghadap +X (arah jalan & Monas)
      g.rotation.y = Math.PI / 2;
      // Gedung Telkom University versi LEGO megah: sayap lebar 14m, tinggi 13.5m, aksen list merah, menara tengah melengkung kaca biru
      const podium = new THREE.Mesh(new THREE.BoxGeometry(14.8, 2.0, 7.6), pbr(0xe2e8f0, 0.3, 0.08));
      podium.position.y = 1.0; podium.castShadow = true; podium.receiveShadow = true;
      const main = new THREE.Mesh(new THREE.BoxGeometry(14.0, 11.5, 6.6), pbr(0xf8fafc, 0.28, 0.05));
      main.position.y = 7.75; main.castShadow = true;
      // Aksen list merah tegas di tiap lantai & atap
      [2.8, 6.0, 9.2, 12.4, 13.8].forEach(ry => {
        const redBand = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.6, 6.9), pbr(0xb91c1c, 0.25, 0.1));
        redBand.position.y = ry;
        g.add(redBand);
      });
      // Deretan jendela sayap kiri & kanan (InstancedMesh)
      const winGeo = new THREE.BoxGeometry(1.1, 1.5, 0.12);
      const winMat = glassMat(0x38bdf8, 0.82);
      const winPos = [];
      [-6.5, -4.7, 4.7, 6.5].forEach(wx => {
        [4.4, 7.6, 10.8].forEach(wy => winPos.push([wx, wy, 3.45]));
      });
      const winInst = new THREE.InstancedMesh(winGeo, winMat, winPos.length);
      const dm = new THREE.Object3D();
      winPos.forEach(([wx, wy, wz], idx) => {
        dm.position.set(wx, wy, wz); dm.updateMatrix(); winInst.setMatrixAt(idx, dm.matrix);
      });
      // Bagian tengah menonjol melengkung + kaca biru reflektif vertikal
      const centerCurve = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.3, 14.2, 24), glassMat(0x1e3a8a, 0.88));
      centerCurve.position.set(0, 7.1, 1.8);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.35, 2.4), pbr(0x991b1b, 0.3, 0.4));
      canopy.position.set(0, 2.4, 4.9);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(8.6, 2.2, 4), pbr(0x7f1d1d, 0.35, 0.15));
      roof.position.y = 14.9; roof.rotation.y = Math.PI / 4;
      const tLogo = makeLogoBoard('assets/logo/telkom university.png', 3.4, 1.7);
      tLogo.position.set(0, 11.8, 5.25);
      g.add(podium, main, winInst, centerCurve, canopy, roof, tLogo);
    } else if (spot.type === 'rohtek') {
      // PT. Rohtek Amanah Global: Kompleks Industri & Engineering Hijau (#16a34a) Unik
      g.rotation.y = -Math.PI / 2;
      const greenMat = pbr(0x16a34a, 0.4, 0.15);
      const darkMat = pbr(0x1e293b, 0.5, 0.3);
      const podium = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.4, 7.6), darkMat);
      podium.position.y = 0.7; podium.castShadow = true;
      const hall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 6.8, 6.8), pbr(0xf8fafc, 0.5, 0.1));
      hall.position.y = 4.8; hall.castShadow = true;
      const greenBand = new THREE.Mesh(new THREE.BoxGeometry(10.9, 1.0, 7.0), greenMat);
      greenBand.position.y = 7.6;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.4, 6.9), glassMat(0x22c55e, 0.78));
      glass.position.y = 4.6;
      const bay = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.8, 0.2), darkMat);
      bay.position.set(0, 1.4, 3.45);
      const cMast = new THREE.Mesh(new THREE.BoxGeometry(0.55, 10.5, 0.55), greenMat);
      cMast.position.set(-5.6, 5.25, 0);
      const cJib = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.45, 0.45), pbr(0x4ade80, 0.4, 0.3));
      cJib.position.set(-3.0, 10.3, 0);
      const doz = new THREE.Group(); doz.position.set(-2.8, 0, 4.8);
      const dTrack = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.35, 2.0), darkMat); dTrack.position.y = 0.18;
      const dBody = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 1.5), pbr(0xfacc15, 0.35, 0.3)); dBody.position.y = 0.7;
      const dCab = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.7, 0.9), glassMat(0x38bdf8, 0.7)); dCab.position.set(0, 1.35, -0.15);
      const dBlade = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.75, 0.2), pbr(0x475569, 0.4, 0.7)); dBlade.position.set(0, 0.4, 1.15);
      doz.add(dTrack, dBody, dCab, dBlade);
      const fl = new THREE.Group(); fl.position.set(2.8, 0, 4.8);
      const fBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 1.5), greenMat); fBody.position.y = 0.45;
      const fMast = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.8, 0.12), darkMat); fMast.position.set(0, 0.95, 0.85);
      const fFork = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.9), pbr(0x94a3b8, 0.3, 0.8)); fFork.position.set(0, 0.25, 1.3);
      fl.add(fBody, fMast, fFork);
      const rLogo = makeLogoBoard('assets/logo/rohtek.jpg', 2.8, 1.3);
      rLogo.position.set(0, 6.6, 3.6);
      g.add(podium, hall, greenBand, glass, bay, cMast, cJib, doz, fl, rLogo);
    } else if (spot.type === 'nutech') {
      // PT. Nutech Integrasi: Brand Identity (#F26522 Oranye, #4A4F55 Abu-abu Metalik, #F5F7FA Putih)
      g.rotation.y = -Math.PI / 2;
      const whiteMat = pbr(0xf5f7fa, 0.72, 0.05);
      const metalMat = pbr(0x4a4f55, 0.35, 0.65);
      const orangeMat = pbr(0xf26522, 0.35, 0.25);

      const podium = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.4, 7.6), metalMat);
      podium.position.y = 0.7; podium.castShadow = true;
      const base = new THREE.Mesh(new THREE.BoxGeometry(10.8, 6.8, 6.8), whiteMat);
      base.position.y = 4.8; base.castShadow = true;
      const topTrim = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.45, 7.1), orangeMat);
      topTrim.position.y = 8.3;

      // Curtain Wall Kaca Reflektif + Mullions (vertikal & horizontal)
      const glass = new THREE.Mesh(new THREE.BoxGeometry(7.8, 4.6, 6.9), glassMat(0x1e3a5f, 0.85));
      glass.position.y = 4.6;
      for (let mx = -3.6; mx <= 3.6; mx += 1.8) {
        const vMul = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.7, 6.98), metalMat);
        vMul.position.set(mx, 4.6, 0);
        g.add(vMul);
      }
      [3.4, 4.6, 5.8].forEach(my => {
        const hMul = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.12, 6.98), metalMat);
        hMul.position.set(0, my, 0);
        g.add(hMul);
      });

      // Kisi-kisi / Louvers vertikal beraksen oranye di sisi kiri & kanan
      [-4.6, -4.2, 4.2, 4.6].forEach(lx => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.6, 0.35), orangeMat);
        fin.position.set(lx, 4.8, 3.45);
        g.add(fin);
      });

      // Kanopi Pintu Masuk + Tiang + Lampu Downlight Hangat + Planter Box & Bollard
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.25, 2.0), metalMat);
      canopy.position.set(0, 2.7, 4.3); canopy.castShadow = true;
      [-1.9, 1.9].forEach(px => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.7, 8), metalMat);
        pole.position.set(px, 1.35, 5.1);
        const planter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 0.8), metalMat);
        planter.position.set(px * 1.4, 0.25, 3.9);
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), pbr(0x16a34a, 0.8));
        bush.position.set(px * 1.4, 0.65, 3.9);
        g.add(pole, planter, bush);
      });
      const downlight = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.4), new THREE.MeshBasicMaterial({color: 0xfef08a}));
      downlight.position.set(0, 2.55, 4.3);
      // Bollards abu-abu dengan ujung oranye
      [-3.6, -1.8, 1.8, 3.6].forEach(bx => {
        const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.75, 8), metalMat);
        bol.position.set(bx, 0.38, 5.6);
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.14, 8), orangeMat);
        tip.position.set(bx, 0.78, 5.6);
        g.add(bol, tip);
      });

      // Signage Backdrop 3D (Neon Box / Fascia Panel menonjol) + Logo Nutech
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.75, 0.35), metalMat);
      fascia.position.set(0, 7.6, 3.6);
      const fasciaFrame = new THREE.Mesh(new THREE.BoxGeometry(3.92, 1.85, 0.25), orangeMat);
      fasciaFrame.position.set(0, 7.6, 3.52);
      const nLogo = makeLogoBoard('assets/logo/nutech.png', 3.1, 1.3);
      nLogo.position.set(0, 7.6, 3.82);

      // Rooftop Parapet + AC Units + Solar Panel + Miniatur Kereta/Pesawat/Kapal
      [[-5.25, 0, 0.3, 7.0], [5.25, 0, 0.3, 7.0], [0, -3.35, 10.8, 0.3], [0, 3.35, 10.8, 0.3]].forEach(([rx, rz, rw, rd]) => {
        const para = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.45, rd), whiteMat);
        para.position.set(rx, 8.75, rz);
        g.add(para);
      });
      const acUnit = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 1.0), metalMat);
      acUnit.position.set(-3.2, 8.85, -2.0);
      const solar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.4), pbr(0x1e3a8a, 0.2, 0.6));
      solar.rotation.x = 0.25; solar.position.set(3.2, 8.8, -2.0);

      const tr = new THREE.Group(); tr.position.set(0, 8.55, 0.6);
      const trBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 1.8), whiteMat); trBody.position.y = 0.7;
      const trWin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.6, 1.85), pbr(0x0f172a, 0.2, 0.6)); trWin.position.y = 0.9;
      tr.add(trBody, trWin);
      const pl = new THREE.Group(); pl.position.set(-3.4, 9.2, 0.6);
      const plFus = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.8, 12), whiteMat); plFus.rotation.z = Math.PI / 2;
      const plWing = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, 3.0), orangeMat);
      const plTail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.1), metalMat); plTail.position.set(-1.1, 0.4, 0);
      pl.add(plFus, plWing, plTail);
      const sh = new THREE.Group(); sh.position.set(3.4, 8.6, 0.6);
      const shHull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 1.3), metalMat); shHull.position.y = 0.32;
      const shCab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.65, 0.95), whiteMat); shCab.position.y = 0.95;
      const shFun = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.55, 8), orangeMat); shFun.position.set(-0.2, 1.45, 0);
      sh.add(shHull, shCab, shFun);

      g.add(podium, base, topTrim, glass, canopy, downlight, fascia, fasciaFrame, nLogo, acUnit, solar, tr, pl, sh, makeLabel(spot.name, 11.6, '#f26522'));
    } else if (spot.type === 'cakrawala') {
      // Cakrawala University: Gedung Kampus Megah (#0b465c & putih, bebas Z-fighting atap)
      g.rotation.y = -Math.PI / 2;
      const podium = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.5, 7.6), pbr(0x0b465c, 0.4, 0.15));
      podium.position.y = 0.75; podium.castShadow = true;
      const base = new THREE.Mesh(new THREE.BoxGeometry(10.6, 6.8, 6.6), pbr(0xf8fafc, 0.45, 0.08));
      base.position.y = 4.9; base.castShadow = true;
      const tealBand = new THREE.Mesh(new THREE.BoxGeometry(10.9, 1.2, 6.8), pbr(0x0b465c, 0.35, 0.15));
      tealBand.position.y = 7.95;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 9.2, 5.2), pbr(0x0b465c, 0.35, 0.15));
      wing.position.y = 4.8; wing.castShadow = true;
      const win = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.4, 6.75), glassMat(0x38bdf8, 0.8));
      win.position.y = 4.6;
      const can = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.3, 1.8), pbr(0x0b465c, 0.35, 0.2));
      can.position.set(0, 2.2, 4.1);
      const cLogo = makeLogoBoard('assets/logo/cakrawala.jpg', 2.6, 1.3);
      cLogo.position.set(0, 7.95, 3.55);
      g.add(podium, base, tealBand, wing, win, can, cLogo);
    } else if (spot.type === 'phone') {
      // Bangunan Telepon Besar (Contact / WhatsApp #25D366) + Animasi Ring & Ripple
      const booth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 6.4, 4.4), pbr(0x25d366, 0.28, 0.2));
      booth.position.y = 3.2; booth.castShadow = true;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.2, 4.5), glassMat(0xdcfce7, 0.75));
      glass.position.y = 3.2;
      const handset = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.42, 10, 18, Math.PI), pbr(0xffffff, 0.25, 0.3));
      handset.position.set(0, 6.7, 0);
      const ripple = new THREE.Mesh(
        new THREE.RingGeometry(2.8, 3.2, 32),
        new THREE.MeshBasicMaterial({color: 0x25d366, transparent: true, opacity: 0.7, side: THREE.DoubleSide})
      );
      ripple.rotation.x = -Math.PI / 2; ripple.position.y = 0.08;
      g.userData.phoneAnim = {handset, ripple};
      g.add(booth, glass, handset, ripple, makeLabel('Contact / WhatsApp', 9.2, '#25d366'));
    } else {
      // Portfolio Library (menghadap +Z ke Monas, tanpa tag mengambang di atap)
      const podium = new THREE.Mesh(new THREE.BoxGeometry(13.6, 1.4, 9.0), pbr(0x334155, 0.6, 0.2));
      podium.position.y = 0.7; podium.castShadow = true;
      const body = new THREE.Mesh(new THREE.BoxGeometry(12.6, 6.8, 8.0), pbr(0xf8fafc, 0.5, 0.08));
      body.position.y = 4.8; body.castShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.8, 8.8), pbr(0x1e293b, 0.4, 0.25));
      roof.position.y = 8.6; roof.castShadow = true;
      const ped = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.2, 4), pbr(0x3b82f6, 0.4, 0.2));
      ped.rotation.y = Math.PI / 4; ped.position.y = 10.1;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(9.6, 4.4, 8.15), glassMat(0x38bdf8, 0.82));
      glass.position.y = 4.8;
      // 4 Pilar klasik di fasad depan (+Z)
      [-4.8, -2.0, 2.0, 4.8].forEach(px => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 7.2, 12), pbr(0xe2e8f0, 0.5, 0.1));
        col.position.set(px, 4.4, 4.2); col.castShadow = true;
        g.add(col);
      });
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.3, 2.0), pbr(0x1e293b, 0.35, 0.5));
      canopy.position.set(0, 2.6, 4.8);
      g.add(podium, body, roof, ped, glass, canopy);
    }
  };

  const modelUrl = MODELS[spot.type];
  if (modelUrl) {
    loadOptionalGLB(modelUrl, g, buildProcedural);
  } else {
    buildProcedural();
  }
  return g;
}

/** Jalan Layang Kereta Api Beton Megah di Lingkaran Paling Ujung (r = 128) sebagai pembatas akhir dunia */
function createOuterElevatedRailway(scene, colliders) {
  const R = 128;
  const deck = new THREE.Mesh(new THREE.RingGeometry(R - 3.2, R + 3.2, 96), pbr(0x64748b, 0.78, 0.15, {side: THREE.DoubleSide}));
  deck.rotation.x = -Math.PI / 2; deck.position.y = 8.0; deck.receiveShadow = true;
  scene.add(deck);

  // Dinding parapet beton kiri & kanan
  [R - 3.0, R + 3.0].forEach(pr => {
    const para = new THREE.Mesh(new THREE.TorusGeometry(pr, 0.38, 8, 96), pbr(0x94a3b8, 0.7, 0.12));
    para.rotation.x = Math.PI / 2; para.position.y = 8.35;
    scene.add(para);
  });

  // Rel baja ganda
  [R - 1.1, R + 1.1].forEach(rr => {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.1, 6, 96), pbr(0xcbd5e1, 0.25, 0.85));
    rail.rotation.x = Math.PI / 2; rail.position.y = 8.12;
    scene.add(rail);
  });

  // Bantalan rel (InstancedMesh)
  const sleepInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 0.12, 3.2), pbr(0x334155, 0.85, 0.1), 120);
  const dm = new THREE.Object3D();
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    dm.position.set(Math.cos(a) * R, 8.05, Math.sin(a) * R);
    dm.rotation.set(0, -a, 0);
    dm.updateMatrix();
    sleepInst.setMatrixAt(i, dm.matrix);
  }
  scene.add(sleepInst);

  // 24 Pilar Beton Megah + Pier Cap (InstancedMesh) + Collider
  const pilCount = 24;
  const pilInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.9, 1.2, 7.6, 12), pbr(0x475569, 0.8, 0.12), pilCount);
  const capInst = new THREE.InstancedMesh(new THREE.BoxGeometry(6.2, 0.8, 2.8), pbr(0x64748b, 0.78, 0.12), pilCount);
  pilInst.castShadow = capInst.castShadow = true;
  for (let i = 0; i < pilCount; i++) {
    const a = (i / pilCount) * Math.PI * 2;
    const px = Math.cos(a) * R, pz = Math.sin(a) * R;
    dm.position.set(px, 3.8, pz); dm.rotation.set(0, 0, 0); dm.updateMatrix(); pilInst.setMatrixAt(i, dm.matrix);
    dm.position.set(px, 7.6, pz); dm.rotation.set(0, -a, 0); dm.updateMatrix(); capInst.setMatrixAt(i, dm.matrix);
    colliders.push({x: px, z: pz, r: 1.4});
  }
  scene.add(pilInst, capInst);
}

/** Bangun dunia dasar dari 0: hanya Monas, Taman Lingkaran (r=42), Ring Road (r=50..62), & Rel Layang (r=128). */
export function createWorld(scene, spotsData) {
  scene.background = new THREE.Color(WORLD.skyColor);
  scene.fog = new THREE.Fog(0xbae6fd, 90, 260);
  createLights(scene);
  const clouds = createClouds(scene);
  const trafficLights = createConcreteCityGround(scene);
  createMonas(scene);

  const colliders = [
    {x: 0, z: 0, hw: 9.4, hd: 9.4}, // Monas pusat diperbesar
    {x: -23, z: -9.5, r: 3.1},      // Kolam Air Mancur Kiri
    {x: 23, z: 9.5, r: 3.1},        // Kolam Air Mancur Kanan
  ];
  for (let i = 0; i < 16; i++) {
    const a = ((i % 8) + 0.5) * (Math.PI / 4);
    const r = i < 8 ? 20 : 34;
    colliders.push({x: Math.cos(a) * r, z: Math.sin(a) * r, r: 0.5});
  }
  createOuterElevatedRailway(scene, colliders);

  const spots = spotsData.map(s => {
    const g = createBuilding(s);
    g.scale.set(3.4, 2.0, 2.0); // Lebar penuh sektor pizza & sangat megah
    const yaw = Math.atan2(-s.x, -s.z);
    g.rotation.y = yaw;
    scene.add(g);

    // Jalan penghubung + curb pembatas sisi kiri & kanan dari trotoar (r=68) ke pintu gedung
    const dirX = Math.sin(yaw), dirZ = Math.cos(yaw);
    const rightX = dirZ, rightZ = -dirX;
    const path = new THREE.Mesh(new THREE.BoxGeometry(8, 0.06, 12), pbr(0xe2e8f0, 0.75, 0.05));
    path.position.set(s.x + dirX * 11, 0.03, s.z + dirZ * 11);
    path.rotation.y = yaw; path.receiveShadow = true;
    scene.add(path);
    [-4.2, 4.2].forEach(sideOff => {
      const pCurb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 12), pbr(0xcbd5e1, 0.75, 0.05));
      pCurb.position.set(s.x + dirX * 11 + rightX * sideOff, 0.11, s.z + dirZ * 11 + rightZ * sideOff);
      pCurb.rotation.y = yaw;
      scene.add(pCurb);
    });

    // Papan nama beton adaptif: ujung kanannya sejajar persis dengan sudut kanan gedung & bebas jalan masuk
    const bHalfW = s.type === 'telkom' ? 25.1 : 19.3; // setengah lebar aktual gedung setelah scale 3.4
    const availW = Math.max(4.5, bHalfW - 5.2);       // ruang aman antara tepi jalan masuk (+4.2) dan ujung kanan gedung
    const signScale = Math.min(1.35, availW / 9.6);
    const signHalfW = 4.8 * signScale;
    const signSide = s.type === 'telkom' ? -1 : 1;     // Telkom di kiri, Cakrawala di kanan agar simetris & tidak mepet Halte
    const signOffset = signSide * (bHalfW - signHalfW);
    const sign = makeConcreteSign(s.name, '#' + (s.color || 0x3b82f6).toString(16).padStart(6, '0'));
    sign.scale.setScalar(signScale);
    sign.position.set(s.x + dirX * 11 + rightX * signOffset, 0, s.z + dirZ * 11 + rightZ * signOffset);
    sign.rotation.y = yaw;
    scene.add(sign);

    colliders.push({x: s.x, z: s.z, r: 20.0});
    return {...s, group: g};
  });

  const stadiumMatch = {
    update(dt, time) {
      const isGreen = (time % 10) >= 6;
      trafficLights.forEach(tl => {
        tl.red.visible = !isGreen;
        tl.green.visible = isGreen;
      });
      activeCranes.forEach((arm, idx) => {
        arm.rotation.y = Math.sin(time * 0.45 + idx * 1.4) * 0.85;
      });
    },
  };

/** Area Konstruksi (Under Construction + Police Line + Crane Raksasa + Alat Berat) */
function createConstructionZone(scene, x, z, colliders) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const yaw = Math.atan2(-x, -z);
  g.rotation.y = yaw;

  // Struktur gedung setengah jadi + perancah
  const frame = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 12), new THREE.MeshStandardMaterial({color: 0x9ca3af, wireframe: true}));
  frame.position.y = 7;
  const core = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 8), pbr(0x64748b, 0.85, 0.1));
  core.position.y = 5; core.castShadow = true;

  // Crane Raksasa Dinamis (lengan + kabel + muatan bergerak)
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.9, 24, 0.9), pbr(0xeab308, 0.4, 0.6));
  mast.position.set(-7, 12, 0);
  const arm = new THREE.Group();
  arm.position.set(-7, 24, 0);
  const jib = new THREE.Mesh(new THREE.BoxGeometry(18, 0.8, 0.8), pbr(0xfacc15, 0.4, 0.6));
  jib.position.set(5, 0, 0);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 8, 6), pbr(0x0f172a, 0.5));
  cable.position.set(11, -4, 0);
  const load = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 2.2), pbr(0xf97316, 0.5));
  load.position.set(11, -8, 0);
  arm.add(jib, cable, load);
  g.userData.craneArm = arm;

  // Police Line / Garis Pembatas Kuning-Hitam mengelilingi area
  const tapeMat = pbr(0xfacc15, 0.5, 0.1);
  [[-10, 0, 0.18, 16], [10, 0, 0.18, 16], [0, -8, 20, 0.18], [0, 8, 20, 0.18]].forEach(([tx, tz, tw, td]) => {
    const tape = new THREE.Mesh(new THREE.BoxGeometry(tw, 0.16, td), tapeMat);
    tape.position.set(tx, 1.1, tz);
    g.add(tape);
  });

  // Eskavator kuning + pengemudi
  const exc = new THREE.Group(); exc.position.set(6, 0, 5.5);
  const eTrack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 3.2), pbr(0x0f172a, 0.8)); eTrack.position.y = 0.25;
  const eBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 2.4), pbr(0xfacc15, 0.35, 0.3)); eBody.position.y = 1.1;
  const eBoom = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.4, 0.4), pbr(0xeab308, 0.35, 0.3));
  eBoom.position.set(0, 2.4, 1.4); eBoom.rotation.x = Math.PI / 4;
  exc.add(eTrack, eBody, eBoom);

  const sign = makeConcreteSign('UNDER CONSTRUCTION', '#eab308');
  sign.position.set(0, 0, 9.5);
  g.add(frame, core, mast, arm, exc, sign);
  scene.add(g);
  colliders.push({x, z, r: 12.5});
  return arm;
}

  // 4 Halte Bus di setiap celah zebra cross (Timur, Barat, Utara, Selatan)
  [[74, 0], [-74, 0], [0, -74], [0, 74]].forEach(([hx, hz]) => {
    const h = makeBusStop();
    h.position.set(hx, 0, hz);
    h.rotation.y = Math.atan2(-hx, -hz);
    scene.add(h);
    colliders.push({x: hx, z: hz, r: 4.0});
  });

  // Masjid Agung Lebih Besar & Megah di sektor (32, -78) menghadap Monas
  const mq = new THREE.Group();
  mq.position.set(32, 0, -78);
  mq.rotation.y = Math.atan2(-32, 78);
  mq.scale.set(1.45, 1.45, 1.45);
  const mqBase = new THREE.Mesh(new THREE.BoxGeometry(22, 1.4, 18), pbr(0xe2e8f0, 0.6, 0.1));
  mqBase.position.y = 0.7; mqBase.castShadow = true;
  const mqHall = new THREE.Mesh(new THREE.BoxGeometry(18, 9.5, 14), pbr(0xf8fafc, 0.5, 0.05));
  mqHall.position.y = 6.1; mqHall.castShadow = true;
  const mqGlass = new THREE.Mesh(new THREE.BoxGeometry(13.5, 5.2, 14.15), glassMat(0x38bdf8, 0.85));
  mqGlass.position.y = 5.6;
  const mqDome = new THREE.Mesh(new THREE.SphereGeometry(6.0, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), pbr(0xf59e0b, 0.25, 0.75));
  mqDome.position.y = 10.8; mqDome.castShadow = true;
  [[-9.5, -7.5], [9.5, -7.5], [-9.5, 7.5], [9.5, 7.5]].forEach(([mx, mz]) => {
    const min = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.0, 20, 12), pbr(0xf8fafc, 0.5));
    min.position.set(mx, 10, mz); min.castShadow = true;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.6, 12), pbr(0xf59e0b, 0.25, 0.7));
    cap.position.set(mx, 21.3, mz);
    mq.add(min, cap);
  });
  const mqSign = makeConcreteSign('MASJID AGUNG', '#16a34a');
  mqSign.position.set(11, 0, 10);
  mq.add(mqBase, mqHall, mqGlass, mqDome, mqSign);
  scene.add(mq);
  colliders.push({x: 32, z: -78, r: 17.5});

  // 2 Sektor Lahan Kosong -> Area Konstruksi (Under Construction + Crane Bergerak)
  const activeCranes = [[-32, 78], [32, 78]].map(([cx, cz]) => createConstructionZone(scene, cx, cz, colliders));

  return {spots, colliders, craneArm: null, heli: null, stadiumMatch, clouds};
}
