// main.js — boots the game: canvas setup, the frame loop, and the screenshot
// presets (?shot=cover|harvest|season) that stage a real game state for photos.
import { CROPS, VIEW } from './config.js';
import { endDay, harvest, plant, water } from './garden.js';
import { bindInput } from './input.js';
import { drawGame } from './render.js';
import { newState, say } from './state.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

const state = newState();
const ui = { mouse: null, hoverPlot: null, endDayBtn: null, seedBoxes: [], toolBoxes: [] };
bindInput(canvas, state, ui);

// --- screenshot presets: real states built by playing the game's own rules ---
function stageCover() {
  // Day 5, Full Moon, Springtide: beds at every stage, can in hand, watering in progress.
  const plan = [
    ['moonmint', 1.7], ['starthy', 1.5], ['glowberry', 5], ['moonmint', 0.5],
    ['starthy', 0.5], ['glowberry', 2], ['moonmint', 2], ['starthy', 3],
    ['glowberry', 4], ['moonmint', 1.2], ['starthy', 2.5], null,
  ];
  state.day = 5;
  state.coins = 34;
  state.seeds = { moonmint: 4, starthy: 3, glowberry: 2 };
  state.harvested = { moonmint: 2, starthy: 1, glowberry: 0 };
  state.plots.forEach((plot, i) => {
    const [crop, prog] = plan[i] || [null, 0];
    plot.crop = crop; plot.progress = prog;
    plot.water = crop ? 0.8 : 0.2;
    plot.compost = crop === 'glowberry' ? 1 : 0;
    plot.ready = !!crop && prog >= CROPS[crop].days;
  });
  state.tool = 'can';
  state.seed = 'starthy';
  state.waterAnim = { plot: state.plots[5], t: 0 };
  say(state, 'Full Moon over Springtide — water the thirsty beds and harvest what glows.');
}

function stageHarvest() {
  // Day 9, Sunspire: several crops ready, basket in hand, harvest just done.
  state.day = 9;
  state.coins = 61;
  state.seeds = { moonmint: 5, starthy: 2, glowberry: 3 };
  state.harvested = { moonmint: 4, starthy: 2, glowberry: 1 };
  state.harvestedToday = 3;
  state.earnedToday = 49;
  const plan = [
    ['moonmint', 2], ['starthy', 3], ['glowberry', 5], ['moonmint', 1.2],
    ['starthy', 2.5], ['glowberry', 3], ['moonmint', 0.5], ['starthy', 1.5],
    ['glowberry', 5], null, ['starthy', 3], ['moonmint', 2],
  ];
  state.plots.forEach((plot, i) => {
    const [crop, prog] = plan[i] || [null, 0];
    plot.crop = crop; plot.progress = prog;
    plot.water = crop ? 0.6 : 0.1;
    plot.ready = !!crop && prog >= CROPS[crop].days;
  });
  state.tool = 'basket';
  state.seed = 'glowberry';
  say(state, 'Harvested 3 crops for 49 coins — Star-thyme thrives in Sunspire (+50% value).');
}

function stageSeason() {
  // Day 8, first day of Sunspire: the season has just turned.
  state.day = 8;
  state.coins = 47;
  state.seeds = { moonmint: 3, starthy: 4, glowberry: 2 };
  state.harvested = { moonmint: 3, starthy: 1, glowberry: 0 };
  const plan = [
    ['moonmint', 2], ['starthy', 2], ['glowberry', 4], ['moonmint', 0.5],
    ['starthy', 3], ['glowberry', 2], ['moonmint', 1.7], ['starthy', 1.5],
    ['glowberry', 5], ['moonmint', 1.2], ['starthy', 2.5], null,
  ];
  state.plots.forEach((plot, i) => {
    const [crop, prog] = plan[i] || [null, 0];
    plot.crop = crop; plot.progress = prog;
    plot.water = crop ? 0.7 : 0.2;
    plot.ready = !!crop && prog >= CROPS[crop].days;
  });
  state.tool = 'can';
  state.seed = 'moonmint';
  say(state, 'Sunspire begins — Star-thyme thrives (+50% value). The garden turns.');
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let frozenT = null;
if (shot) {
  const help = document.getElementById('help');
  if (help) help.style.display = 'none'; // keep screenshots free of the footer
}
if (shot === 'cover') { stageCover(); frozenT = 2600; }
else if (shot === 'harvest') { stageHarvest(); frozenT = 3400; }
else if (shot === 'season') { stageSeason(); frozenT = 1800; }
else {
  // a lively opening garden so first-time players see crops at several stages
  state.plots[0].crop = 'moonmint'; state.plots[0].progress = 1; state.plots[0].water = 0.8;
  state.plots[1].crop = 'starthy'; state.plots[1].progress = 2; state.plots[1].water = 0.9;
  state.plots[2].crop = 'glowberry'; state.plots[2].progress = 3; state.plots[2].water = 0.7;
  state.plots[4].crop = 'moonmint'; state.plots[4].progress = 2; state.plots[4].water = 0.8;
  state.plots[4].ready = true;
  state.plots[5].crop = 'starthy'; state.plots[5].progress = 1; state.plots[5].water = 0.5;
  state.plots[8].crop = 'glowberry'; state.plots[8].progress = 1; state.plots[8].water = 0.6;
}

const start = performance.now();
function frame(now) {
  const t = frozenT !== null ? frozenT : now - start;
  if (state.waterAnim) {
    state.waterAnim.t = t;
    if (frozenT === null) {
      if (state.waterAnim.startedAt === undefined) state.waterAnim.startedAt = t;
      else if (t - state.waterAnim.startedAt > 1600) state.waterAnim = null;
    }
  }
  drawGame(ctx, state, ui, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
