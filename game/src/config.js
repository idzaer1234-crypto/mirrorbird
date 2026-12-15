// Every layout number and colour in one place. The game draws in a fixed 1280x720 logical
// area and the renderer scales it to the window, so no rule depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

export const PANEL = {
  width: 580,
  height: 518,
  y: 112,
  leftX: 40,
  rightX: 660,
  radius: 22,
};

export const COUNTER = { x: 1026, y: 20, width: 214, height: 70 };

export const TIMER = { x: 560, y: 656, width: 160, height: 42 };
export const HINT_BOX = { x: 40, y: 656, width: 124, height: 42 };
export const RESET_BOX = { x: 176, y: 656, width: 138, height: 42 };
export const SOUND_BOX = { x: 1100, y: 656, width: 140, height: 42 };

export const DIFF_TIME_PENALTY = 3;
export const HINT_TIME_PENALTY = 8;
export const HINT_SECONDS = 3;

export const PALETTE = {
  ink: '#0a1422',
  ink2: '#112338',
  panel: '#132a3f',
  panelLine: '#2d4c66',
  gold: '#ffd166',
  goldDeep: '#e8a93b',
  mint: '#2ec4b6',
  coral: '#ff6b6b',
  cream: '#fff6e6',
  mist: '#a9c1d6',
  muted: '#6f8aa3',
  white: '#ffffff',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const DISPLAY = 'Georgia, "Times New Roman", serif';

export const BEST_KEY = 'mirrorbird.best';
export const MUTE_KEY = 'mirrorbird.muted';
export const PROGRESS_KEY = 'mirrorbird.progress';
