// Named, deterministic scenes for the four screenshots, selected with ?shot=<name>.
// Each one sets the same state a real player would reach: some differences found, some
// still hidden, and the counter showing how many are left.

import { PANEL } from './config.js';

export function stageShot(name, world) {
  const state = world.state;
  state.shot = true;
  state.paused = false;
  state.ripples = [];
  state.hint = null;
  state.toast = null;
  state.time = 0;
  state.shake = 0;
  state.reticle = { active: false, x: PANEL.width / 2, y: PANEL.height / 2 };
  state.levelTimes = [null, null, null];
  state.missesByLevel = [0, 0, 0];
  state.hintsByLevel = [0, 0, 0];

  const setFound = (ids) => {
    state.found = new Set(ids);
  };

  if (name === 'title') {
    state.screen = 'title';
    state.levelIndex = 0;
    state.found = new Set();
    state.elapsed = 0;
    return;
  }

  if (name === 'harbor') {
    world.startLevel(1);
    setFound(['cloud', 'sail']);
    state.elapsed = 71;
    state.levelTimes = [38, null, null];
    state.missesByLevel = [1, 2, 0];
    return;
  }

  if (name === 'observatory') {
    world.startLevel(2);
    setFound(['moon', 'shoot', 'dome', 'lantern']);
    state.elapsed = 58;
    state.levelTimes = [38, 71, null];
    state.missesByLevel = [1, 2, 1];
    return;
  }

  if (name === 'complete') {
    world.startLevel(2);
    setFound(world.scenes[2].diffs.map((d) => d.id));
    state.elapsed = 58;
    state.levelTimes = [38, 71, 58];
    state.missesByLevel = [0, 1, 0];
    state.hintsByLevel = [0, 0, 0];
    state.screen = 'complete';
    return;
  }

  // Default and 'sunroom': the middle of the first scene.
  world.startLevel(0);
  setFound(['bird', 'pot', 'frame']);
  state.elapsed = 42;
  state.levelTimes = [null, null, null];
  state.missesByLevel = [1, 0, 0];
}
