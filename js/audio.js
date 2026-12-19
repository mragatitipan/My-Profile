// Sistem audio percakapan NPC saling menyahut (Web Speech API + Web Audio blip fallback)
import {getLang} from './i18n.js';

let muted = false;
let lastSpokenKey = '';
let audioCtx = null;

let bgmAudio = null;
let bgmPlaying = false;

export function startBacksound() {
  if (bgmPlaying) return;
  bgmPlaying = true;
  if (!bgmAudio) {
    bgmAudio = new Audio('./assets/backsound.mp3');
    bgmAudio.loop = true;
    bgmAudio.volume = 0.35;
  }
  bgmAudio.muted = muted;
  if (!muted) bgmAudio.play().catch(() => {});
}

export function stopBacksound() {
  bgmPlaying = false;
  if (bgmAudio) {
    bgmAudio.pause();
    bgmAudio.currentTime = 0;
  }
}

export const isAudioMuted = () => muted;
export function toggleAudioMute() {
  muted = !muted;
  if (muted && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  if (bgmAudio) {
    bgmAudio.muted = muted;
    if (!muted && bgmPlaying && bgmAudio.paused) bgmAudio.play().catch(() => {});
  }
  return muted;
}

function playVoiceBlip(speakerIdx = 0, volume = 0.08) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 320 + (speakerIdx % 3) * 90;
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.13);
  } catch {}
}

/** Putar suara percakapan NPC dengan attenuasi jarak & variasi pitch antar pembicara */
export function speakNPCDialog(text, speakerIdx = 0, dist = 0, maxDist = 7) {
  if (muted || !text || text === lastSpokenKey) return;
  lastSpokenKey = text;

  const vol = Math.max(0.15, Math.min(1, 1 - dist / maxDist));
  const clean = text.replace(/^💬\s*"?|"?$/g, '');

  if ('speechSynthesis' in window && !window.speechSynthesis.speaking) {
    try {
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = getLang() === 'id' ? 'id-ID' : 'en-US';
      u.volume = vol;
      u.pitch = 0.9 + (speakerIdx % 3) * 0.22; // beda suara A, B, C
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
      return;
    } catch {}
  }
  playVoiceBlip(speakerIdx, vol * 0.08);
}

export function resetSpokenKey() {
  lastSpokenKey = '';
}
