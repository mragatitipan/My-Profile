import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {INTERACT_RADIUS} from './config.js';
import {initInput, getMoveInput} from './input.js';
import {isModalOpen, openModal, closeModal, setPrompt, initQuests} from './ui.js';
import {createWorld} from './world.js';
import {createPlayer} from './player.js';
import {createCameraRig} from './cameraRig.js';
import {createTraffic} from './traffic.js';
import {speakNPCDialog, toggleAudioMute, resetSpokenKey, isAudioMuted, startBacksound, stopBacksound} from './audio.js';

addEventListener('unhandledrejection', e => {
  if (String(e.reason?.message || e.reason).includes('message channel closed before a response was received')) {
    e.preventDefault();
  }
});
import {toggleLang, t} from './i18n.js';

let playing = false;
let transitioning = false;
let exiting = false;
let transTime = 0;
const transStartPos = new THREE.Vector3();
const transStartLook = new THREE.Vector3(0, 4, 0);
const transCurrLook = new THREE.Vector3();
let activeCamera = null;
let spots = [];
let craneArm = null;
let heli = null;
let stadiumMatch = null;
let clouds = [];
let traffic = null;
let player = null;
let rig = null;
let nearSpot = null;

/** Diorama Mini World ringan untuk latar belakang loading overlay */
function startMiniWorldLoader(canvas) {
  if (!canvas) return () => {};
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  r.setSize(innerWidth, innerHeight);
  const s = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
  cam.position.set(0, 6.5, 13);
  cam.lookAt(0, 1.2, 0);

  s.add(new THREE.HemisphereLight(0xffffff, 0x64748b, 1.1));
  const dl = new THREE.DirectionalLight(0xfff7ed, 1.4);
  dl.position.set(6, 10, 6);
  s.add(dl);

  const island = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 3.6, 0.7, 28), new THREE.MeshStandardMaterial({color: 0x94a3b8, roughness: 0.7}));
  base.position.y = -0.35;
  island.add(base);

  // Mini Monas
  const monas = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 3.6, 4), new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.4}));
  monas.rotation.y = Math.PI / 4; monas.position.y = 1.8;
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 8), new THREE.MeshStandardMaterial({color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.5}));
  flame.position.y = 3.85;
  island.add(monas, flame);

  // Mini Gedung berwarna
  [[-2.1, -1.6, 1.6, 0xef4444], [2.1, -1.6, 2.0, 0x3b82f6], [-2.0, 1.8, 1.4, 0x22c55e], [2.0, 1.8, 1.8, 0xf59e0b]].forEach(([bx, bz, bh, col]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, bh, 1.1), new THREE.MeshStandardMaterial({color: col, roughness: 0.35}));
    b.position.set(bx, bh / 2, bz);
    island.add(b);
  });
  s.add(island);

  let raf = 0;
  const tick = () => {
    raf = requestAnimationFrame(tick);
    island.rotation.y += 0.008;
    r.render(s, cam);
  };
  tick();

  return () => {
    cancelAnimationFrame(raf);
    s.traverse(o => {
      if (o.isMesh) {
        o.geometry?.dispose();
        if (Array.isArray(o.material)) o.material.forEach(m => m.dispose());
        else o.material?.dispose();
      }
    });
    r.dispose();
  };
}

/** Jalankan dunia 3D langsung sebagai background landing page (mode preview). */
export function initWorldPreview(spotsData) {
  const overlay = document.getElementById('loading-overlay');
  const stopMiniWorld = startMiniWorldLoader(document.getElementById('loader-canvas'));
  const stageEl = document.getElementById('loader-stage');
  const barEl = document.getElementById('loader-bar');
  const pctEl = document.getElementById('loader-pct');
  const skipBtn = document.getElementById('loader-skip');

  const setProgress = (pct, text) => {
    if (barEl) barEl.style.width = `${pct}%`;
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (stageEl) stageEl.textContent = text;
  };
  const hideOverlay = () => {
    overlay?.classList.add('hidden');
    setTimeout(stopMiniWorld, 550);
  };
  skipBtn?.addEventListener('click', hideOverlay);

  // Safety timeout 9 detik agar user tidak pernah terjebak di loading
  const safetyTimer = setTimeout(() => {
    if (skipBtn) skipBtn.style.display = 'inline-block';
    setProgress(95, 'Menunggu aset selesai...');
  }, 9000);

  setProgress(20, 'Initializing Renderer...');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.5, 380);
  activeCamera = camera;
  const renderer = new THREE.WebGLRenderer({antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.id = 'world-canvas';
  document.body.prepend(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.65;
  pmrem.dispose();

  setProgress(45, 'Building World & Monuments...');
  const world = createWorld(scene, spotsData);
  spots = world.spots;
  const colliders = world.colliders || [];
  craneArm = world.craneArm;
  heli = world.heli;
  stadiumMatch = world.stadiumMatch;
  clouds = world.clouds;
  setProgress(75, 'Preparing Characters & Traffic...');
  traffic = createTraffic(scene);
  initQuests(spots);
  player = createPlayer(scene);
  rig = createCameraRig(camera, renderer.domElement, () => !playing || isModalOpen());
  setProgress(100, 'Ready');
  clearTimeout(safetyTimer);
  setTimeout(hideOverlay, 250);

  const interact = () => {
    if (!playing || isModalOpen()) return;
    if (nearSpot) openModal(nearSpot, spots);
    else if (player && Math.hypot(player.group.position.x + 32, player.group.position.z - 34) < 6.0) {
      const projSpot = spots.find(s => s.name === 'Projects');
      if (projSpot) openModal({
        name: '🖥️ RGA Workstation — Interactive Project PC',
        html: `<div style="background:#090d16;border:2px solid #38bdf8;border-radius:12px;padding:14px;margin-bottom:10px">` +
          `<div style="color:#38bdf8;font-weight:700;margin-bottom:8px">● RGA-OS v2.0 — Live Project Launcher</div>` +
          projSpot.html +
          `<p style="margin-top:10px"><a href="https://github.com/mragatitipan" target="_blank" rel="noopener" style="color:#f59e0b;font-weight:700">🔗 Open GitHub Repositories ↗</a></p></div>`,
      }, spots);
    }
    else if (player && Math.hypot(player.group.position.x + 20.4, player.group.position.z - 3.5) < 3.2) {
      window.open('https://wa.me/6285284068684', '_blank', 'noopener');
    }
  };
  initInput({onInteract: interact, onEscape: () => { if (playing) closeModal(); }});
  document.getElementById('back')?.addEventListener('click', exitGame);
  document.getElementById('stadium-exit')?.addEventListener('click', () => {
    if (player) player.group.position.set(0, 0, 28);
  });
  const audioBtn = document.getElementById('audio-toggle');
  audioBtn?.addEventListener('click', () => {
    const m = toggleAudioMute();
    audioBtn.textContent = m ? t('soundOff') : t('soundOn');
  });
  // Tempatkan tombol bahasa di samping HOW TO PLAY pada Landing Page
  const howBtn = Array.from(document.querySelectorAll('#landing button, #landing a')).find(el => el.textContent.trim().toUpperCase() === 'HOW TO PLAY');
  if (howBtn && !document.getElementById('landing-lang')) {
    const lb = document.createElement('button');
    lb.id = 'landing-lang';
    lb.type = 'button';
    lb.className = howBtn.className;
    lb.textContent = '🌐 EN';
    howBtn.after(lb);
  }
  ['lang-toggle', 'landing-lang'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => {
      toggleLang(isAudioMuted());
      resetSpokenKey();
    });
  });

  const clock = new THREE.Clock();
  let droneAngle = 0;
  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05);
    if (craneArm) {
      craneArm.rotation.y = Math.sin(clock.elapsedTime * 0.35) * 0.9;
      const {trolley, cable, payload} = craneArm.userData || {};
      if (trolley && cable && payload) {
        trolley.position.x = 3.2 + Math.sin(clock.elapsedTime * 0.7) * 1.4;
        const drop = 2.6 + Math.sin(clock.elapsedTime * 1.1) * 1.2;
        cable.scale.y = drop / 3.2;
        cable.position.y = -drop / 2;
        payload.position.y = -drop;
      }
    }
    if (heli) {
      const ha = clock.elapsedTime * 0.45;
      heli.position.set(Math.cos(ha) * 16, 22 + Math.sin(clock.elapsedTime * 1.5) * 0.4, Math.sin(ha) * 16);
      heli.rotation.y = -ha;
      if (heli.userData.mainRotor) heli.userData.mainRotor.rotation.y += dt * 22;
      if (heli.userData.tailRotor) heli.userData.tailRotor.rotation.x += dt * 26;
    }
    for (const c of clouds) { c.position.x += dt * 2.8; if (c.position.x > 70) c.position.x = -70; }
    if (stadiumMatch) stadiumMatch.update(dt, clock.elapsedTime, player?.group?.position);
    if (traffic) traffic.update(dt, clock.elapsedTime);

    if (playing) {
      if (!isModalOpen()) player.update(dt, getMoveInput(), rig.yaw, colliders, clock.elapsedTime);
      const p = player.group.position;
      nearSpot = spots.find(s => Math.hypot(p.x - s.x, p.z - s.z) < 22.0) || null;
      setPrompt(nearSpot && !isModalOpen() ? t('promptPrefix') + nearSpot.name : '');

      // Bubble & Suara percakapan NPC tentang Muhammad Raga Titipan
      const chatEl = document.getElementById('npc-chat');
      if (chatEl && traffic?.getNearbyChat) {
        const chat = traffic.getNearbyChat(p.x, p.z, clock.elapsedTime);
        chatEl.style.display = chat ? 'block' : 'none';
        if (chat) {
          chatEl.textContent = chat.text;
          speakNPCDialog(chat.text, chat.speakerIdx, chat.dist, 6.0);
        } else {
          resetSpokenKey();
        }
      }

      rig.update(dt, p);
      if (player) player.setFirstPerson?.(rig.pov);
    } else if (transitioning && player) {
      transTime = Math.min(1, transTime + dt / 1.0);
      const t = transTime < 0.5 ? 4 * transTime * transTime * transTime : 1 - Math.pow(-2 * transTime + 2, 3) / 2;
      const p = player.group.position;
      const endPos = new THREE.Vector3(p.x, p.y + 4.2, p.z + 9.5);
      const endLook = new THREE.Vector3(p.x, p.y + 1.65, p.z);
      camera.position.lerpVectors(transStartPos, endPos, t);
      transCurrLook.lerpVectors(transStartLook, endLook, t);
      camera.lookAt(transCurrLook);
      camera.fov = 55 + Math.sin(t * Math.PI) * 14;
      camera.updateProjectionMatrix();
      if (transTime >= 1) {
        transitioning = false;
        playing = true;
        camera.fov = 55;
        camera.updateProjectionMatrix();
      }
    } else if (exiting) {
      transTime = Math.min(1, transTime + dt / 0.85);
      const t = transTime < 0.5 ? 4 * transTime * transTime * transTime : 1 - Math.pow(-2 * transTime + 2, 3) / 2;
      const ot = clock.elapsedTime * 0.12;
      const endPos = new THREE.Vector3(Math.sin(ot) * 62, 34, Math.cos(ot) * 62);
      const endLook = new THREE.Vector3(0, 4, 0);
      camera.position.lerpVectors(transStartPos, endPos, t);
      transCurrLook.lerpVectors(transStartLook, endLook, t);
      camera.lookAt(transCurrLook);
      camera.fov = 55 + Math.sin(t * Math.PI) * 10;
      camera.updateProjectionMatrix();
      if (transTime >= 1) {
        exiting = false;
        camera.fov = 55;
        camera.updateProjectionMatrix();
      }
    } else {
      // Diorama pulau/kota melayang yang halus dilihat dari atas agar Monas utuh
      droneAngle += dt * 0.12;
      camera.position.set(Math.sin(droneAngle) * 84, 58, Math.cos(droneAngle) * 84);
      camera.lookAt(0, 12, 0);
    }

    renderer.render(scene, camera);
  }
  loop();

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
}

/** Masuk dari landing page ke mode main dengan animasi kamera tersedot ke karakter. */
export function enterGame() {
  if (playing || transitioning) return;
  startBacksound();
  if (!document.getElementById('dev-notice')) {
    const notice = document.createElement('div');
    notice.id = 'dev-notice';
    notice.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:120;background:rgba(15,17,24,0.88);color:#f8fafc;border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:10px 16px;font-size:12px;display:flex;align-items:center;gap:10px;backdrop-filter:blur(12px);box-shadow:0 10px 30px rgba(0,0,0,0.4);max-width:90vw;';
    notice.innerHTML = '<span>🚧 <b>Beta Notice:</b> This 3D interactive world is still in active development.</span><button style="background:none;border:none;color:#fda4af;cursor:pointer;font-weight:700;font-size:14px;padding:0 4px;" aria-label="Close">×</button>';
    notice.querySelector('button').onclick = () => notice.remove();
    document.body.appendChild(notice);
    setTimeout(() => notice.remove(), 8000);
  }
  if (activeCamera) transStartPos.copy(activeCamera.position);
  transStartLook.set(0, 4, 0);
  transTime = 0;
  transitioning = true;
  document.body.classList.add('playing');
}

/** Keluar dari mode 3D dengan animasi zoom-out halus kembali ke Landing Page. */
export function exitGame() {
  if (exiting || transitioning) return;
  stopBacksound();
  playing = false;
  closeModal();
  document.exitPointerLock?.();
  ['stadium-ui', 'npc-chat', 'prompt'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  document.body.classList.remove('playing');
  const landing = document.getElementById('landing');
  const gameUi = document.getElementById('game-ui');
  if (landing) landing.style.display = '';
  if (gameUi) gameUi.style.display = 'none';
  if (activeCamera && player) {
    transStartPos.copy(activeCamera.position);
    const p = player.group.position;
    transStartLook.set(p.x, p.y + 1.65, p.z);
    transTime = 0;
    exiting = true;
  } else {
    document.body.classList.remove('playing');
  }
}
