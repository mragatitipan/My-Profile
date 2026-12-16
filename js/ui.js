// Elemen DOM: modal info, prompt interaksi, dan Quest Tracker.

const modal = document.getElementById('modal');
const promptEl = document.getElementById('prompt');
const questList = document.getElementById('quest-list');
const questCount = document.getElementById('quest-count');
let opened = false;
const visited = new Set();
let totalSpots = 0;

export const isModalOpen = () => opened;

export function initQuests(spots) {
  totalSpots = spots.length;
  visited.clear();
  renderQuests(spots);
}

function renderQuests(spots) {
  if (!questList) return;
  questList.innerHTML = spots.map(s => {
    const done = visited.has(s.name);
    return `<li class="${done ? 'done' : ''}">${done ? '✅' : '⬜'} Visit <b>${s.name}</b></li>`;
  }).join('');
  questCount.textContent = `${visited.size}/${totalSpots}`;
}

export function openModal(spot, allSpots) {
  document.getElementById('t').textContent = spot.name;
  document.getElementById('d').innerHTML = spot.html;  // sudah di-escape di data.js
  modal.style.display = 'flex';
  opened = true;
  document.exitPointerLock?.();

  if (!visited.has(spot.name)) {
    visited.add(spot.name);
    if (allSpots) renderQuests(allSpots);
  }
}

export function closeModal() {
  modal.style.display = 'none';
  opened = false;
}

export function setPrompt(text) {
  promptEl.style.display = text ? 'block' : 'none';
  if (text) promptEl.textContent = text;
}

document.getElementById('close').addEventListener('click', closeModal);
const qBox = document.getElementById('quest-box');
const qToggle = document.getElementById('quest-toggle');
qToggle?.addEventListener('click', () => {
  const collapsed = qBox?.classList.toggle('collapsed');
  qToggle.textContent = collapsed ? '▸' : '▾';
});
