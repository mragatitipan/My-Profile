import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {PLAYER, WORLD, MODELS} from './config.js';

const absMat = (color, roughness = 0.24, metalness = 0.05) =>
  new THREE.MeshStandardMaterial({color, roughness, metalness});

/**
 * Membangun karakter stylized/LEGO dengan variasi bentuk kepala & atribut:
 * headStyle: 'cylinder' | 'roundedBox' | 'cap' | 'visor' | 'headset'
 */
export function createLegoMinifig({
  shirtColor = 0xf8fafc,
  pantsColor = 0x1e293b,
  hairColor = 0x1e1b4b,
  headStyle = 'cylinder',
  hasTie = false,
  hasBag = false,
} = {}) {
  const root = new THREE.Group();
  const skinMat = absMat(0xfacc15, 0.22);

  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.24), absMat(pantsColor));
  hips.position.y = 0.62; hips.castShadow = true;
  root.add(hips);

  const makeLeg = x => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.56, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.56, 0.22), absMat(pantsColor));
    leg.position.y = -0.28; leg.castShadow = true;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.28), absMat(0x0f172a));
    foot.position.set(0, -0.5, 0.03); foot.castShadow = true;
    pivot.add(leg, foot);
    return pivot;
  };
  const legL = makeLeg(-0.12);
  const legR = makeLeg(0.12);

  const torso = new THREE.Group();
  torso.position.y = 0.98;
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.31, 0.58, 4), absMat(shirtColor));
  chest.rotation.y = Math.PI / 4;
  chest.scale.set(1.15, 1, 0.72);
  chest.castShadow = true;
  torso.add(chest);

  if (hasTie) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.03), absMat(0xf59e0b));
    tie.position.set(0, 0.0, 0.165);
    torso.add(tie);
  }
  if (hasBag) {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.18), absMat(0x334155, 0.35));
    bag.position.set(0, 0.0, -0.2); bag.castShadow = true;
    torso.add(bag);
  }

  const makeArm = x => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.2, 0);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 0.44, 10), absMat(shirtColor));
    arm.position.y = -0.22; arm.castShadow = true;
    const claw = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.026, 8, 14, Math.PI * 1.45), skinMat);
    claw.rotation.y = Math.PI / 2;
    claw.rotation.z = -Math.PI * 0.22;
    claw.position.set(0, -0.49, 0.02);
    pivot.add(arm, claw);
    return pivot;
  };
  const armL = makeArm(-0.31);
  const armR = makeArm(0.31);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 12), skinMat);
  neck.position.y = 1.32;

  const head = new THREE.Group();
  head.position.y = 1.56;

  // Variasi bentuk kepala (tidak monoton silinder semua)
  if (headStyle === 'roundedBox') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.36), skinMat);
    box.castShadow = true;
    head.add(box);
  } else if (headStyle === 'faceted') {
    const oct = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.2, 0.38, 6), skinMat);
    oct.castShadow = true;
    head.add(oct);
  } else {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.38, 20), skinMat);
    cyl.castShadow = true;
    head.add(cyl);
  }
  const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 16), skinMat);
  stud.position.y = 0.23;
  head.add(stud);

  // Wajah ekspresif
  const faceMat = absMat(0x0f172a, 0.2);
  [-0.075, 0.075].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), faceMat);
    eye.position.set(ex, 0.04, 0.205);
    head.add(eye);
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 8, 14, Math.PI * 0.8), faceMat);
  smile.rotation.x = Math.PI;
  smile.rotation.z = Math.PI * 0.1;
  smile.position.set(0, -0.04, 0.2);
  head.add(smile);

  // Variasi rambut / topi / visor / headset (menyatu rapat tanpa celah)
  if (headStyle === 'cap') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.235, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), absMat(0xea580c, 0.3));
    cap.position.y = 0.07;
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.18), absMat(0xc2410c, 0.3));
    brim.position.set(0, 0.09, 0.22);
    head.add(cap, brim);
  } else {
    const hMat = absMat(hairColor, 0.28);
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.08, 0.43), hMat);
    hairTop.position.set(0, 0.20, -0.01); hairTop.castShadow = true;
    const hairBang = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.15), hMat);
    hairBang.position.set(0, 0.22, 0.13); hairBang.rotation.x = -0.18;
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.16, 0.10), hMat);
    hairBack.position.set(0, 0.12, -0.18);
    head.add(hairTop, hairBang, hairBack);
  }

  if (headStyle === 'visor') {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.06), absMat(0x38bdf8, 0.1, 0.6));
    visor.position.set(0, 0.045, 0.215);
    head.add(visor);
  } else if (headStyle === 'headset') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.02, 8, 18, Math.PI), absMat(0x0f172a, 0.3, 0.5));
    band.position.y = 0.04;
    const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12), absMat(0xf59e0b, 0.3, 0.4));
    earL.rotation.z = Math.PI / 2; earL.position.set(-0.24, 0.02, 0);
    const earR = earL.clone(); earR.position.x = 0.24;
    head.add(band, earL, earR);
  }

  root.add(legL, legR, torso, armL, armR, neck, head);
  root.userData = {legL, legR, armL, armR, torso, head};
  return root;
}

/** Karakter utama portfolio (jaket navy-amber, headset, & sliding collision) */
export function createPlayer(scene) {
  const group = new THREE.Group();
  const rigGroup = new THREE.Group();
  group.add(rigGroup);

  let mixer = null;
  const actions = {};
  let activeAction = null;
  let minifig = null;

  const buildMC = () => {
    minifig = createLegoMinifig({
      shirtColor: 0x1e293b,
      pantsColor: 0x0f172a,
      hairColor: 0x1e1b4b,
      headStyle: 'headset',
      hasTie: true,
      hasBag: true,
    });
    rigGroup.add(minifig);
  };

  const switchAction = name => {
    const next = actions[name];
    if (!next || next === activeAction) return;
    activeAction?.fadeOut(0.18);
    next.reset().fadeIn(0.18).play();
    activeAction = next;
  };

  if (MODELS.mc) {
    new GLTFLoader().load(
      MODELS.mc,
      gltf => {
        gltf.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        rigGroup.add(gltf.scene);
        if (gltf.animations?.length) {
          mixer = new THREE.AnimationMixer(gltf.scene);
          gltf.animations.forEach(clip => {
            const k = clip.name.toLowerCase();
            if (k.includes('idle')) actions.idle = mixer.clipAction(clip);
            else if (k.includes('run')) actions.run = mixer.clipAction(clip);
            else if (k.includes('walk')) actions.walk = mixer.clipAction(clip);
          });
          activeAction = actions.idle || mixer.clipAction(gltf.animations[0]);
          activeAction?.play();
        }
      },
      undefined,
      buildMC
    );
  } else {
    buildMC();
  }

  group.position.set(0, 0, 16);
  scene.add(group);

  let vy = 0;
  const playerRadius = 0.55;

  function resolveCollisions(nx, nz, colliders) {
    let x = nx, z = nz;
    for (const c of colliders) {
      if (c.r) {
        const dx = x - c.x, dz = z - c.z;
        const dist = Math.hypot(dx, dz);
        const minD = c.r + playerRadius;
        if (dist < minD && dist > 0.0001) {
          const push = (minD - dist) / dist;
          x += dx * push;
          z += dz * push;
        }
      } else {
        const hw = c.hw + playerRadius, hd = c.hd + playerRadius;
        const dx = x - c.x, dz = z - c.z;
        if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
          const ox = hw - Math.abs(dx);
          const oz = hd - Math.abs(dz);
          if (ox < oz) x += dx > 0 ? ox : -ox;
          else z += dz > 0 ? oz : -oz;
        }
      }
    }
    return [x, z];
  }

  function update(dt, input, yaw, colliders, time) {
    if (mixer) mixer.update(dt);
    const p = group.position;

    const distC = Math.hypot(p.x, p.z);
    const onCurb = Math.abs(distC - 50) < 0.45 || Math.abs(distC - 62) < 0.45 || Math.abs(distC - 68) < 0.45;
    const groundY = onCurb ? 0.37 : distC < 42 ? 0.27 : 0.04;
    if (input.jump && p.y <= groundY + 0.02) vy = 9.5;
    if (p.y > groundY || vy > 0) {
      vy -= 24 * dt;
      p.y = Math.max(groundY, p.y + vy * dt);
      if (p.y === groundY) vy = 0;
    } else {
      p.y = groundY;
    }

    if (input.length <= 0.05) {
      switchAction('idle');
      if (minifig) {
        const {legL, legR, armL, armR, head} = minifig.userData;
        legL.rotation.x *= 0.8; legR.rotation.x *= 0.8;
        armL.rotation.x *= 0.8; armR.rotation.x *= 0.8;
        head.rotation.y = Math.sin(time * 0.9) * 0.08;
      }
      return;
    }

    switchAction(input.run ? 'run' : 'walk');
    const sy = Math.sin(yaw), cy = Math.cos(yaw);
    const wx = cy * input.x + sy * input.z;
    const wz = -sy * input.x + cy * input.z;
    const speed = input.run ? PLAYER.runSpeed : PLAYER.walkSpeed;
    const [nx, nz] = resolveCollisions(p.x + wx * speed * dt, p.z + wz * speed * dt, colliders || []);

    if (Math.hypot(nx, nz) < WORLD.walkLimit) { p.x = nx; p.z = nz; }

    let diff = Math.atan2(wx, wz) - group.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    group.rotation.y += diff * Math.min(1, dt * PLAYER.turnSpeed);

    if (minifig) {
      const {legL, legR, armL, armR, head} = minifig.userData;
      const freq = input.run ? 15 : 9.5;
      const swing = Math.sin(time * freq) * (input.run ? 0.75 : 0.55);
      legL.rotation.x = swing;
      legR.rotation.x = -swing;
      armL.rotation.x = -swing * 0.85;
      armR.rotation.x = swing * 0.85;
      head.rotation.y *= 0.85;
    }
  }

  function setFirstPerson(isFPP) {
    if (minifig?.userData?.head) minifig.userData.head.visible = !isFPP;
  }

  return {group, update, setFirstPerson};
}
