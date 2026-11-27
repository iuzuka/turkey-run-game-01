// input.js — keyboard and mouse state for Turkey Run. The game reads
// edges (pressed this frame), never held keys, so a jump is one jump.

export function createInput() {
  return {
    jumpPressed: false,
    slidePressed: false,
    dashPressed: false,
    anyPressed: false,
    confirmPressed: false,
    mutePressed: false,
  };
}

// Attach listeners to a window. Returns a detach function.
export function bindInput(win, input) {
  function onKeyDown(e) {
    if (e.repeat) return;
    const k = e.key;
    if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
      input.jumpPressed = true;
      input.anyPressed = true;
      e.preventDefault();
    } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
      input.slidePressed = true;
      input.anyPressed = true;
      e.preventDefault();
    } else if (k === 'Shift' || k === 'x' || k === 'X') {
      input.dashPressed = true;
      input.anyPressed = true;
    } else if (k === 'Enter') {
      input.confirmPressed = true;
      input.anyPressed = true;
    } else if (k === 'm' || k === 'M') {
      input.mutePressed = true;
    }
  }
  function onPointerDown() {
    input.jumpPressed = true;
    input.anyPressed = true;
  }
  win.addEventListener('keydown', onKeyDown);
  win.addEventListener('pointerdown', onPointerDown);
  return function detach() {
    win.removeEventListener('keydown', onKeyDown);
    win.removeEventListener('pointerdown', onPointerDown);
  };
}

// Clear the edge flags after the game has consumed them for a frame.
export function clearInputEdges(input) {
  input.jumpPressed = false;
  input.slidePressed = false;
  input.dashPressed = false;
  input.anyPressed = false;
  input.confirmPressed = false;
  input.mutePressed = false;
}
