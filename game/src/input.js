// input.js — mouse and keyboard: tools, seeds, beds, and the End Day button.
// Every click maps to one garden action; nothing here touches the canvas.
import { CROP_ORDER, TOOLS } from './config.js';
import { buySeeds, compost, endDay, harvest, plant, water } from './garden.js';
import { plotAt } from './state.js';

function inside(box, x, y) {
  return box && x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h;
}

export function bindInput(canvas, state, ui) {
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    const y = (e.clientY - r.top) * (canvas.height / r.height);
    ui.mouse = { x, y };
    ui.hoverPlot = plotAt(state, x, y);
  });
  canvas.addEventListener('mouseleave', () => { ui.mouse = null; ui.hoverPlot = null; });

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    const y = (e.clientY - r.top) * (canvas.height / r.height);
    handleClick(state, ui, x, y);
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'enter' || k === ' ') { endDay(state); e.preventDefault(); return; }
    const tool = TOOLS.find((t) => t.key === k);
    if (tool) { state.tool = tool.id; return; }
    if (k === 'q') state.seed = 'moonmint';
    if (k === 'w') state.seed = 'starthy';
    if (k === 'e') state.seed = 'glowberry';
    if (k === 'b' && e.shiftKey) buySeeds(state, state.seed);
  });
}

export function handleClick(state, ui, x, y) {
  if (inside(ui.endDayBtn, x, y)) { endDay(state); return; }
  for (const box of ui.toolBoxes || []) {
    if (inside(box, x, y)) { state.tool = box.tool; return; }
  }
  for (const box of ui.seedBoxes || []) {
    if (inside(box, x, y)) { state.seed = box.crop; state.tool = 'trowel'; return; }
  }
  const plot = plotAt(state, x, y);
  if (!plot) return;
  if (state.tool === 'can') water(state, plot);
  else if (state.tool === 'trowel') plant(state, plot);
  else if (state.tool === 'compost') compost(state, plot);
  else if (state.tool === 'basket') harvest(state, plot);
}
