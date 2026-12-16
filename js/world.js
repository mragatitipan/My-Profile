import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {WORLD, MODELS} from './config.js';
import {createLegoMinifig} from './player.js';

const gltfLoader = new GLTFLoader();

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
  sun.shadow.mapSize.set(2048, 2048);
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
    c.position.set(-55 + i * 12, 29 + (i % 3) * 4, -40 + (i % 4) * 22);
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

  const merdeka = new THREE.Mesh(
    new THREE.BoxGeometry(42, 0.08, 42),
    pbr(0xffffff, 0.78, 0.05, makeBatikVariant('kawung', 6))
  );
  merdeka.position.y = 0.04;
  merdeka.receiveShadow = true;
  scene.add(merdeka);

  // Trotoar luar konsisten di keempat sisi jalan (y_top = 0.05, bebas Z-fighting dengan pad bangunan)
  const walkNorth = new THREE.Mesh(
    new THREE.BoxGeometry(64.6, 0.05, 3.2),
    pbr(0xffffff, 0.8, 0.05, makeBatikVariant('megamendung', 5))
  );
  walkNorth.position.set(0, 0.025, -30.7); walkNorth.receiveShadow = true;
  const walkSouth = new THREE.Mesh(
    new THREE.BoxGeometry(64.6, 0.05, 3.2),
    pbr(0xffffff, 0.8, 0.05, makeBatikVariant('parang', 5))
  );
  walkSouth.position.set(0, 0.025, 30.7); walkSouth.receiveShadow = true;
  const walkWest = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.05, 58.2),
    pbr(0xffffff, 0.8, 0.05, makeBatikVariant('geometris', 5))
  );
  walkWest.position.set(-30.7, 0.025, 0); walkWest.receiveShadow = true;
  const walkEast = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.05, 58.2),
    pbr(0xffffff, 0.8, 0.05, makeBatikVariant('geometris', 5))
  );
  walkEast.position.set(30.7, 0.025, 0); walkEast.receiveShadow = true;
  scene.add(walkNorth, walkSouth, walkWest, walkEast);

  // 4 Jalan Besar Medan Merdeka bertekstur aspal (kotak sempurna 50x50 tanpa overlap di sudut)
  const roadPBR = makeProceduralPBR('#1e293b', '#273549', '#0f172a', 8, 2);
  const roadMat = pbr(0xffffff, 0.85, 0.04, roadPBR);
  [[0, -25, 57.2, 7.2], [0, 25, 57.2, 7.2], [-25, 0, 7.2, 42.8], [25, 0, 7.2, 42.8]].forEach(([x, z, w, d]) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), roadMat);
    r.position.set(x, 0.025, z);
    r.receiveShadow = true;
    scene.add(r);
  });

  // Trotoar & Curb di tepi Lapangan Merdeka + sisi luar jalan (±29)
  const curbMat = pbr(0xcbd5e1, 0.8, 0.05);
  [
    [0, -21.2, 42.8, 0.5], [0, 21.2, 42.8, 0.5], [-21.2, 0, 0.5, 42.8], [21.2, 0, 0.5, 42.8],
    [0, -29.0, 58.6, 0.7], [0, 29.0, 58.6, 0.7], [-29.0, 0, 0.7, 58.6], [29.0, 0, 0.7, 58.6],
  ].forEach(([x, z, w, d]) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), curbMat);
    curb.position.set(x, 0.07, z);
    curb.receiveShadow = true;
    scene.add(curb);
  });

  // Marka jalan putih (InstancedMesh untuk performa tinggi)
  const lineGeo = new THREE.BoxGeometry(1, 0.06, 1);
  const lineMat = pbr(0xf8fafc, 0.6, 0.02);
  const lineMatrices = [];
  const dummy = new THREE.Object3D();
  for (let i = -24; i <= 24; i += 6) {
    [[i, -25, 2.6, 0.2], [i, 25, 2.6, 0.2], [-25, i, 0.2, 2.6], [25, i, 0.2, 2.6]].forEach(([x, z, w, d]) => {
      dummy.position.set(x, 0.035, z);
      dummy.scale.set(w, 1, d);
      dummy.updateMatrix();
      lineMatrices.push(dummy.matrix.clone());
    });
  }
  [[-21, -25], [21, -25], [-21, 25], [21, 25]].forEach(([zx, zz]) => {
    for (let s = -2.4; s <= 2.4; s += 1.2) {
      dummy.position.set(zx, 0.038, zz + s);
      dummy.scale.set(1.8, 1, 0.45);
      dummy.updateMatrix();
      lineMatrices.push(dummy.matrix.clone());
    }
  });
  const lineInst = new THREE.InstancedMesh(lineGeo, lineMat, lineMatrices.length);
  lineMatrices.forEach((m, idx) => lineInst.setMatrixAt(idx, m));
  scene.add(lineInst);

  // Rambu lalu lintas
  [[-21, -21], [21, -21], [-21, 21], [21, 21]].forEach(([x, z]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.6, 10), pbr(0x334155, 0.4, 0.7));
    pole.position.set(x, 2.3, z); pole.castShadow = true;
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.35, 0.42), pbr(0x0f172a, 0.5, 0.4));
    box.position.set(x, 4.25, z);
    const red = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), new THREE.MeshBasicMaterial({color: 0xef4444}));
    red.position.set(x, 4.6, z + 0.22);
    const green = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), new THREE.MeshBasicMaterial({color: 0x22c55e}));
    green.position.set(x, 3.9, z + 0.22);
    scene.add(pole, box, red, green);
  });

  // Pepohonan berlapis & Lampu Jalan (InstancedMesh)
  const treeCoords = [
    [-18, -18], [18, -18], [-18, 18], [18, 18],
    [-29, -18], [-29, 18], [29, -18], [29, 18],
    [-12, -29], [12, -29], [-12, 29], [12, 29],
  ];
  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 8), pbr(0x78350f, 0.9, 0.02), treeCoords.length);
  const crown1Inst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.35, 1), pbr(0x15803d, 0.85, 0.02), treeCoords.length);
  const crown2Inst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.95, 1), pbr(0x22c55e, 0.85, 0.02), treeCoords.length);
  trunkInst.castShadow = crown1Inst.castShadow = crown2Inst.castShadow = true;
  treeCoords.forEach(([tx, tz], i) => {
    dummy.scale.set(1, 1, 1);
    dummy.position.set(tx, 1.1, tz); dummy.updateMatrix(); trunkInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(tx, 2.6, tz); dummy.updateMatrix(); crown1Inst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(tx + 0.25, 3.45, tz - 0.15); dummy.updateMatrix(); crown2Inst.setMatrixAt(i, dummy.matrix);
  });
  scene.add(trunkInst, crown1Inst, crown2Inst);

  const lampCoords = [[-21, -10], [-21, 10], [21, -10], [21, 10], [-10, -21], [10, -21], [-10, 21], [10, 21]];
  const lampPoleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.12, 4.4, 8), pbr(0x1e293b, 0.35, 0.75), lampCoords.length);
  const lampHeadInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({color: 0xfef9c3}), lampCoords.length);
  lampCoords.forEach(([lx, lz], i) => {
    dummy.scale.set(1, 1, 1);
    dummy.position.set(lx, 2.2, lz); dummy.updateMatrix(); lampPoleInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(lx, 4.5, lz); dummy.updateMatrix(); lampHeadInst.setMatrixAt(i, dummy.matrix);
  });
  scene.add(lampPoleInst, lampHeadInst);
}

function createMRTViaduct(scene) {
  const deck = new THREE.Mesh(new THREE.BoxGeometry(126, 0.65, 4.4), pbr(0x64748b, 0.8, 0.15));
  deck.position.set(0, 7.15, -20); deck.castShadow = true; deck.receiveShadow = true;
  scene.add(deck);

  // Parapet kiri-kanan viaduct
  [-2.05, 2.05].forEach(zOff => {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(126, 0.55, 0.25), pbr(0x94a3b8, 0.75, 0.1));
    parapet.position.set(0, 7.75, -20 + zOff);
    scene.add(parapet);
  });

  // Pilar penyangga + pier cap
  for (let x = -50; x <= 50; x += 16) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 6.6, 12), pbr(0x475569, 0.82, 0.12));
    pillar.position.set(x, 3.3, -20); pillar.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.6, 4.2), pbr(0x64748b, 0.8, 0.12));
    cap.position.set(x, 6.65, -20);
    scene.add(pillar, cap);
  }

  const ringTrack = new THREE.Mesh(new THREE.TorusGeometry(96, 1.15, 8, 96), pbr(0x475569, 0.7, 0.25));
  ringTrack.rotation.x = Math.PI / 2; ringTrack.position.y = 6.2;
  scene.add(ringTrack);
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

  // IT Infrastructure (digeser ke x: 50 agar bebas dari trotoar & gedung Rohtek/Nutech)
  const dc = new THREE.Group(); dc.position.set(50, 0, 0);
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
  halte.add(hDeck, hRoof, bench, makeLabel('TRANSJAKARTA BUS STOP', 3.7, '#0284c7'));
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

  // Stadion Bola Besar Proporsional (lapangan 28x18m, gawang 4.4x2.1m, pintu masuk utara lebar)
  const st = new THREE.Group(); st.position.set(0, 0, 62);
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
    update(dt, time) {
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
    [38, 0, 4.2, 'WORK & EXPERIENCE BLOCK', '#2563eb'],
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
      g.add(podium, main, winInst, centerCurve, canopy, roof, makeLabel(spot.name, 16.8, '#dc2626'));
    } else if (spot.type === 'rohtek') {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.65, 10, 16), pbr(0xe2e8f0, 0.65, 0.15));
      tower.position.set(0, 5, 0); tower.castShadow = true;
      const head = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.2, 3.5), pbr(0x475569, 0.5, 0.45));
      head.position.set(0, 10.2, 0); head.castShadow = true;
      const silo = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 7, 16), pbr(0xcbd5e1, 0.45, 0.55));
      silo.position.set(-3.2, 3.5, -1); silo.castShadow = true;
      const hall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.9, 4.6), pbr(0x94a3b8, 0.6, 0.3));
      hall.position.set(2.8, 1.45, 0.5); hall.castShadow = true;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.2, 10), pbr(0xf97316, 0.35, 0.7));
      pipe.rotation.z = Math.PI / 2; pipe.position.set(-1.6, 5.2, -0.5);
      g.add(tower, head, silo, hall, pipe, makeLabel(spot.name, 13.0, '#f97316'));
    } else if (spot.type === 'nutech') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.2, 6.2), pbr(0xf1f5f9, 0.6, 0.1));
      base.position.y = 2.1; base.castShadow = true;
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.25, 8.7, 20, 1, false, 0, Math.PI), pbr(0x1d4ed8, 0.35, 0.45));
      arch.rotation.z = Math.PI / 2; arch.position.y = 4.2;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.5, 6.3), pbr(0xf97316, 0.4, 0.3));
      stripe.position.y = 3.8;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.4, 6.26), glassMat(0x38bdf8, 0.8));
      glass.position.y = 2.0;
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 1.5), pbr(0x1e293b, 0.3, 0.7));
      canopy.position.set(0, 2.5, 3.5);
      g.add(base, arch, stripe, glass, canopy, makeLabel(spot.name, 8.8, '#2563eb'));
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(6.2, 5.6, 6.2), pbr(0xf1f5f9, 0.65, 0.1));
      body.position.y = 2.8; body.castShadow = true; body.receiveShadow = true;
      const accent = new THREE.Mesh(new THREE.BoxGeometry(6.35, 0.8, 6.35), pbr(spot.color, 0.4, 0.25));
      accent.position.y = 5.3;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.3, 6.28), glassMat(0x38bdf8, 0.82));
      glass.position.y = 3.2;
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 0.16), pbr(0x0f172a, 0.3, 0.6));
      door.position.set(0, 1.1, 3.12);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.2), pbr(0x1e293b, 0.35, 0.7));
      canopy.position.set(0, 2.35, 3.6);
      g.add(body, accent, glass, door, canopy, makeLabel(spot.name, 7.4));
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

/** Bangun dunia Mini Jakarta. Return {spots, colliders, craneArm, heli, stadiumMatch, clouds}. */
export function createWorld(scene, spotsData) {
  scene.background = new THREE.Color(WORLD.skyColor);
  scene.fog = new THREE.Fog(0xbae6fd, 68, 165);
  createLights(scene);
  const clouds = createClouds(scene);
  createConcreteCityGround(scene);
  createMRTViaduct(scene);
  createMonas(scene);
  createPreparationLots(scene);
  const {craneArm, heli, stadiumMatch} = createJakartaSkyline(scene);

  // Siapkan kavling karier terukur (LEGO baseplate + patok sudut) untuk setiap milestone Career Quest
  const careerPlotMat = pbr(0x475569, 0.3, 0.05);
  const careerPostMat = pbr(0xf59e0b, 0.4, 0.3);
  const spots = spotsData.map(s => {
    const plot = new THREE.Group();
    plot.position.set(s.x, 0, s.z);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(12, 0.09, 9), careerPlotMat);
    pad.position.y = 0.045; pad.receiveShadow = true;
    plot.add(pad);
    [[-5.8, -4.3], [5.8, -4.3], [-5.8, 4.3], [5.8, 4.3]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.6, 8), careerPostMat);
      post.position.set(px, 0.3, pz);
      plot.add(post);
    });
    scene.add(plot);

    const g = createBuilding(s);
    scene.add(g);
    return {...s, group: g, plotSize: {w: 12, d: 9}};
  });

  const colliders = [
    // Monas pusat (podium + tugu)
    {x: 0, z: 0, hw: 6.2, hd: 6.2},
    // 5 Gedung Career Quest (mundur seragam di x = ±42, z = -40, jauh dari trotoar ±32.3)
    {x: -42, z: -8, hw: 4.2, hd: 7.4},  // Telkom University
    {x: 42, z: -12, hw: 5.2, hd: 3.0},  // Rohtek
    {x: 42, z: 12, hw: 4.5, hd: 3.3},   // Nutech
    {x: -42, z: 12, hw: 3.3, hd: 3.3},  // Projects
    {x: 0, z: -40, hw: 3.3, hd: 3.3},   // Contact
    // Landmark Skyline
    {x: -56, z: 0, r: 5.0},             // Tech Hub bebas tabrakan Telkom
    {x: 50, z: 0, hw: 4.2, hd: 2.0},    // Data Center bebas tabrakan
    {x: -20.4, z: 6, hw: 1.3, hd: 3.3}, // Halte
    {x: 34, z: -34, hw: 3.2, hd: 3.2},  // Konstruksi
    // Towers
    {x: -34, z: -34, hw: 4.2, hd: 4.2},
    {x: 42, z: -30, hw: 4.2, hd: 4.2},
    {x: -44, z: -12, hw: 4.2, hd: 4.2},
    {x: 44, z: 14, hw: 4.2, hd: 4.2},
    {x: -18, z: -43, hw: 4.5, hd: 4.2},
    {x: 18, z: -43, hw: 4.2, hd: 4.2},
    // Rumah Hobbit
    {x: -36, z: -28, r: 3.5},
    {x: -44, z: -28, r: 3.5},
  ];
  for (let x = -50; x <= 50; x += 16) colliders.push({x, z: -20, r: 0.9});
  // Collider dinding stadion besar (menyisakan pintu masuk lebar di sisi utara)
  for (let a = 0.45; a < Math.PI * 2 - 0.45; a += 0.25) {
    colliders.push({x: Math.sin(a) * 34, z: 62 - Math.cos(a) * 24, r: 1.8});
  }

  return {spots, colliders, craneArm, heli, stadiumMatch, clouds};
}
