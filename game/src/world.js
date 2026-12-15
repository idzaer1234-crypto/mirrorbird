// The game's state and rules: three scenes of six differences, one at a time. A correct
// click marks that difference in both pictures; a wrong click adds a small time penalty;
// a hint rings one unfound difference for a few seconds at a time cost. When all six in a
// scene are found, the scene clears and the next one opens.

import { DIFF_TIME_PENALTY, HINT_SECONDS, HINT_TIME_PENALTY, PANEL, BEST_KEY } from './config.js';

export function createWorld(scenes) {
  const state = {
    screen: 'title', // title | play | cleared | complete
    levelIndex: 0,
    found: new Set(),
    elapsed: 0,
    levelTimes: [null, null, null],
    missesByLevel: [0, 0, 0],
    hintsByLevel: [0, 0, 0],
    ripples: [],
    hint: null,
    reticle: { active: false, x: PANEL.width / 2, y: PANEL.height / 2 },
    paused: false,
    shake: 0,
    toast: null,
    time: 0,
    best: readBest(),
    shot: false,
  };

  function readBest() {
    try {
      const raw = window.localStorage.getItem(BEST_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return typeof parsed?.score === 'number' ? parsed : null;
    } catch {
      return null;
    }
  }

  function saveBest(score, totalTime) {
    if (!state.best || score > state.best.score) {
      state.best = { score, time: Math.round(totalTime) };
      try {
        window.localStorage.setItem(BEST_KEY, JSON.stringify(state.best));
      } catch {
        // Storage may be off; the best score then lasts this visit only.
      }
    }
  }

  function scene() {
    return scenes[state.levelIndex];
  }

  function remaining() {
    return scene().diffs.filter((d) => !state.found.has(d.id));
  }

  function totalMisses() {
    return state.missesByLevel.reduce((a, b) => a + b, 0);
  }

  function totalHints() {
    return state.hintsByLevel.reduce((a, b) => a + b, 0);
  }

  function totalTime() {
    let sum = 0;
    for (let i = 0; i < scenes.length; i += 1) {
      sum += state.levelTimes[i] ?? (i === state.levelIndex ? state.elapsed : 0);
    }
    return sum;
  }

  function startLevel(index) {
    const clamped = Math.max(0, Math.min(scenes.length - 1, index));
    state.levelIndex = clamped;
    state.found = new Set();
    state.elapsed = 0;
    state.missesByLevel[clamped] = 0;
    state.hintsByLevel[clamped] = 0;
    state.levelTimes[clamped] = null;
    state.ripples = [];
    state.hint = null;
    state.reticle = { active: false, x: PANEL.width / 2, y: PANEL.height / 2 };
    state.paused = false;
    state.toast = null;
    state.screen = 'play';
  }

  function startGame() {
    state.levelTimes = [null, null, null];
    state.missesByLevel = [0, 0, 0];
    state.hintsByLevel = [0, 0, 0];
    startLevel(0);
  }

  function completeLevel() {
    state.levelTimes[state.levelIndex] = state.elapsed;
    state.hint = null;
    state.reticle.active = false;
    state.screen = 'cleared';
  }

  function nextLevel() {
    if (state.levelIndex < scenes.length - 1) {
      startLevel(state.levelIndex + 1);
    } else {
      state.screen = 'complete';
      state.paused = false;
      const score = computeScore();
      saveBest(score, totalTime());
    }
  }

  function computeScore() {
    const base = 3000 * scenes.length;
    const time = totalTime();
    const value = base - Math.round(time * 4) - totalMisses() * 140 - totalHints() * 180;
    return Math.max(300, value);
  }

  function stars() {
    const slip = totalMisses() + totalHints();
    const time = totalTime();
    if (slip <= 2 && time <= 170) return 3;
    if (slip <= 6 && time <= 270) return 2;
    return 1;
  }

  function checkAt(x, y) {
    if (state.screen !== 'play' || state.paused) return { hit: false };
    const r = remaining();
    let best = null;
    let bestDist = Infinity;
    for (const diff of r) {
      const dist = Math.hypot(diff.x - x, diff.y - y);
      if (dist <= diff.r && dist < bestDist) {
        best = diff;
        bestDist = dist;
      }
    }
    if (best) {
      state.found.add(best.id);
      if (state.hint?.id === best.id) state.hint = null;
      state.ripples.push({ x: best.x, y: best.y, t: 0, good: true, label: best.label });
      const left = remaining().length;
      state.toast = { text: `Found: ${best.label}`, t: 0, good: true };
      if (left === 0) completeLevel();
      return { hit: true, diff: best, complete: left === 0 };
    }
    state.missesByLevel[state.levelIndex] += 1;
    state.elapsed += DIFF_TIME_PENALTY;
    state.ripples.push({ x, y, t: 0, good: false });
    state.shake = 0.45;
    state.toast = { text: `Not quite — ${DIFF_TIME_PENALTY}s added`, t: 0, good: false };
    return { hit: false };
  }

  function useHint() {
    if (state.screen !== 'play' || state.paused) return null;
    const r = remaining();
    if (r.length === 0) return null;
    const target = r[0];
    state.hint = { id: target.id, until: state.time + HINT_SECONDS };
    state.hintsByLevel[state.levelIndex] += 1;
    state.elapsed += HINT_TIME_PENALTY;
    state.toast = { text: `Hint: ${target.label} (+${HINT_TIME_PENALTY}s)`, t: 0, good: true };
    state.reticle.active = false;
    return target;
  }

  function update(dt) {
    state.time += dt;
    if (state.screen === 'play' && !state.paused) {
      state.elapsed += dt;
      const cap = 3599; // keep the timer tidy on very long sessions
      if (state.elapsed > cap) state.elapsed = cap;
    }
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (state.toast) {
      state.toast.t += dt;
      if (state.toast.t > 2.4) state.toast = null;
    }
    for (const rip of state.ripples) rip.t += dt;
    state.ripples = state.ripples.filter((rip) => rip.t < 0.75);
    if (state.hint && state.time > state.hint.until) state.hint = null;
  }

  function moveReticle(dx, dy, dt) {
    if (state.screen !== 'play' || state.paused) return;
    if (dx === 0 && dy === 0) return;
    state.reticle.active = true;
    const speed = 430;
    state.reticle.x = Math.max(14, Math.min(PANEL.width - 14, state.reticle.x + dx * speed * dt));
    state.reticle.y = Math.max(14, Math.min(PANEL.height - 14, state.reticle.y + dy * speed * dt));
  }

  return {
    state,
    scenes,
    scene,
    remaining,
    totalMisses,
    totalHints,
    totalTime,
    startGame,
    startLevel,
    nextLevel,
    completeLevel,
    checkAt,
    useHint,
    update,
    computeScore,
    stars,
    moveReticle,
  };
}
