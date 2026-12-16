import {loadProfile, profileToSpots} from './data.js';
import {renderLanding} from './landing.js';
import {initWorldPreview, enterGame} from './main.js';

const landing = document.getElementById('landing');
const gameUI = document.getElementById('game-ui');

try {
  const profile = await loadProfile();
  renderLanding(profile);
  initWorldPreview(profileToSpots(profile));

  document.getElementById('start').addEventListener('click', () => {
    landing.style.display = 'none';
    gameUI.style.display = 'block';
    enterGame();
  });
} catch (err) {
  document.getElementById('landing-content').innerHTML = `<p style="padding:40px;color:#f88">${err.message}. Buka lewat http://localhost/rga/ (bukan file://).</p>`;
}
