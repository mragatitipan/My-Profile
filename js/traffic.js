import * as THREE from 'three';
import {createLegoMinifig} from './player.js';

const pbr = (color, roughness = 0.4, metalness = 0.3) =>
  new THREE.MeshStandardMaterial({color, roughness, metalness});

function addTrainBogies(g, xCenter) {
  const wheelMat = pbr(0x334155, 0.3, 0.8);
  const bogieMat = pbr(0x0f172a, 0.6, 0.5);
  [-2.6, 2.6].forEach(bx => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.25, 2.0), bogieMat);
    frame.position.set(xCenter + bx, 0.28, 0);
    g.add(frame);
    [-0.6, 0.6].forEach(wx => {
      [-1.05, 1.05].forEach(wz => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 12), wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(xCenter + bx + wx, 0.24, wz);
        g.add(w);
      });
    });
  });
}

function addTrainHead(g, xFront, bodyColor, accentColor) {
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.6, 2.3), pbr(bodyColor, 0.3, 0.4));
  nose.position.set(xFront, 1.15, 0); nose.rotation.z = -0.25; nose.castShadow = true;
  const cabWin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 2.05), pbr(0x38bdf8, 0.1, 0.75));
  cabWin.position.set(xFront + 0.45, 1.58, 0); cabWin.rotation.z = -0.25;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.35, 2.35), pbr(accentColor, 0.35, 0.3));
  stripe.position.set(xFront, 0.85, 0); stripe.rotation.z = -0.25;
  const lightMat = new THREE.MeshBasicMaterial({color: 0xfef08a});
  [-0.75, 0.75].forEach(lz => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), lightMat);
    hl.position.set(xFront + 0.92, 0.85, lz);
    g.add(hl);
  });
  g.add(nose, cabWin, stripe);
}

function makeKAISign() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = '#2563eb'; x.fillRect(0, 0, 512, 96);
  x.fillStyle = '#f97316'; x.fillRect(0, 76, 512, 20);
  x.fillStyle = '#ffffff'; x.font = 'bold 44px Inter, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('Commuter KAI', 256, 42);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({map: tex});
}

function makeCommuterTrain() {
  const g = new THREE.Group();
  const kaiMat = makeKAISign();
  for (let i = -1; i <= 1; i++) {
    const cx = i * 8.4;
    const car = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.0, 2.4), pbr(0xf8fafc, 0.3, 0.4));
    car.position.set(cx, 1.35, 0); car.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(7.65, 0.35, 2.44), pbr(0x2563eb));
    stripe.position.set(cx, 0.95, 0);
    const win = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.62, 2.46), pbr(0x0f172a, 0.15, 0.6));
    win.position.set(cx, 1.65, 0);
    const ac = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.25, 1.3), pbr(0xcbd5e1, 0.4, 0.3));
    ac.position.set(cx, 2.48, 0);
    [-1.23, 1.23].forEach((sz, side) => {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.52), kaiMat);
      sign.position.set(cx, 0.95, sz);
      if (side === 0) sign.rotation.y = Math.PI;
      g.add(sign);
    });
    g.add(car, stripe, win, ac);
    addTrainBogies(g, cx);
    if (i < 1) {
      const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 1.8), pbr(0x1e293b, 0.8, 0.1));
      coupler.position.set(cx + 4.2, 1.3, 0);
      g.add(coupler);
    }
  }
  addTrainHead(g, 12.6, 0xf8fafc, 0x2563eb);
  return g;
}

function makeCargoTrain() {
  const g = new THREE.Group();
  const loco = new THREE.Mesh(new THREE.BoxGeometry(7.4, 2.2, 2.5), pbr(0xdc2626));
  loco.position.set(8.4, 1.45, 0); loco.castShadow = true;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 2.54), pbr(0x0f172a, 0.2, 0.6));
  cab.position.set(10.6, 1.9, 0);
  g.add(loco, cab);
  addTrainBogies(g, 8.4);
  addTrainHead(g, 12.4, 0xdc2626, 0xfacc15);
  [0xf59e0b, 0x22c55e, 0x3b82f6].forEach((col, idx) => {
    const cx = -idx * 8.4;
    const flat = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.38, 2.4), pbr(0x334155, 0.6, 0.4));
    flat.position.set(cx, 0.55, 0);
    const box = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.75, 2.2), pbr(col, 0.45, 0.2));
    box.position.set(cx, 1.6, 0); box.castShadow = true;
    g.add(flat, box);
    addTrainBogies(g, cx);
  });
  return g;
}

function makeExpressTrain() {
  const g = new THREE.Group();
  for (let i = -1; i <= 1; i++) {
    const cx = i * 8.4;
    const car = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.9, 2.4), pbr(0x0f172a, 0.25, 0.6));
    car.position.set(cx, 1.3, 0); car.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(7.85, 0.32, 2.44), pbr(0xf59e0b, 0.3, 0.5));
    stripe.position.set(cx, 1.3, 0);
    const win = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.5, 2.46), pbr(0x38bdf8, 0.15, 0.7));
    win.position.set(cx, 1.75, 0);
    g.add(car, stripe, win);
    addTrainBogies(g, cx);
  }
  addTrainHead(g, 12.6, 0x0f172a, 0xf59e0b);
  return g;
}

function addWheels(group, coords, radius = 0.28, width = 0.22) {
  const wheelMat = pbr(0x0f172a, 0.85, 0.1);
  const wheels = [];
  coords.forEach(([wx, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 12), wheelMat);
    w.rotation.z = Math.PI / 2; w.position.set(wx, radius, wz);
    group.add(w); wheels.push(w);
  });
  group.userData.wheels = wheels;
  group.userData.wheelRadius = radius;
}

function makeCar(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.65, 3.3), pbr(color, 0.35, 0.45));
  body.position.y = 0.55; body.castShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.58, 1.65), pbr(0xe2e8f0, 0.2, 0.3));
  cabin.position.set(0, 1.15, -0.1); cabin.castShadow = true;
  g.add(body, cabin);
  addWheels(g, [[-0.85, 1.0], [0.85, 1.0], [-0.85, -1.0], [0.85, -1.0]], 0.26, 0.2);
  return g;
}

function makeBus() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.9, 9.6), pbr(0x1d4ed8, 0.35, 0.3));
  body.position.y = 1.9; body.castShadow = true;
  const win = new THREE.Mesh(new THREE.BoxGeometry(2.84, 1.0, 8.8), pbr(0xbae6fd, 0.15, 0.4));
  win.position.y = 2.55;

  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = '#0284c7'; x.fillRect(0, 0, 512, 96);
  x.fillStyle = '#ffffff'; x.font = 'bold 46px Inter, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('TransJakarta', 256, 48);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const tjMat = new THREE.MeshBasicMaterial({map: tex});
  [-1.42, 1.42].forEach((sx, side) => {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.72), tjMat);
    sign.position.set(sx, 1.45, 0);
    sign.rotation.y = side === 0 ? -Math.PI / 2 : Math.PI / 2;
    g.add(sign);
  });

  g.add(body, win);
  addWheels(g, [[-1.4, 3.2], [1.4, 3.2], [-1.4, 0], [1.4, 0], [-1.4, -3.2], [1.4, -3.2]], 0.48, 0.32);
  return g;
}

function makeMotor(color) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 1.5), pbr(color, 0.35, 0.45));
  frame.position.y = 0.5;
  const rider = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 4, 8), pbr(0x1e293b, 0.75, 0.05));
  rider.position.set(0, 1.05, -0.1);
  g.add(frame, rider);
  addWheels(g, [[0, 0.55], [0, -0.55]], 0.24, 0.14);
  return g;
}

const HEADS = ['cylinder', 'roundedBox', 'faceted', 'cap', 'visor', 'headset'];
const COLORS = [0xef4444, 0x3b82f6, 0x22c55e, 0xeab308, 0xf97316, 0x8b5cf6, 0xec4899];

/** Ekosistem NPC & Traffic 5 Zona (Taman Monas, Lari, Sepeda, Jalan Raya Patuh Lampu Merah, Trotoar Luar) */
export function createTraffic(scene) {
  // 1. Kereta Api (r = 128)
  const trains = [
    {mesh: makeCommuterTrain(), angle: 0},
    {mesh: makeCargoTrain(), angle: (Math.PI * 2) / 3},
    {mesh: makeExpressTrain(), angle: (Math.PI * 4) / 3},
  ];
  trains.forEach(t => {
    t.mesh.position.set(Math.cos(t.angle) * 128, 8.12, Math.sin(t.angle) * 128);
    scene.add(t.mesh);
  });

  // 2. Zona Jalan Raya (2 Jalur: Kiri R=53.6, Kanan R=58.4) — patuh lampu merah di 0, pi/2, pi, 3pi/2
  const LANE_R = [53.6, 58.4];
  const vehicles = [
    {mesh: makeBus(), theta: 0.3, spd: 0.14, curSpd: 0.14, lane: 0, targetLane: 0, r: 53.6, len: 0.22},
    {mesh: makeCar(COLORS[0]), theta: 1.1, spd: 0.22, curSpd: 0.22, lane: 1, targetLane: 1, r: 58.4, len: 0.14},
    {mesh: makeMotor(COLORS[3]), theta: 1.9, spd: 0.28, curSpd: 0.28, lane: 0, targetLane: 0, r: 53.6, len: 0.10},
    {mesh: makeCar(COLORS[1]), theta: 2.7, spd: 0.20, curSpd: 0.20, lane: 1, targetLane: 1, r: 58.4, len: 0.14},
    {mesh: makeCar(COLORS[2]), theta: 3.5, spd: 0.23, curSpd: 0.23, lane: 0, targetLane: 0, r: 53.6, len: 0.14},
    {mesh: makeMotor(COLORS[4]), theta: 4.3, spd: 0.27, curSpd: 0.27, lane: 1, targetLane: 1, r: 58.4, len: 0.10},
    {mesh: makeBus(), theta: 5.1, spd: 0.14, curSpd: 0.14, lane: 0, targetLane: 0, r: 53.6, len: 0.22},
  ];
  vehicles.forEach(v => scene.add(v.mesh));

  // 3. Zona Jalur Lari (r = 43.2 & 44.8)
  const runners = [];
  for (let i = 0; i < 8; i++) {
    const m = createLegoMinifig({shirtColor: COLORS[i % COLORS.length], pantsColor: 0x0f172a, headStyle: 'cap'});
    scene.add(m);
    runners.push({mesh: m, r: i % 2 ? 43.2 : 44.8, angle: (i / 8) * Math.PI * 2, spd: 0.16 + (i % 3) * 0.03, phase: i});
  }

  // 4. Zona Jalur Sepeda (r = 47.2 & 48.8)
  const cyclists = [];
  for (let i = 0; i < 6; i++) {
    const bike = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 1.35), pbr(COLORS[i % COLORS.length], 0.3, 0.6));
    frame.position.y = 0.55;
    const rider = createLegoMinifig({shirtColor: COLORS[(i + 2) % COLORS.length], pantsColor: 0x1e293b, headStyle: 'visor'});
    rider.position.set(0, 0.25, -0.1);
    bike.add(frame, rider);
    addWheels(bike, [[0, 0.62], [0, -0.62]], 0.3, 0.08);
    scene.add(bike);
    cyclists.push({bike, r: i % 2 ? 47.2 : 48.8, angle: (i / 6) * Math.PI * 2, spd: 0.18 + (i % 2) * 0.04});
  }

  // 5. Zona Taman Monas (r = 18..30, y = 0.27): Wisatawan, Foto/Vlog, Liputan TV, & Sosial
  const parkWalkers = [];
  for (let i = 0; i < 6; i++) {
    const m = createLegoMinifig({shirtColor: COLORS[i % COLORS.length], pantsColor: 0x334155, headStyle: HEADS[i % HEADS.length]});
    scene.add(m);
    parkWalkers.push({mesh: m, r: 19 + (i % 3) * 4, angle: i * 1.05, spd: (i % 2 ? 1 : -1) * 0.08, phase: i});
  }

  // Liputan Media TV (Reporter + Kameramen + Pengunjung) di (10, 0.27, 14)
  const reporter = createLegoMinifig({shirtColor: 0xef4444, pantsColor: 0x0f172a, headStyle: 'headset'});
  reporter.position.set(10, 0.27, 14); reporter.rotation.y = 0.6;
  const cameraman = createLegoMinifig({shirtColor: 0x1e293b, pantsColor: 0x0f172a, headStyle: 'cap'});
  cameraman.position.set(11.6, 0.27, 13.4); cameraman.rotation.y = -1.2;
  const tvCam = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.7), pbr(0x0f172a, 0.4, 0.6));
  tvCam.position.set(0.2, 1.45, 0.25); cameraman.add(tvCam);
  const interviewee = createLegoMinifig({shirtColor: 0x38bdf8, pantsColor: 0x334155, headStyle: 'roundedBox'});
  interviewee.position.set(9.2, 0.27, 15.2); interviewee.rotation.y = 2.6;
  scene.add(reporter, cameraman, interviewee);

  // 6. Zona Trotoar Luar (r = 65): Pengamen Live TikTok, Pedagang & Pembeli, Pejalan Kaki, Penyeberang
  const singer = createLegoMinifig({shirtColor: 0xec4899, pantsColor: 0x1e293b, headStyle: 'headset'});
  singer.position.set(65, 0.04, -14); singer.rotation.y = -Math.PI / 2;
  const guitar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.7, 0.35), pbr(0x92400e, 0.6));
  guitar.position.set(0, 0.95, 0.28); guitar.rotation.z = 0.5;
  singer.add(guitar);
  const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.4, 6), pbr(0x0f172a));
  tripod.position.set(63.6, 0.7, -14);
  scene.add(singer, tripod);

  // Pedagang + Pembeli di trotoar luar (-65, 14)
  const cart = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 1.2), pbr(0x78350f, 0.7));
  cart.position.set(-65, 0.55, 14);
  const vendor = createLegoMinifig({shirtColor: 0xf8fafc, pantsColor: 0x334155, headStyle: 'cap'});
  vendor.position.set(-65.9, 0.04, 14); vendor.rotation.y = Math.PI / 2;
  const buyer = createLegoMinifig({shirtColor: 0x22c55e, pantsColor: 0x1e293b, headStyle: 'visor'});
  buyer.position.set(-64.0, 0.04, 14); buyer.rotation.y = -Math.PI / 2;
  scene.add(cart, vendor, buyer);

  // Pejalan Kaki Trotoar Luar (r = 65) & Penyeberang Zebra Cross
  const outerWalkers = [];
  for (let i = 0; i < 6; i++) {
    const m = createLegoMinifig({shirtColor: COLORS[(i + 1) % COLORS.length], pantsColor: 0x1e293b, headStyle: HEADS[i % HEADS.length]});
    scene.add(m);
    outerWalkers.push({mesh: m, angle: i * 1.0, spd: (i % 2 ? 1 : -1) * 0.045, phase: i});
  }

  const crossers = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang, i) => {
    const m = createLegoMinifig({shirtColor: COLORS[(i + 3) % COLORS.length], pantsColor: 0x0f172a, headStyle: HEADS[(i + 2) % HEADS.length]});
    scene.add(m);
    return {mesh: m, ang, r: 49, dir: 1, phase: i};
  });

  function update(dt, time) {
    // Kereta (r = 128)
    trains.forEach(t => {
      t.angle += 0.1 * dt;
      t.mesh.position.set(Math.cos(t.angle) * 128, 8.12, Math.sin(t.angle) * 128);
      t.mesh.rotation.y = -t.angle - Math.PI / 2;
    });

    // Siklus lampu lalu lintas (10s: 0-6s Merah/Stop, 6-10s Hijau/Jalan)
    const isGreen = (time % 10) >= 6;
    const zAngles = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];

    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      let desiredSpd = v.spd;
      let atRedLight = false;
      let hardStop = false;
      if (!isGreen) {
        const stopDist = v.len * 0.5 + 0.08;
        for (const za of zAngles) {
          const distToCross = (za - v.theta + Math.PI * 2) % (Math.PI * 2);
          if (distToCross >= stopDist && distToCross < stopDist + 0.16) {
            desiredSpd = 0;
            atRedLight = true;
            if (distToCross <= stopDist + 0.05) hardStop = true;
          }
        }
      }

      const targetR = LANE_R[v.targetLane];

      for (let j = 0; j < vehicles.length; j++) {
        if (i === j) continue;
        const other = vehicles[j];
        if (Math.abs(other.r - v.r) > 2.2 && Math.abs(other.r - targetR) > 2.2) continue;

        const gap = (other.theta - v.theta + Math.PI * 2) % (Math.PI * 2);
        const minGap = (v.len + other.len) * 0.5 + 0.06;

        if (gap > 0 && gap < minGap + 0.16) {
          // Coba overtake ke jalur sebelah jika tidak sedang berhenti di lampu merah
          if (!atRedLight && v.lane === v.targetLane && v.spd > other.curSpd + 0.02) {
            const otherLane = 1 - v.lane;
            const otherR = LANE_R[otherLane];
            let laneClear = true;
            for (let k = 0; k < vehicles.length; k++) {
              if (k === i) continue;
              const vk = vehicles[k];
              if (Math.abs(vk.r - otherR) < 2.2 || vk.targetLane === otherLane) {
                const dFwd = (vk.theta - v.theta + Math.PI * 2) % (Math.PI * 2);
                const dBwd = (v.theta - vk.theta + Math.PI * 2) % (Math.PI * 2);
                if (dFwd < 0.28 || dBwd < 0.24) { laneClear = false; break; }
              }
            }
            if (laneClear) v.targetLane = otherLane;
          }

          if (v.targetLane === other.targetLane || Math.abs(other.r - v.r) < 2.2) {
            if (gap <= minGap) {
              desiredSpd = 0;
              hardStop = true;
            } else {
              desiredSpd = Math.min(desiredSpd, other.curSpd * 0.85);
            }
          }
        }
      }

      v.curSpd = hardStop ? 0 : v.curSpd + (desiredSpd - v.curSpd) * Math.min(1, dt * 8);
      if (v.curSpd > 0.04 && !atRedLight) {
        v.r += (LANE_R[v.targetLane] - v.r) * Math.min(1, dt * 4.5);
        if (Math.abs(v.r - LANE_R[v.targetLane]) < 0.12) v.lane = v.targetLane;
      }

      v.theta = (v.theta + v.curSpd * dt) % (Math.PI * 2);
      v.mesh.position.set(Math.cos(v.theta) * v.r, 0, Math.sin(v.theta) * v.r);
      const laneTilt = (v.curSpd > 0.04 && !atRedLight) ? (LANE_R[v.targetLane] - v.r) * 0.06 : 0;
      v.mesh.rotation.y = -v.theta + laneTilt;
      const {wheels, wheelRadius} = v.mesh.userData;
      if (wheels && v.curSpd > 0.005) {
        const rot = (v.curSpd * v.r * dt) / (wheelRadius || 0.3);
        for (const w of wheels) w.rotation.x += rot;
      }
    }

    // Pelari (r = 43.2 & 44.8)
    runners.forEach(rn => {
      rn.angle += rn.spd * dt;
      rn.mesh.position.set(Math.cos(rn.angle) * rn.r, 0.04, Math.sin(rn.angle) * rn.r);
      rn.mesh.rotation.y = -rn.angle;
      const sw = Math.sin(time * 12 + rn.phase) * 0.65;
      rn.mesh.userData.legL.rotation.x = sw; rn.mesh.userData.legR.rotation.x = -sw;
      rn.mesh.userData.armL.rotation.x = -sw * 0.8; rn.mesh.userData.armR.rotation.x = sw * 0.8;
    });

    // Pesepeda (r = 47.2 & 48.8)
    cyclists.forEach(c => {
      c.angle += c.spd * dt;
      c.bike.position.set(Math.cos(c.angle) * c.r, 0.04, Math.sin(c.angle) * c.r);
      c.bike.rotation.y = -c.angle;
      const {wheels, wheelRadius} = c.bike.userData;
      if (wheels) {
        const rot = (c.spd * c.r * dt) / (wheelRadius || 0.3);
        for (const w of wheels) w.rotation.x += rot;
      }
    });

    // Wisatawan Taman Monas (y = 0.27)
    parkWalkers.forEach(pw => {
      pw.angle += pw.spd * dt;
      pw.mesh.position.set(Math.cos(pw.angle) * pw.r, 0.27, Math.sin(pw.angle) * pw.r);
      pw.mesh.rotation.y = -pw.angle + (pw.spd > 0 ? 0 : Math.PI);
      const sw = Math.sin(time * 7 + pw.phase) * 0.45;
      pw.mesh.userData.legL.rotation.x = sw; pw.mesh.userData.legR.rotation.x = -sw;
    });

    // Liputan TV (pindah-pindah lokasi wawancara di sekitar Monas) & Pengamen Live
    const tvSpots = [[10, 14], [-14, 12], [-12, -14], [14, -12]];
    const tvIdx = Math.floor(time / 12) % tvSpots.length;
    const [tx, tz] = tvSpots[tvIdx];
    const moveCrew = (m, ox, oz) => {
      const dx = (tx + ox) - m.position.x, dz = (tz + oz) - m.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.15) {
        const step = Math.min(dist, 2.2 * dt);
        m.position.x += (dx / dist) * step;
        m.position.z += (dz / dist) * step;
        m.rotation.y = Math.atan2(dx, dz);
        const sw = Math.sin(time * 8) * 0.45;
        m.userData.legL.rotation.x = sw; m.userData.legR.rotation.x = -sw;
        return true;
      }
      m.userData.legL.rotation.x = 0; m.userData.legR.rotation.x = 0;
      return false;
    };
    const repMoving = moveCrew(reporter, 0, 0);
    moveCrew(cameraman, -1.6, 1.0);
    moveCrew(interviewee, 1.3, 1.0);
    if (!repMoving) {
      reporter.lookAt(interviewee.position.x, 0.27, interviewee.position.z);
      cameraman.lookAt(interviewee.position.x, 0.27, interviewee.position.z);
      interviewee.lookAt(reporter.position.x, 0.27, reporter.position.z);
    }
    reporter.userData.armR.rotation.x = -0.8 + Math.sin(time * 4) * 0.15;
    singer.userData.armR.rotation.x = -0.6 + Math.sin(time * 6) * 0.25;

    // Pejalan kaki trotoar luar (r = 65)
    outerWalkers.forEach(ow => {
      ow.angle += ow.spd * dt;
      ow.mesh.position.set(Math.cos(ow.angle) * 65, 0.04, Math.sin(ow.angle) * 65);
      ow.mesh.rotation.y = -ow.angle + (ow.spd > 0 ? 0 : Math.PI);
      const sw = Math.sin(time * 7 + ow.phase) * 0.45;
      ow.mesh.userData.legL.rotation.x = sw; ow.mesh.userData.legR.rotation.x = -sw;
    });

    // Penyeberang zebra cross: menyeberang saat lampu merah, lalu jalan santai di trotoar tanpa flicker
    crossers.forEach(cr => {
      if (!cr.state) cr.state = 'wait';
      let moving = false;

      if (cr.state === 'stroll') {
        const step = 0.085 * dt;
        cr.ang = (cr.ang + step) % (Math.PI * 2);
        cr.strollLeft -= step;
        cr.mesh.rotation.y = -cr.ang;
        moving = true;
        if (cr.strollLeft <= 0) {
          cr.ang = (Math.round(cr.ang / (Math.PI / 2)) * (Math.PI / 2)) % (Math.PI * 2);
          cr.state = 'wait';
        }
      } else if (cr.state === 'wait') {
        cr.mesh.rotation.y = -cr.ang + (cr.dir === 1 ? Math.PI / 2 : -Math.PI / 2);
        if (!isGreen) cr.state = 'cross';
      } else if (cr.state === 'cross') {
        if (cr.dir === 1 && cr.r < 65) {
          cr.r = Math.min(65, cr.r + 4.5 * dt);
          cr.mesh.rotation.y = -cr.ang + Math.PI / 2;
          moving = true;
          if (cr.r >= 65) { cr.dir = -1; cr.state = 'stroll'; cr.strollLeft = Math.PI / 2; }
        } else if (cr.dir === -1 && cr.r > 49) {
          cr.r = Math.max(49, cr.r - 4.5 * dt);
          cr.mesh.rotation.y = -cr.ang - Math.PI / 2;
          moving = true;
          if (cr.r <= 49) { cr.dir = 1; cr.state = 'stroll'; cr.strollLeft = Math.PI / 2; }
        }
      }

      cr.mesh.position.set(Math.cos(cr.ang) * cr.r, 0.04, Math.sin(cr.ang) * cr.r);
      const sw = moving ? Math.sin(time * 8 + cr.phase) * 0.45 : 0;
      cr.mesh.userData.legL.rotation.x = sw; cr.mesh.userData.legR.rotation.x = -sw;
    });
  }

  const NPC_DIALOGS = [
    [
      "NPC A: \"Where does Raga work right now?\"",
      "NPC B: \"At PT. Nutech Integrasi! He builds IS-PGA for procurement, QR assets & network engineering.\""
    ],
    [
      "NPC A: \"Doesn't he also teach at Cakrawala University?\"",
      "NPC B: \"Yes! In the Faculty of Artificial Intelligence & Information Systems, teaching IoT and Computational Logic.\""
    ],
    [
      "NPC A: \"What did he do before joining PT. Nutech Integrasi?\"",
      "NPC B: \"He was IT Supervisor at PT. Rohtek Amanah Global for 2 years, managing project P&L systems.\""
    ],
    [
      "NPC A: \"Where did Raga study for his degrees?\"",
      "NPC B: \"Telkom University! Bachelor's in Computer Engineering & Master's in Electrical Engineering (3.82 GPA).\""
    ],
    [
      "NPC A: \"What was his Master's thesis about?\"",
      "NPC B: \"Named Data Networking security & Machine Learning mitigation, published at SIET 2025 Bali!\""
    ]
  ];

  function getNearbyChat(px, pz, time) {
    let bestDist = 7.5;
    let bestIdx = -1;
    const allNpcs = [...parkWalkers, ...outerWalkers];
    for (let i = 0; i < allNpcs.length; i++) {
      const m = allNpcs[i].mesh;
      if (!m) continue;
      const d = Math.hypot(m.position.x - px, m.position.z - pz);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) return null;
    const convo = NPC_DIALOGS[bestIdx % NPC_DIALOGS.length];
    const turn = Math.floor(time / 3.5) % 2;
    return {
      text: convo[turn],
      speakerIdx: bestIdx + turn,
      dist: bestDist
    };
  }

  return {update, getNearbyChat};
}
