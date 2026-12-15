// Keyboard and pointer input. One-shot key presses are queued as flags and read once by the
// main loop, so a press between two frames is never lost and never counted twice. Pointer
// movement and clicks are converted to the game's 1280x720 logical space by main.js.

export function createInput(target) {
  const pressed = new Set();
  const actions = [];
  let pointer = { x: 0, y: 0, inside: false };
  const clickHandlers = [];
  const moveHandlers = [];

  window.addEventListener('keydown', (event) => {
    const key = event.code || event.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Enter', 'Tab'].includes(key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    pressed.add(key);
    actions.push(key);
  });

  window.addEventListener('keyup', (event) => {
    pressed.delete(event.code || event.key);
  });

  window.addEventListener('blur', () => {
    pressed.clear();
  });

  target.addEventListener('pointermove', (event) => {
    pointer = { x: event.offsetX, y: event.offsetY, inside: true };
    for (const handler of moveHandlers) handler(event);
  });

  target.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });

  target.addEventListener('pointerdown', (event) => {
    target.focus?.();
    for (const handler of clickHandlers) handler(event);
  });

  return {
    /** True while a key is held down (for smooth reticle movement). */
    isDown(...codes) {
      return codes.some((code) => pressed.has(code));
    },
    /** All one-shot key presses since the last call. */
    takeKeys() {
      return actions.splice(0, actions.length);
    },
    onPointerDown(handler) {
      clickHandlers.push(handler);
    },
    onPointerMove(handler) {
      moveHandlers.push(handler);
    },
    pointer() {
      return pointer;
    },
  };
}
