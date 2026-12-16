import * as THREE from 'three';
import {CAMERA} from './config.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Kamera third-person ala GTA: orbit mouse/sentuh, zoom scroll, di belakang bahu. */
export function createCameraRig(camera, canvas, isBlocked) {
  const state = {yaw: 0, pitch: CAMERA.pitch, dist: CAMERA.distance};
  const isTouch = 'ontouchstart' in window;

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
  canvas.addEventListener('touchstart', e => { last = e.touches[0]; });
  canvas.addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (!last) return;
    state.yaw -= (t.clientX - last.clientX) * CAMERA.touchSens;
    state.pitch = clamp(state.pitch + (t.clientY - last.clientY) * CAMERA.touchSens, CAMERA.minPitch, CAMERA.maxPitch);
    last = t;
  }, {passive: true});

  const focus = new THREE.Vector3(), off = new THREE.Vector3(), shoulder = new THREE.Vector3();

  function update(dt, targetPos) {
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    off.set(Math.sin(state.yaw) * cp, sp, Math.cos(state.yaw) * cp).multiplyScalar(state.dist);
    shoulder.set(Math.cos(state.yaw), 0, -Math.sin(state.yaw)).multiplyScalar(CAMERA.shoulder);
    focus.copy(targetPos).add(shoulder);
    focus.y += CAMERA.height;
    camera.position.lerp(focus.clone().add(off), Math.min(1, dt * CAMERA.follow));
    if (camera.position.y < .5) camera.position.y = .5;
    camera.lookAt(focus);
  }

  return {state, update, get yaw() { return state.yaw; }};
}
