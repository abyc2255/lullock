// Input: drag the ring with mouse or touch, or nudge it with the arrow keys.
// Space or a click confirms (starts the night, begins again after the end).
// M quiets or restores the hum. Nothing here is fast: a drag turns the ring
// at the speed of the hand, and the keys turn it one slow step at a time.
export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;

const KEY_TURN = 0.9; // radians per second while a key is held

export function createInput(canvas) {
  let actions = 0;
  let turn = 0;
  let dragging = false;
  let lastX = 0;
  const keys = new Set();

  function pointerX(event) {
    return event.clientX ?? (event.touches && event.touches[0] ? event.touches[0].clientX : 0);
  }

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastX = pointerX(event);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const x = pointerX(event);
    turn = (x - lastX) * 0.004;
    lastX = x;
  });
  function endDrag() {
    dragging = false;
    turn = 0;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === ' ' || event.key === 'Enter') actions |= ACTION_CONFIRM;
    else if (event.key === 'm' || event.key === 'M') actions |= ACTION_MUTE;
    else keys.add(event.key);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key));
  canvas.addEventListener('click', () => { actions |= ACTION_CONFIRM; });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    // The turn for this frame: a drag's nudge, or the held arrow keys'.
    direction() {
      let d = turn;
      turn = 0;
      if (keys.has('ArrowLeft')) d -= KEY_TURN;
      if (keys.has('ArrowRight')) d += KEY_TURN;
      return d;
    },
  };
}
