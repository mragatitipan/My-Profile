// Input keyboard + joystick sentuh. Tidak tahu apa-apa soal game.

const keys = {};
const joy = {x: 0, y: 0};

export function initInput({onInteract, onEscape}) {
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (k === 'e') onInteract();
    if (e.key === 'Escape') onEscape();
  });
  addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

  const joyEl = document.getElementById('joy');
  const knob = document.getElementById('knob');
  const move = e => {
    const r = joyEl.getBoundingClientRect(), t = e.touches[0];
    let dx = (t.clientX - r.left - 55) / 45, dy = (t.clientY - r.top - 55) / 45;
    const l = Math.hypot(dx, dy);
    if (l > 1) { dx /= l; dy /= l; }
    joy.x = dx; joy.y = dy;
    knob.style.left = 33 + dx * 33 + 'px';
    knob.style.top = 33 + dy * 33 + 'px';
    e.preventDefault();
  };
  joyEl.addEventListener('touchstart', move);
  joyEl.addEventListener('touchmove', move);
  joyEl.addEventListener('touchend', () => {
    joy.x = joy.y = 0;
    knob.style.left = knob.style.top = '33px';
  });
  document.getElementById('act').addEventListener('click', onInteract);
}

/** Return {x, z, length, run, jump}: x = kanan(+), z = mundur(+), sudah dinormalisasi (maks 1). */
export function getMoveInput() {
  let x = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0) + joy.x;
  let z = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0) + joy.y;
  const l = Math.hypot(x, z);
  if (l > 1) { x /= l; z /= l; }
  return {x, z, length: l, run: !!keys['shift'], jump: !!keys[' ']};
}
