// state.js — the garden's state: one plain object, created fresh, mutated only
// through the functions here. No persistence: every run starts a new night.
import { BEDS, CROPS, CROP_ORDER, MOONS, SEASONS, START } from './config.js';

export function newState() {
  const plots = [];
  for (let r = 0; r < BEDS.rows; r++) {
    for (let c = 0; c < BEDS.cols; c++) {
      plots.push({ row: r, col: c, crop: null, progress: 0, water: 0, compost: 0, ready: false });
    }
  }
  return {
    day: START.day,
    coins: START.coins,
    seeds: { ...START.seeds },
    harvested: { ...START.harvested },
    plots,
    tool: 'can',
    seed: 'moonmint',
    message: 'Welcome to the Moonlit Herb Garden. Plant by moonlight, water well, harvest at dawn.',
    log: [],
    waterAnim: null, // {plot, t} while droplets fall
    harvestedToday: 0,
    earnedToday: 0,
  };
}

export function seasonOf(day) {
  const idx = Math.floor((day - 1) / SEASONS[0].days) % SEASONS.length;
  return { ...SEASONS[idx], index: idx, dayInSeason: ((day - 1) % SEASONS[0].days) + 1 };
}

export function moonOf(day) {
  return MOONS[(day - 1) % MOONS.length];
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const total = CROPS[plot.crop].days;
  const p = Math.min(1, plot.progress / total);
  if (p >= 1) return 4;
  if (p >= 0.75) return 3;
  if (p >= 0.4) return 2;
  if (p > 0) return 1;
  return 0;
}

export function plotAt(state, x, y) {
  for (const p of state.plots) {
    const px = BEDS.x + p.col * (BEDS.w + BEDS.gapX);
    const py = BEDS.y + p.row * (BEDS.h + BEDS.gapY);
    if (x >= px && x < px + BEDS.w && y >= py && y < py + BEDS.h) return p;
  }
  return null;
}

export function say(state, text) {
  state.message = text;
  state.log.unshift(`Day ${state.day}: ${text}`);
  if (state.log.length > 5) state.log.pop();
}

export function seasonBonusValue(state, crop) {
  const s = seasonOf(state.day);
  return s.bonus === crop ? Math.round(CROPS[crop].value * 1.5) : CROPS[crop].value;
}
