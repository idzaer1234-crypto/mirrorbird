// Boot and the one game loop. ?shot=<name> stages a fixed state for screenshots and paints
// it twice before setting window.__shotReady. Otherwise the loop reads input, advances the
// world in real time, paints the renderer, and keeps the status line for screen readers.

import { PANEL, HINT_BOX, RESET_BOX, SOUND_BOX } from './config.js';
import { SCENES } from './scenes.js';
import { createWorld } from './world.js';
import { createRenderer, CLEAR_BUTTON, COMPLETE_AGAIN, COMPLETE_TITLE, TITLE_START } from './renderer.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const world = createWorld(SCENES);
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const audio = createAudio();

window.addEventListener('resize', () => renderer.resize());

function announce(message) {
  if (statusLine && statusLine.textContent !== message) statusLine.textContent = message;
}

if (shot) {
  stageShot(shot, world);
  // Paint once right away so a screenshot never waits on an animation frame, then again
  // on the next frame once fonts and layout have settled.
  renderer.draw(world, { x: -1, y: -1, inside: false }, audio.muted);
  window.__shotReady = true;
  requestAnimationFrame(() => {
    renderer.resize();
    renderer.draw(world, { x: -1, y: -1, inside: false }, audio.muted);
  });
} else {
  let pointer = { x: -1, y: -1, inside: false };
  let last = performance.now();

  function pointerToLogical(clientX, clientY) {
    return renderer.toLogical(clientX, clientY);
  }

  function inBox(p, box) {
    return p.x >= box.x && p.x <= box.x + box.width && p.y >= box.y && p.y <= box.y + box.height;
  }

  function pillAt(p) {
    const pillW = 190;
    const pillH = 42;
    const gap = 10;
    const totalW = pillW * 3 + gap * 2;
    const startX = 636 - totalW / 2;
    if (p.y < 28 || p.y > 28 + pillH) return -1;
    for (let i = 0; i < 3; i += 1) {
      const x = startX + i * (pillW + gap);
      if (p.x >= x && p.x <= x + pillW) return i;
    }
    return -1;
  }

  function tryCheck(sx, sy) {
    const state = world.state;
    const result = world.checkAt(sx, sy);
    if (result.hit) {
      audio.found(state.found.size);
      if (result.complete) audio.winLevel();
      const leftNow = world.remaining().length;
      announce(`Found: ${result.diff.label}. ${leftNow} left.`);
    } else if (result.hit === false) {
      audio.wrong();
      announce(`Not a difference. ${state.missesByLevel[state.levelIndex]} misses.`);
    }
  }

  function handleClick(clientX, clientY) {
    audio.unlock();
    const state = world.state;
    const p = pointerToLogical(clientX, clientY);

    if (state.screen === 'title') {
      if (inBox(p, TITLE_START)) {
        world.startGame();
        audio.click();
        announce('Scene 1: Sunroom. Find six differences.');
        return;
      }
      const card2 = { x: 862, y: 152, width: 292, height: 228 };
      const card1 = { x: 792, y: 276, width: 292, height: 228 };
      const card0 = { x: 690, y: 138, width: 292, height: 228 };
      if (inBox(p, card2)) world.startLevel(2);
      else if (inBox(p, card1)) world.startLevel(1);
      else if (inBox(p, card0)) world.startLevel(0);
      else return;
      audio.click();
      return;
    }

    if (state.screen === 'complete') {
      if (inBox(p, COMPLETE_AGAIN)) {
        world.startGame();
        audio.click();
      } else if (inBox(p, COMPLETE_TITLE)) {
        state.screen = 'title';
        state.found = new Set();
        state.elapsed = 0;
        audio.click();
      }
      return;
    }

    if (state.screen === 'cleared') {
      if (inBox(p, CLEAR_BUTTON)) {
        world.nextLevel();
        if (state.screen === 'complete') audio.winGame();
        else audio.click();
      }
      return;
    }

    // Play screen
    if (inBox(p, HINT_BOX)) {
      const target = world.useHint();
      if (target) audio.hint();
      else audio.click();
      return;
    }
    if (inBox(p, SOUND_BOX)) {
      audio.toggle();
      return;
    }
    if (inBox(p, RESET_BOX)) {
      world.startLevel(state.levelIndex);
      audio.click();
      announce('Scene restarted.');
      return;
    }
    const pill = pillAt(p);
    if (pill >= 0) {
      world.startLevel(pill);
      audio.click();
      return;
    }
    if (state.paused) return;

    const inLeft = p.x >= PANEL.leftX && p.x <= PANEL.leftX + PANEL.width && p.y >= PANEL.y && p.y <= PANEL.y + PANEL.height;
    const inRight = p.x >= PANEL.rightX && p.x <= PANEL.rightX + PANEL.width && p.y >= PANEL.y && p.y <= PANEL.y + PANEL.height;
    if (inLeft) {
      tryCheck(p.x - PANEL.leftX, p.y - PANEL.y);
    } else if (inRight) {
      tryCheck(p.x - PANEL.rightX, p.y - PANEL.y);
    }
  }

  input.onPointerDown((event) => handleClick(event.clientX, event.clientY));

  function handleKey(key) {
    const state = world.state;
    if (key === 'KeyM') {
      audio.unlock();
      audio.toggle();
      return;
    }
    if (state.screen === 'title') {
      if (key === 'Enter' || key === 'Space') {
        audio.unlock();
        world.startGame();
        audio.click();
      } else if (key === 'Digit1') world.startLevel(0);
      else if (key === 'Digit2') world.startLevel(1);
      else if (key === 'Digit3') world.startLevel(2);
      return;
    }
    if (state.screen === 'complete') {
      if (key === 'Enter' || key === 'Space') {
        world.startGame();
        audio.click();
      } else if (key === 'Escape') {
        state.screen = 'title';
        state.found = new Set();
        state.elapsed = 0;
      }
      return;
    }
    if (state.screen === 'cleared') {
      if (key === 'Enter' || key === 'Space') {
        world.nextLevel();
        if (state.screen === 'complete') audio.winGame();
        else audio.click();
      }
      return;
    }
    // Play screen keys
    if (key === 'KeyP' || key === 'Escape') {
      state.paused = !state.paused;
      announce(state.paused ? 'Paused.' : 'Playing.');
    } else if (key === 'KeyH') {
      const target = world.useHint();
      if (target) {
        audio.hint();
        announce(`Hint: ${target.label}.`);
      }
    } else if (key === 'KeyR') {
      world.startLevel(state.levelIndex);
      audio.click();
      announce('Scene restarted.');
    } else if (key === 'Enter' || key === 'Space') {
      if (state.paused) {
        state.paused = false;
      } else {
        if (!state.reticle.active) {
          state.reticle.active = true;
        } else {
          tryCheck(state.reticle.x, state.reticle.y);
        }
      }
    } else if (key === 'Digit1') world.startLevel(0);
    else if (key === 'Digit2') world.startLevel(1);
    else if (key === 'Digit3') world.startLevel(2);
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const state = world.state;

    for (const key of input.takeKeys()) handleKey(key);

    if (state.screen === 'play' && !state.paused) {
      const dx = (input.isDown('ArrowRight', 'KeyD') ? 1 : 0) - (input.isDown('ArrowLeft', 'KeyA') ? 1 : 0);
      const dy = (input.isDown('ArrowDown', 'KeyS') ? 1 : 0) - (input.isDown('ArrowUp', 'KeyW') ? 1 : 0);
      if (dx !== 0 || dy !== 0) world.moveReticle(dx, dy, dt);
    }

    world.update(dt);

    const raw = input.pointer();
    if (raw.inside) {
      const rect = canvas.getBoundingClientRect();
      const logical = renderer.toLogical(rect.left + raw.x, rect.top + raw.y);
      pointer = { x: logical.x, y: logical.y, inside: true };
    } else {
      pointer = { x: -1, y: -1, inside: false };
    }

    if (state.screen === 'title') announce('Mirrorbird. Spot the difference. Press Enter to start.');
    else if (state.screen === 'complete') announce('All scenes cleared. Press Enter to play again.');
    else if (state.screen === 'play' && !state.paused) {
      const scene = world.scene();
      const left = world.remaining().length;
      announce(`Scene ${state.levelIndex + 1}: ${scene.name}. ${left} difference${left === 1 ? '' : 's'} left.`);
    }

    renderer.draw(world, pointer, audio.muted);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
