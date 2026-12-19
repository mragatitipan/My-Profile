// Modul translasi EN <-> ID untuk seluruh halaman (Landing Page, HUD, Stadium UI, & NPC)

let lang = 'en';

export const getLang = () => lang;

const DICT = {
  en: {
    exit: 'Exit World',
    tips: 'WASD move · Shift run · Click + Mouse rotate · V POV · E enter',
    soundOn: '🔊 Sound: ON',
    soundOff: '🔇 Sound: OFF',
    stadTitle: '🏟️ Gelora Bung Karno',
    stadInfo: 'Pitch & Running Track · Welcome!',
    stadExit: 'Exit Stadium',
    close: 'Close',
    explore: 'EXPLORE 3D WORLD ↗',
    howTo: 'HOW TO PLAY',
    viewCv: 'VIEW CV',
    promptPrefix: 'Press E to enter: ',
  },
  id: {
    exit: 'Keluar Dunia',
    tips: 'WASD jalan · Shift lari · Klik + Mouse putar · V POV · E masuk',
    soundOn: '🔊 Suara: ON',
    soundOff: '🔇 Suara: OFF',
    stadTitle: '🏟️ Gelora Bung Karno',
    stadInfo: 'Area Lapangan & Lintasan Lari · Selamat datang!',
    stadExit: 'Keluar Stadion',
    close: 'Tutup',
    explore: 'JELAJAHI DUNIA 3D ↗',
    howTo: 'CARA BERMAIN',
    viewCv: 'LIHAT CV',
    promptPrefix: 'Tekan E untuk masuk: ',
  },
};

export const t = key => (DICT[lang] || DICT.en)[key] || key;

export function applyLanguage(isMuted = false) {
  document.documentElement.lang = lang;
  const d = DICT[lang];

  const backSpan = document.querySelector('#back span');
  if (backSpan) backSpan.textContent = d.exit;
  const tips = document.querySelector('.hud-tips');
  if (tips) tips.textContent = d.tips;
  const audioBtn = document.getElementById('audio-toggle');
  if (audioBtn) audioBtn.textContent = isMuted ? d.soundOff : d.soundOn;

  const stTitle = document.querySelector('.stadium-badge');
  if (stTitle) stTitle.textContent = d.stadTitle;
  const stInfo = document.querySelector('.stadium-info');
  if (stInfo) stInfo.textContent = d.stadInfo;
  const stExit = document.getElementById('stadium-exit');
  if (stExit) stExit.textContent = d.stadExit;
  const closeBtn = document.getElementById('close');
  if (closeBtn) closeBtn.textContent = d.close;

  const startBtn = document.getElementById('start');
  if (startBtn) startBtn.textContent = d.explore;
  document.querySelectorAll('#landing button, #landing a').forEach(el => {
    const txt = el.textContent.trim().toUpperCase();
    if (txt === 'HOW TO PLAY' || txt === 'CARA BERMAIN') el.textContent = d.howTo;
    if (txt === 'VIEW CV' || txt === 'LIHAT CV') el.textContent = d.viewCv;
  });

  ['lang-toggle', 'landing-lang'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = lang === 'en' ? '🌐 EN' : '🌐 ID';
  });
}

export function toggleLang(isMuted = false) {
  lang = lang === 'en' ? 'id' : 'en';
  applyLanguage(isMuted);
  return lang;
}
