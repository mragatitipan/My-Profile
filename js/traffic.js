import * as THREE from 'three';
import {createLegoMinifig} from './player.js';
import {getLang} from './i18n.js';

const pbr = (color, roughness = 0.65, metalness = 0.15) =>
  new THREE.MeshStandardMaterial({color, roughness, metalness});

function addWheels(group, coords, radius = 0.28, width = 0.22) {
  const wheelMat = pbr(0x0f172a, 0.85, 0.1);
  const rimMat = pbr(0xcbd5e1, 0.3, 0.7);
  const wheels = [];
  coords.forEach(([wx, wz]) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, radius, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 14), wheelMat);
    tire.rotation.z = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.55, radius * 0.55, width + 0.02, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    wGroup.add(tire, rim);
    group.add(wGroup);
    wheels.push(wGroup);
  });
  group.userData.wheels = wheels;
  group.userData.wheelRadius = radius;
}

function makeCar(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.65, 3.25), pbr(color, 0.35, 0.45));
  body.position.y = 0.55; body.castShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.58, 1.65), pbr(0xe2e8f0, 0.2, 0.3));
  cabin.position.set(0, 1.15, -0.1); cabin.castShadow = true;
  g.add(body, cabin);
  addWheels(g, [[-0.82, 1.0], [0.82, 1.0], [-0.82, -1.0], [0.82, -1.0]], 0.26, 0.2);
  return g;
}

function makeAngkot() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.35, 3.4), pbr(0x38bdf8, 0.4, 0.3));
  body.position.y = 0.92; body.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.25, 3.42), pbr(0xfacc15, 0.5, 0.2));
  stripe.position.y = 0.78;
  g.add(body, stripe);
  addWheels(g, [[-0.85, 1.1], [0.85, 1.1], [-0.85, -1.1], [0.85, -1.1]], 0.28, 0.22);
  return g;
}

function makeBus() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 6.8), pbr(0x1d4ed8, 0.4, 0.3));
  body.position.y = 1.45; body.castShadow = true;
  const win = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.8, 6.2), pbr(0xbae6fd, 0.15, 0.4));
  win.position.y = 1.9;
  g.add(body, win);
  // 6 roda bus yang terlihat jelas menapak di jalan
  addWheels(g, [[-1.05, 2.2], [1.05, 2.2], [-1.05, -1.2], [1.05, -1.2], [-1.05, -2.4], [1.05, -2.4]], 0.38, 0.28);
  return g;
}

function makeMotor(color) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 1.5), pbr(color, 0.35, 0.45));
  frame.position.y = 0.5; frame.castShadow = true;
  const rider = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 4, 8), pbr(0x1e293b, 0.75, 0.05));
  rider.position.set(0, 1.05, -0.1);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 12), pbr(0xf8fafc, 0.3, 0.3));
  helmet.position.set(0, 1.6, -0.05);
  g.add(frame, rider, helmet);
  addWheels(g, [[0, 0.55], [0, -0.55]], 0.24, 0.14);
  return g;
}

function makeCargoTrain() {
  const g = new THREE.Group();
  const loco = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.2, 2.5), pbr(0xdc2626, 0.4, 0.35));
  loco.position.set(8.2, 1.2, 0); loco.castShadow = true;
  g.add(loco);
  [0xf59e0b, 0x22c55e, 0x3b82f6].forEach((col, idx) => {
    const flat = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.45, 2.4), pbr(0x334155, 0.6, 0.4));
    flat.position.set(-idx * 8.0, 0.35, 0);
    const box = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.7, 2.2), pbr(col, 0.45, 0.2));
    box.position.set(-idx * 8.0, 1.4, 0); box.castShadow = true;
    g.add(flat, box);
  });
  return g;
}

function makeExpressTrain() {
  const g = new THREE.Group();
  for (let i = -1; i <= 1; i++) {
    const car = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.9, 2.4), pbr(0x0f172a, 0.25, 0.6));
    car.position.set(i * 8.2, 1.1, 0); car.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(7.85, 0.35, 2.44), pbr(0xf59e0b, 0.3, 0.5));
    stripe.position.set(i * 8.2, 1.1, 0);
    g.add(car, stripe);
  }
  return g;
}

function makeMRT() {
  const g = new THREE.Group();
  for (let i = -1; i <= 1; i++) {
    const car = new THREE.Mesh(new THREE.BoxGeometry(7.5, 2.0, 2.4), pbr(0xf8fafc, 0.35, 0.4));
    car.position.set(i * 8.0, 1.1, 0); car.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(7.55, 0.4, 2.44), pbr(0x2563eb, 0.4, 0.3));
    stripe.position.set(i * 8.0, 0.7, 0);
    g.add(car, stripe);
  }
  g.position.set(-40, 7.55, -20);
  return g;
}

const HEAD_STYLES = ['cylinder', 'roundedBox', 'faceted', 'cap', 'visor', 'headset'];
const RAGA_CHATS_EN = [
  '💬 "This 3D LEGO portfolio by Muhammad Raga Titipan is awesome!"',
  '💬 "Right! From Telkom University to Nutech Integrasi, every Career Quest is interactive."',
  '💬 "I heard Raga also specializes in Cyber Security & Full-Stack Web Development."',
  '💬 "Let\'s check out Gelora Bung Karno Stadium or the Contact Billboard above the MRT!"',
];
const RAGA_CHATS_ID = [
  '💬 "Keren banget ya portfolio 3D LEGO buatan Muhammad Raga Titipan ini!"',
  '💬 "Iya, dari Telkom University sampai Nutech Integrasi semua ada di Career Quest!"',
  '💬 "Katanya Raga juga jago Cyber Security & Full-Stack Web Development lho."',
  '💬 "Yuk cobain masuk ke Gelora Bung Karno atau cek Billboard Contact di atas MRT!"',
];

/** Transportasi umum (roda berputar), NPC pejalan kaki, NPC jajan di gerobak, & obrolan tentang Raga. */
export function createTraffic(scene) {
  const vehicles = [];
  const npcs = [];
  const stallNPCs = [];
  const colors = [0xef4444, 0x3b82f6, 0x22c55e, 0xeab308, 0xf97316, 0x8b5cf6];

  const mrt = makeMRT();
  mrt.position.set(-40, 7.55, -21.1);
  scene.add(mrt);

  // Kereta MRT arah berlawanan
  const mrt2 = makeMRT();
  mrt2.position.set(40, 7.55, -18.9);
  scene.add(mrt2);

  // 3 Jenis Kereta di jalur lingkar luar (r = 96): Komersil, Kargo/Muatan, & Ekspres
  const ringTrains = [
    {mesh: makeMRT(), angle: 0},
    {mesh: makeCargoTrain(), angle: (Math.PI * 2) / 3},
    {mesh: makeExpressTrain(), angle: (Math.PI * 4) / 3},
  ];
  ringTrains.forEach(rt => {
    rt.mesh.position.set(Math.cos(rt.angle) * 96, 6.8, Math.sin(rt.angle) * 96);
    scene.add(rt.mesh);
  });

  const loopFleet = [
    {mesh: makeBus(), p: 0, baseSpeed: 5.8, len: 7.5},
    {mesh: makeAngkot(), p: 28, baseSpeed: 9.5, len: 4.0},
    {mesh: makeMotor(colors[3]), p: 56, baseSpeed: 15.0, len: 2.5},
    {mesh: makeCar(colors[0]), p: 84, baseSpeed: 13.5, len: 4.0},
    {mesh: makeAngkot(), p: 112, baseSpeed: 6.5, len: 4.0},
    {mesh: makeMotor(colors[4]), p: 142, baseSpeed: 14.5, len: 2.5},
    {mesh: makeCar(colors[2]), p: 172, baseSpeed: 10.2, len: 4.0},
  ];
  loopFleet.forEach(v => { scene.add(v.mesh); vehicles.push(v); });

  const spots = [[-15,-12],[15,-12],[-15,12],[15,12],[-32,-8],[32,-8],[-32,8],[32,8],[-38,30],[38,30],[-10,-32],[10,-32]];
  for (let i = 0; i < 24; i++) {
    const mesh = createLegoMinifig({
      shirtColor: colors[i % colors.length],
      pantsColor: i % 2 ? 0x1e293b : 0x334155,
      hairColor: 0x1e293b,
      headStyle: HEAD_STYLES[i % HEAD_STYLES.length],
    });
    const [cx, cz] = spots[i % spots.length];
    const angle = (i * 1.7) % (Math.PI * 2);
    const radius = 2.5 + (i % 3) * 1.5;
    scene.add(mesh);
    npcs.push({mesh, cx, cz, angle, radius, speed: (i % 2 ? 1 : -1) * (0.4 + (i % 3) * 0.15), phase: i * 0.7});
  }

  for (let i = 0; i < 6; i++) {
    const mesh = createLegoMinifig({shirtColor: 0xf43f5e, pantsColor: 0x0f172a, headStyle: 'cap'});
    const angle = (i / 6) * Math.PI * 2;
    const radius = 7.4 + (i % 2) * 1.1;
    scene.add(mesh);
    npcs.push({mesh, cx: 0, cz: 62, rx: 2.8, rz: 1.95, angle, radius, speed: 0.45 + (i % 3) * 0.08, phase: i * 1.1});
  }

  // NPC Penjual & Pembeli jajan di depan 4 gerobak UMKM
  const stallCoords = [[-16, 16], [16, 16], [-16, -16], [16, -16]];
  stallCoords.forEach(([sx, sz], idx) => {
    const vendor = createLegoMinifig({shirtColor: 0xf8fafc, pantsColor: 0x334155, headStyle: 'cap'});
    vendor.position.set(sx, 0, sz - 0.9);
    scene.add(vendor);
    stallNPCs.push({mesh: vendor, phase: idx * 1.3});

    const buyer = createLegoMinifig({shirtColor: colors[(idx + 2) % colors.length], pantsColor: 0x1e293b, headStyle: HEAD_STYLES[(idx + 1) % HEAD_STYLES.length]});
    buyer.position.set(sx + 0.4, 0, sz + 1.15);
    buyer.rotation.y = Math.PI;
    scene.add(buyer);
    stallNPCs.push({mesh: buyer, phase: idx * 2.1 + 0.5});
  });

  // 1. Lampu Penyeberangan + Rombongan 6 Pegawai Kantor di Zebra Cross (-21, -25)
  const pedRed = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({color: 0xef4444}));
  pedRed.position.set(-19.5, 3.2, -21.5);
  const pedGreen = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({color: 0x22c55e}));
  pedGreen.position.set(-19.5, 2.7, -21.5);
  scene.add(pedRed, pedGreen);

  const officeGroup = [];
  for (let i = 0; i < 6; i++) {
    const isFemale = i % 2 === 1;
    const npc = createLegoMinifig({
      shirtColor: isFemale ? 0xf43f5e : 0x3b82f6,
      pantsColor: 0x0f172a,
      hairColor: isFemale ? 0x78350f : 0x1e293b,
      headStyle: isFemale ? 'roundedBox' : 'cylinder',
      hasTie: !isFemale,
    });
    const ox = -21.6 + (i % 3) * 0.7;
    const ozWait = -28.6 - Math.floor(i / 3) * 0.8;
    npc.position.set(ox, 0, ozWait);
    scene.add(npc);
    officeGroup.push({mesh: npc, ox, ozWait, ozCross: -21.2 - Math.floor(i / 3) * 0.8});
  }

  // 2. Penumpang turun dari Bus TransJakarta di Halte (-20.4, 6)
  const busPax = createLegoMinifig({shirtColor: 0x0ea5e9, pantsColor: 0x1e293b, headStyle: 'visor'});
  busPax.visible = false;
  scene.add(busPax);

  // 3. Mobil Parkir dengan NPC keluar-masuk mobil
  const parkedCars = [
    {x: -18, z: 22, rot: Math.PI / 2, color: 0x3b82f6, phase: 0},
    {x: 18, z: -22, rot: -Math.PI / 2, color: 0xf59e0b, phase: 4},
  ].map(pc => {
    const car = makeCar(pc.color);
    car.position.set(pc.x, 0, pc.z);
    car.rotation.y = pc.rot;
    scene.add(car);
    const npc = createLegoMinifig({shirtColor: 0xf8fafc, pantsColor: 0x334155, headStyle: 'cap'});
    scene.add(npc);
    return {...pc, npc};
  });

  // 4. Aktivitas Warga: Nyanyi Live (Tripod+HP), Selfie, Nge-Vlog, Perbaikan Jalan (2 orang), & 2 Pesepeda
  const phoneMat = pbr(0x0f172a, 0.3, 0.7);
  const screenMat = new THREE.MeshBasicMaterial({color: 0x38bdf8});

  // Nyanyi Live pakai HP di Tripod (-8, 10)
  const singer = createLegoMinifig({shirtColor: 0xec4899, pantsColor: 0x1e293b, headStyle: 'headset'});
  singer.position.set(-8, 0, 10);
  const tripod = new THREE.Group();
  tripod.position.set(-8, 0, 11.1);
  const tPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.35, 6), phoneMat);
  tPole.position.y = 0.68;
  const tPhone = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.03), screenMat);
  tPhone.position.y = 1.4;
  tripod.add(tPole, tPhone);
  scene.add(singer, tripod);

  // Selfie (10, 12)
  const selfier = createLegoMinifig({shirtColor: 0x8b5cf6, pantsColor: 0x334155, headStyle: 'visor'});
  selfier.position.set(10, 0, 12);
  const sPhone = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.02), screenMat);
  sPhone.position.set(0, -0.52, 0.12);
  selfier.userData.armR.add(sPhone);
  scene.add(selfier);

  // Nge-Vlog berjalan (pusat 12, -12)
  const vlogger = createLegoMinifig({shirtColor: 0xf59e0b, pantsColor: 0x0f172a, headStyle: 'cap'});
  const vPhone = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.03), screenMat);
  vPhone.position.set(0, -0.5, 0.15);
  vlogger.userData.armR.add(vPhone);
  scene.add(vlogger);

  // 2 Pekerja Memperbaiki Jalan di tepi jalan (-21.2, -12) agar aman dari arus kendaraan
  const worker1 = createLegoMinifig({shirtColor: 0xf97316, pantsColor: 0x1e293b, headStyle: 'cap'});
  worker1.position.set(-21.2, 0, -12); worker1.rotation.y = -Math.PI / 2;
  const worker2 = createLegoMinifig({shirtColor: 0xeab308, pantsColor: 0x1e293b, headStyle: 'cap'});
  worker2.position.set(-21.2, 0, -10.6); worker2.rotation.y = Math.PI;
  scene.add(worker1, worker2);
  [[-20.6, -13], [-20.6, -9.8]].forEach(([cx, cz]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 8), pbr(0xf97316, 0.5));
    cone.position.set(cx, 0.28, cz);
    scene.add(cone);
  });

  // 2 Pesepeda mengelilingi jalur luar Lapangan Merdeka (radius 19.5)
  const cyclists = [0, Math.PI].map((startA, idx) => {
    const bike = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 1.3), pbr(idx === 0 ? 0xef4444 : 0x22c55e, 0.3, 0.6));
    frame.position.y = 0.55;
    const rider = createLegoMinifig({shirtColor: idx === 0 ? 0x38bdf8 : 0xf43f5e, pantsColor: 0x0f172a, headStyle: 'visor'});
    rider.position.set(0, 0.25, -0.1);
    bike.add(frame, rider);
    addWheels(bike, [[0, 0.62], [0, -0.62]], 0.3, 0.08);
    scene.add(bike);
    return {bike, angle: startA, speed: 0.22 + idx * 0.05};
  });

  function update(dt, time) {
    mrt.position.x += 12 * dt;
    if (mrt.position.x > 65) mrt.position.x = -65;

    mrt2.position.x -= 13 * dt;
    if (mrt2.position.x < -65) mrt2.position.x = 65;

    ringTrains.forEach(rt => {
      rt.angle += 0.13 * dt;
      rt.mesh.position.set(Math.cos(rt.angle) * 96, 6.8, Math.sin(rt.angle) * 96);
      rt.mesh.rotation.y = -rt.angle + Math.PI / 2;
    });

    const loopLen = 200;
    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      let effectiveSpeed = v.baseSpeed;
      for (let j = 0; j < vehicles.length; j++) {
        if (i === j) continue;
        const other = vehicles[j];
        const gap = (other.p - v.p + loopLen) % loopLen;
        const minGap = 9 + v.len * 0.5 + other.len * 0.5;
        if (gap > 0 && gap < minGap) {
          effectiveSpeed = Math.min(effectiveSpeed, other.baseSpeed * 0.85);
        }
      }
      v.p = (v.p + effectiveSpeed * dt) % loopLen;
      const d = v.p;
      if (d < 50) { v.mesh.position.set(-25 + d, 0, -25); v.mesh.rotation.y = Math.PI / 2; }
      else if (d < 100) { v.mesh.position.set(25, 0, -25 + (d - 50)); v.mesh.rotation.y = 0; }
      else if (d < 150) { v.mesh.position.set(25 - (d - 100), 0, 25); v.mesh.rotation.y = -Math.PI / 2; }
      else { v.mesh.position.set(-25, 0, 25 - (d - 150)); v.mesh.rotation.y = Math.PI; }

      // Putar roda sebanding dengan kecepatan
      const {wheels, wheelRadius} = v.mesh.userData;
      if (wheels) {
        const rot = (effectiveSpeed * dt) / (wheelRadius || 0.3);
        for (const w of wheels) w.rotation.x += rot;
      }
    }

    for (const n of npcs) {
      n.angle += n.speed * dt;
      const t = time * 6 + n.phase;
      n.mesh.position.set(
        n.cx + Math.cos(n.angle) * n.radius * (n.rx || 1),
        Math.abs(Math.sin(t)) * 0.05,
        n.cz + Math.sin(n.angle) * n.radius * (n.rz || 1)
      );
      n.mesh.rotation.y = -n.angle + (n.speed > 0 ? 0 : Math.PI);

      const {legL, legR, armL, armR} = n.mesh.userData;
      const swing = Math.sin(t) * 0.45;
      legL.rotation.x = swing; legR.rotation.x = -swing;
      armL.rotation.x = -swing * 0.7; armR.rotation.x = swing * 0.7;
    }

    for (const s of stallNPCs) {
      const {armR, head} = s.mesh.userData;
      armR.rotation.x = -0.5 + Math.sin(time * 4 + s.phase) * 0.25;
      head.rotation.y = Math.sin(time * 1.6 + s.phase) * 0.2;
    }

    // Siklus Lampu Penyeberangan + Rombongan Menyebar ke Sudut Jalan Lain (tanpa menghilang)
    const cycle = time % 10;
    const isGreen = cycle >= 6;
    pedRed.visible = !isGreen;
    pedGreen.visible = isGreen;
    officeGroup.forEach((o, idx) => {
      if (!o.phaseOffset) o.phaseOffset = idx * 0.4;
      const p = (time * 0.12 + o.phaseOffset) % 4;
      let tx = o.ox, tz = o.ozWait;
      if (p < 1) {
        tz = o.ozWait + (o.ozCross - o.ozWait) * (isGreen ? p : Math.min(0.2, p));
      } else if (p < 2) {
        tx = o.ox + (p - 1) * 38; tz = o.ozCross;
      } else if (p < 3) {
        tx = o.ox + 38; tz = o.ozCross + (p - 2) * 38;
      } else {
        tx = o.ox + (4 - p) * 38; tz = o.ozCross + 38;
      }
      const dx = tx - o.mesh.position.x, dz = tz - o.mesh.position.z;
      o.mesh.position.set(tx, 0, tz);
      if (Math.hypot(dx, dz) > 0.002) o.mesh.rotation.y = Math.atan2(dx, dz);
      const sw = Math.sin(time * 8 + idx) * 0.4;
      o.mesh.userData.legL.rotation.x = sw; o.mesh.userData.legR.rotation.x = -sw;
    });

    // Update Aktivitas Warga: Nyanyi Live, Selfie, Nge-Vlog, Perbaikan Jalan, & Sepeda
    singer.rotation.y = Math.sin(time * 1.4) * 0.2;
    singer.userData.armL.rotation.x = -0.6 + Math.sin(time * 5) * 0.25;
    singer.userData.armR.rotation.x = -0.4 + Math.cos(time * 4) * 0.2;

    selfier.userData.armR.rotation.x = -1.35 + Math.sin(time * 2) * 0.08;
    selfier.userData.head.rotation.z = Math.sin(time * 1.5) * 0.12;

    const va = time * 0.65;
    vlogger.position.set(12 + Math.cos(va) * 3, 0, -12 + Math.sin(va) * 3);
    vlogger.rotation.y = -va;
    vlogger.userData.armR.rotation.x = -1.1;
    const vsw = Math.sin(time * 8) * 0.45;
    vlogger.userData.legL.rotation.x = vsw; vlogger.userData.legR.rotation.x = -vsw;

    worker1.userData.armL.rotation.x = worker1.userData.armR.rotation.x = -0.7 + Math.sin(time * 6) * 0.35;
    worker2.userData.head.rotation.y = Math.sin(time * 2) * 0.35;

    cyclists.forEach(c => {
      c.angle += c.speed * dt;
      c.bike.position.set(Math.cos(c.angle) * 19.2, 0, Math.sin(c.angle) * 19.2);
      c.bike.rotation.y = -c.angle;
      const {wheels, wheelRadius} = c.bike.userData;
      if (wheels) {
        const rot = (c.speed * 19.2 * dt) / (wheelRadius || 0.3);
        for (const w of wheels) w.rotation.x += rot;
      }
    });

    // Penumpang turun dari Bus TransJakarta saat melintas di dekat Halte (d ≈ 168-176)
    const busP = vehicles[0].p;
    if (busP > 165 && busP < 180) {
      const t = (busP - 165) / 15;
      busPax.visible = true;
      busPax.position.set(-23.5 + t * 2.8, 0, 6);
      busPax.rotation.y = Math.PI / 2;
      const sw = Math.sin(time * 10) * 0.45;
      busPax.userData.legL.rotation.x = sw; busPax.userData.legR.rotation.x = -sw;
    } else {
      busPax.visible = false;
    }

    // Siklus NPC keluar-masuk mobil parkir
    parkedCars.forEach(pc => {
      const t = (time + pc.phase) % 8;
      if (t < 1.2) {
        pc.npc.visible = false;
      } else {
        pc.npc.visible = true;
        const walk = t < 4.5 ? (t - 1.2) / 3.3 : 1 - (t - 4.5) / 3.5;
        pc.npc.position.set(pc.x + walk * 2.5, 0, pc.z + (pc.z > 0 ? -1.4 : 1.4));
        pc.npc.rotation.y = t < 4.5 ? Math.PI / 2 : -Math.PI / 2;
        const sw = Math.sin(time * 9) * 0.45;
        pc.npc.userData.legL.rotation.x = sw; pc.npc.userData.legR.rotation.x = -sw;
      }
    });
  }

  function getNearbyChat(px, pz, time) {
    let minD = Infinity;
    for (const [sx, sz] of stallCoords) {
      const d = Math.hypot(px - sx, pz - sz);
      if (d < minD) minD = d;
    }
    if (minD >= 6.0) return null;
    const list = getLang() === 'id' ? RAGA_CHATS_ID : RAGA_CHATS_EN;
    const idx = Math.floor(time / 4.5) % list.length;
    return {text: list[idx], speakerIdx: idx, dist: minD};
  }

  return {update, getNearbyChat};
}
