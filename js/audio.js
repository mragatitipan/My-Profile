// Sistem audio percakapan NPC saling menyahut (Web Speech API + Web Audio blip fallback)
import {getLang} from './i18n.js';

let muted = false;
let lastSpokenKey = '';
let audioCtx = null;

let bgmTimer = null;
let bgmPlaying = false;
const THEMES = [
  // Theme 1: Warm Ambient Lo-Fi
  [[261.63, 329.63, 392.00, 493.88], [220.00, 261.63, 329.63, 392.00], [174.61, 220.00, 261.63, 329.63], [196.00, 246.94, 293.66, 329.63]],
  // Theme 2: Chill Synth Pad
  [[293.66, 349.23, 440.00, 523.25], [246.94, 293.66, 392.00, 493.88], [261.63, 329.63, 392.00, 440.00], [220.00, 277.18, 329.63, 440.00]],
  // Theme 3: Soft Piano Arpeggio
  [[329.63, 392.00, 493.88, 587.33], [261.63, 329.63, 392.00, 493.88], [293.66, 349.23, 440.00, 523.25], [246.94, 293.66, 392.00, 440.00]],
];
let chordIdx = 0;
let themeIdx = 0;

function playAmbientChord() {
  if (muted || !bgmPlaying) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const theme = THEMES[themeIdx % THEMES.length];
    const notes = theme[chordIdx % theme.length];
    chordIdx++;
    if (chordIdx % 8 === 0) themeIdx++;
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = themeIdx % 2 === 0 ? (idx === 0 ? 'triangle' : 'sine') : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.linearRampToValueAtTime(0.022, now + idx * 0.14 + 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.14 + 3.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 3.4);
    });
  } catch {}
}

export function startBacksound() {
  if (bgmPlaying) return;
  bgmPlaying = true;
  if (!muted) playAmbientChord();
  bgmTimer = setInterval(playAmbientChord, 3400);
}

export function stopBacksound() {
  bgmPlaying = false;
  if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
}

export const isAudioMuted = () => muted;
export function toggleAudioMute() {
  muted = !muted;
  if (muted && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  if (!muted && bgmPlaying) playAmbientChord();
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
