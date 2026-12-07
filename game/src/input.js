// Edge-triggered actions and held movement, shared by keyboard and painted buttons.
export function createInput(canvas) {
  const held = new Set();
  let queue = [];
  const mapping = { Space: 'switch', KeyX: 'pass', KeyZ: 'shoot', Enter: 'shoot', KeyR: 'restart', Escape: 'pause', KeyP: 'pause' };
  const recognized = /^(Arrow(Left|Right|Up|Down)|Key[WASD]|ShiftLeft|ShiftRight)$/;
  window.addEventListener('keydown', e => {
    if (!mapping[e.code] && !recognized.test(e.code)) return;
    e.preventDefault(); held.add(e.code);
    if (!e.repeat && mapping[e.code]) queue.push({ type: mapping[e.code] });
  });
  window.addEventListener('keyup', e => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    const scale = Math.min(r.width / 1280, r.height / 800);
    const x = (e.clientX - r.left - (r.width - 1280 * scale) / 2) / scale;
    const y = (e.clientY - r.top - (r.height - 800 * scale) / 2) / scale;
    const type = e.button === 2 ? 'pass' : y > 730 && x > 1090 ? 'shoot' : y > 730 && x > 940 ? 'pass' : 'switch';
    queue.push({ type, x, y });
  });
  return {
    movement() {
      let x = Number(held.has('ArrowRight') || held.has('KeyD')) - Number(held.has('ArrowLeft') || held.has('KeyA'));
      let y = Number(held.has('ArrowDown') || held.has('KeyS')) - Number(held.has('ArrowUp') || held.has('KeyW'));
      const length = Math.hypot(x, y) || 1;
      return { x: x / length, y: y / length, sprint: held.has('ShiftLeft') || held.has('ShiftRight') };
    },
    take() { const actions = queue; queue = []; return actions; }
  };
}
