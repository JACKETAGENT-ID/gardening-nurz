// garden.js — the rules: plant, water, compost, harvest, and ending the day.
// Water and soil carry between days; the moon and the season shape growth.
import { CROPS, MOONS, SEASONS } from './config.js';
import { moonOf, say, seasonBonusValue, seasonOf, stageOf } from './state.js';

export function plant(state, plot) {
  if (plot.crop) { say(state, 'That bed is already planted. Harvest it first.'); return false; }
  const crop = state.seed;
  if (state.seeds[crop] <= 0) { say(state, `No ${CROPS[crop].name} seeds left — harvest more to earn coins for seeds.`); return false; }
  state.seeds[crop] -= 1;
  plot.crop = crop;
  plot.progress = 0;
  plot.water = Math.max(plot.water, 0.3);
  say(state, `Planted ${CROPS[crop].name}. ${CROPS[crop].desc}`);
  return true;
}

export function water(state, plot) {
  if (!plot.crop) { say(state, 'Nothing planted here yet — plant a seed first, then water it.'); return false; }
  if (plot.water >= 1) { say(state, 'This bed is already soaked. Soil stays wet into tomorrow.'); return false; }
  plot.water = 1;
  state.waterAnim = { plot, t: 0 };
  say(state, `Watered the ${CROPS[plot.crop].name}. Moist soil carries into tomorrow.`);
  return true;
}

export function compost(state, plot) {
  if (!plot.crop) { say(state, 'Compost feeds a growing plant — plant something here first.'); return false; }
  if (plot.compost >= 2) { say(state, 'This bed is rich enough already.'); return false; }
  plot.compost += 1;
  say(state, `Compost worked into the soil. The ${CROPS[plot.crop].name} will grow faster.`);
  return true;
}

export function harvest(state, plot) {
  if (!plot.crop) { say(state, 'Empty bed — nothing to harvest.'); return false; }
  if (stageOf(plot) < 4) { say(state, `The ${CROPS[plot.crop].name} is not ready yet — let the moon finish it.`); return false; }
  const crop = plot.crop;
  const value = seasonBonusValue(state, crop);
  state.coins += value;
  state.harvested[crop] += 1;
  state.harvestedToday += 1;
  state.earnedToday += value;
  plot.crop = null; plot.progress = 0; plot.ready = false;
  plot.water = Math.max(0, plot.water - 0.4);
  say(state, `Harvested ${CROPS[crop].name} for ${value} coins${seasonOf(state.day).bonus === crop ? ' (season bonus!)' : ''}.`);
  return true;
}

// One night passes: growth from water, moonlight and compost; water dries a little.
export function endDay(state) {
  const moon = moonOf(state.day);
  const season = seasonOf(state.day);
  let grown = 0, withered = 0;
  for (const plot of state.plots) {
    if (!plot.crop) { plot.water = Math.max(0, plot.water - 0.1); continue; }
    const dry = plot.water <= 0.05;
    let gain = dry ? 0.15 : 1.0;
    gain *= moon.growth;
    if (plot.crop === 'glowberry' && moon.name === 'Full Moon') gain *= 1.6;
    gain += plot.compost * 0.25;
    plot.progress += gain;
    if (dry) withered += 1; else grown += 1;
    plot.water = Math.max(0, plot.water - 0.35);
    if (stageOf(plot) === 4) plot.ready = true;
  }
  state.day += 1;
  state.harvestedToday = 0;
  state.earnedToday = 0;
  const next = seasonOf(state.day);
  if (next.index !== season.index) {
    say(state, `${next.name} begins — ${next.bonusText}. The garden turns.`);
  } else if (moonOf(state.day).name === 'Full Moon') {
    say(state, `Day ${state.day}: a Full Moon rises. Glowberries drink the light.`);
  } else {
    say(state, `Day ${state.day} dawns (${moonOf(state.day).name}). ${grown} crop${grown === 1 ? '' : 's'} grew${withered ? `, ${withered} thirsty in dry soil` : ''}.`);
  }
}

export function buySeeds(state, crop) {
  const cost = 3;
  if (state.coins < cost) { say(state, `A seed packet costs ${cost} coins — harvest something first.`); return false; }
  state.coins -= cost;
  state.seeds[crop] += 3;
  say(state, `Bought 3 ${CROPS[crop].name} seeds for ${cost} coins.`);
  return true;
}

export { MOONS, SEASONS };
