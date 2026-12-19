import * as THREE from 'three';
import {CAMERA} from './config.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Kamera third-person ala GTA: orbit mouse/sentuh, zoom scroll, di belakang bahu. */
export function createCameraRig(camera, canvas, isBlocked) {
  const state = {yaw: 0, pitch: CAMERA.pitch, dist: CAMERA.distance, pov: false};
  const isTouch = 'ontouchstart' in window;

  addEventListener('keydown', e => {
    if (!isBlocked() && e.key.toLowerCase() === 'v') state.pov = !state.pov;
  });

  canvas.addEventListener('click', () => {
    if (!isBlocked() && !isTouch) canvas.requestPointerLock?.();
  });
  addEventListener('mousemove', e => {
    if (document.pointerLockElement !== canvas) return;
    state.yaw -= e.movementX * CAMERA.mouseSens;
    state.pitch = clamp(state.pitch + e.movementY * CAMERA.mouseSens, CAMERA.minPitch, CAMERA.maxPitch);
  });
  addEventListener('wheel', e => {
    state.dist = clamp(state.dist + e.deltaY * .01, CAMERA.minDistance, CAMERA.maxDistance);
  });

  let last = null;
  let gyroEnabled = false, lastAlpha = null, lastBeta = null;
  function onGyro(e) {
    if (isBlocked() || e.alpha == null || e.beta == null) return;
    if (lastAlpha !== null) {
      let dA = e.alpha - lastAlpha;
      if (dA > 180) dA -= 360;
      if (dA < -180) dA += 360;
      const dB = e.beta - lastBeta;
      state.yaw += dA * 0.012;
      state.pitch = clamp(state.pitch - dB * 0.01, CAMERA.minPitch, CAMERA.maxPitch);
    }
    lastAlpha = e.alpha;
    lastBeta = e.beta;
  }
  function enableGyro() {
    if (gyroEnabled || !isTouch || !window.DeviceOrientationEvent) return;
    gyroEnabled = true;
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(res => {
        if (res === 'granted') addEventListener('deviceorientation', onGyro);
      }).catch(() => {});
    } else {
      addEventListener('deviceorientation', onGyro);
    }
  }
  canvas.addEventListener('touchstart', e => { last = e.touches[0]; enableGyro(); });
  canvas.addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (!last) { last = t; return; }
    state.yaw -= (t.clientX - last.clientX) * (CAMERA.touchSens * 2.4);
    state.pitch = clamp(state.pitch + (t.clientY - last.clientY) * (CAMERA.touchSens * 2.0), CAMERA.minPitch, CAMERA.maxPitch);
    last = t;
  }, {passive: true});

  const focus = new THREE.Vector3(), off = new THREE.Vector3(), shoulder = new THREE.Vector3();

  function update(dt, targetPos) {
    if (state.pov) {
      // First-Person POV di depan dada (y = 1.32, maju 0.28m agar tidak tembus kepala/badan & tangan/kaki terlihat)
      const eyeY = targetPos.y + 1.32;
      const fx = -Math.sin(state.yaw), fz = -Math.cos(state.yaw);
      camera.position.set(targetPos.x + fx * 0.28, eyeY, targetPos.z + fz * 0.28);
      const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
      focus.set(
        targetPos.x + fx * cp * 10,
        eyeY - sp * 10,
        targetPos.z + fz * cp * 10
      );
      camera.lookAt(focus);
      return;
    }
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    off.set(Math.sin(state.yaw) * cp, sp, Math.cos(state.yaw) * cp).multiplyScalar(state.dist);
    shoulder.set(Math.cos(state.yaw), 0, -Math.sin(state.yaw)).multiplyScalar(CAMERA.shoulder);
    focus.copy(targetPos).add(shoulder);
    focus.y += CAMERA.height;
    camera.position.lerp(focus.clone().add(off), Math.min(1, dt * CAMERA.follow));
    if (camera.position.y < .5) camera.position.y = .5;
    camera.lookAt(focus);
  }

  return {state, update, get yaw() { return state.yaw; }, get pov() { return state.pov; }};
}
