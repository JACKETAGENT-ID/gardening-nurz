// config.js — Moonlit Herb Garden: every tunable number lives here.
// Crops, seasons, moon phases, tools and layout. No other file hard-codes them.
export const VIEW = { w: 1280, h: 720 };

export const CROPS = {
  moonmint: {
    name: 'Moonmint', plural: 'Moonmint', days: 2, value: 6, seedCost: 1,
    color: '#8ff5c8', glow: '#5cf2a8', leaf: '#3fae7c',
    desc: 'Fast and steady. 2 days to harvest.',
  },
  starthy: {
    name: 'Star-thyme', plural: 'Star-thyme', days: 3, value: 12, seedCost: 1,
    color: '#c9a6ff', glow: '#a678ff', leaf: '#7a5fd0',
    desc: 'Star-shaped blooms. 3 days to harvest.',
  },
  glowberry: {
    name: 'Glowberry', plural: 'Glowberries', days: 5, value: 25, seedCost: 1,
    color: '#7fd4ff', glow: '#4db8ff', leaf: '#3f7fb0',
    desc: 'Slow, precious, moon-hungry. 5 days to harvest.',
  },
};
export const CROP_ORDER = ['moonmint', 'starthy', 'glowberry'];

// Growth stages shown on a plot: 0 seed, 1 sprout, 2 growing, 3 mature, 4 ready.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Mature', 'Ready'];

export const SEASONS = [
  { name: 'Springtide', days: 7, tint: '#2c4a3a', bonus: 'moonmint', bonusText: 'Moonmint thrives (+50% value)' },
  { name: 'Sunspire', days: 7, tint: '#4a3d22', bonus: 'starthy', bonusText: 'Star-thyme thrives (+50% value)' },
  { name: 'Emberfall', days: 7, tint: '#4a2c22', bonus: 'glowberry', bonusText: 'Glowberries thrive (+50% value)' },
  { name: 'Frosthollow', days: 7, tint: '#24344a', bonus: 'moonmint', bonusText: 'Moonmint thrives (+50% value)' },
];

// 8-day moon cycle. Full moon doubles Glowberry growth and speeds the rest.
export const MOONS = [
  { name: 'New Moon', light: 0.15, growth: 0.6 },
  { name: 'Waxing Crescent', light: 0.35, growth: 0.8 },
  { name: 'First Quarter', light: 0.55, growth: 1.0 },
  { name: 'Waxing Gibbous', light: 0.8, growth: 1.2 },
  { name: 'Full Moon', light: 1.0, growth: 1.6 },
  { name: 'Waning Gibbous', light: 0.8, growth: 1.2 },
  { name: 'Last Quarter', light: 0.55, growth: 1.0 },
  { name: 'Waning Crescent', light: 0.35, growth: 0.8 },
];

export const TOOLS = [
  { id: 'can', name: 'Watering Can', key: '1', hint: 'Click a bed to water it' },
  { id: 'trowel', name: 'Trowel', key: '2', hint: 'Click a bed to plant the chosen seed' },
  { id: 'compost', name: 'Compost', key: '3', hint: 'Click a bed to enrich its soil (+growth)' },
  { id: 'basket', name: 'Harvest Basket', key: '4', hint: 'Click a ready crop to harvest it' },
];

export const START = {
  coins: 12, day: 1,
  seeds: { moonmint: 6, starthy: 5, glowberry: 4 },
  harvested: { moonmint: 0, starthy: 0, glowberry: 0 },
};

// A bed: 4 columns x 3 rows in the garden area.
export const BEDS = { cols: 4, rows: 3, x: 28, y: 96, w: 176, h: 128, gapX: 14, gapY: 16 };

// Small deterministic RNG so fireflies and stars never jump between runs.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
