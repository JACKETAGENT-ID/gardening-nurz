// render.js — draws the whole night garden on one canvas: sky, moon, beds,
// crops at every stage, the gardener with her watering can, and the side panels
// (season calendar, seed inventory, harvest inventory, tool belt).
import { BEDS, CROP_ORDER, CROPS, MOONS, STAGE_NAMES, TOOLS, VIEW, mulberry32 } from './config.js';
import { moonOf, seasonOf, stageOf } from './state.js';

const stars = (() => {
  const rnd = mulberry32(20261201);
  return Array.from({ length: 90 }, () => ({ x: rnd() * VIEW.w, y: rnd() * 300, r: 0.6 + rnd() * 1.4, tw: rnd() * 6.28 }));
})();
const fireflies = (() => {
  const rnd = mulberry32(77);
  return Array.from({ length: 26 }, () => ({ x: rnd() * 760 + 20, y: 110 + rnd() * 380, ph: rnd() * 6.28, sp: 0.4 + rnd() * 0.8 }));
})();

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = 'rgba(16,20,44,0.82)') {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,170,255,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawMoon(ctx, cx, cy, r, light, t) {
  ctx.save();
  ctx.shadowColor = '#ffe9a8';
  ctx.shadowBlur = 30 + light * 30;
  ctx.fillStyle = '#ffedb0';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(220,190,120,0.5)';
  ctx.beginPath(); ctx.arc(cx - r * 0.3, cy - r * 0.2, r * 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * 0.25, cy + r * 0.3, r * 0.13, 0, Math.PI * 2); ctx.fill();
  // shadow side for the phase
  ctx.fillStyle = `rgba(24,28,58,${(1 - light) * 0.85})`;
  ctx.beginPath(); ctx.arc(cx + r * (1 - light) * 0.9, cy, r * 0.98, -Math.PI / 2, Math.PI / 2); ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, x, y, crop, stage, t, ready) {
  const c = CROPS[crop];
  ctx.save();
  ctx.translate(x, y);
  if (stage >= 0) {
    ctx.fillStyle = '#5a4632';
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill(); // seed
  }
  if (stage >= 1) {
    ctx.strokeStyle = c.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -10, -8, -14); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -10, 8, -14); ctx.stroke();
  }
  if (stage >= 2) {
    ctx.strokeStyle = c.leaf; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-6, -16, -12, -24); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -16, 12, -24); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke();
    ctx.fillStyle = c.leaf;
    ctx.beginPath(); ctx.ellipse(-11, -20, 6, 3.5, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, -20, 6, 3.5, 0.6, 0, Math.PI * 2); ctx.fill();
  }
  if (stage >= 3) {
    ctx.strokeStyle = c.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8, -20, -14, -34); ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, -20, 14, -34); ctx.moveTo(0, 0); ctx.lineTo(0, -38); ctx.stroke();
    ctx.fillStyle = c.color;
    ctx.beginPath(); ctx.arc(-14, -36, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -36, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -40, 6, 0, Math.PI * 2); ctx.fill();
  }
  if (stage >= 4) {
    ctx.save();
    ctx.shadowColor = c.glow; ctx.shadowBlur = 16;
    ctx.fillStyle = c.color;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.sin(t * 0.001 + i) * 0.08;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 13, -30 + Math.sin(a) * 10, 6.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff8d0';
    ctx.beginPath(); ctx.arc(0, -30, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  if (ready) {
    // fireflies ring a ready crop
    for (let i = 0; i < 3; i++) {
      const a = t * 0.0012 + i * 2.1;
      const fx = x + Math.cos(a) * 26, fy = y - 28 + Math.sin(a * 1.3) * 12;
      ctx.save();
      ctx.shadowColor = '#ffe66d'; ctx.shadowBlur = 10;
      ctx.fillStyle = `rgba(255,230,109,${0.55 + 0.45 * Math.sin(t * 0.004 + i * 2)})`;
      ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}

function drawWateringCan(ctx, x, y, s, tilt) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  ctx.fillStyle = '#7fb3d5';
  ctx.strokeStyle = '#4a7ba6'; ctx.lineWidth = 2;
  rr(ctx, -16, -12, 30, 24, 6); ctx.fill(); ctx.stroke(); // body
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(30, -16); ctx.lineTo(34, -12); ctx.lineTo(16, 2); ctx.closePath(); ctx.fill(); ctx.stroke(); // spout
  ctx.fillStyle = '#9fd0f0';
  ctx.beginPath(); ctx.arc(33, -15, 4, 0, Math.PI * 2); ctx.fill(); // rose
  ctx.strokeStyle = '#4a7ba6'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-6, -14, 9, Math.PI, 0); ctx.stroke(); // handle
  ctx.restore();
}

function drawGardener(ctx, x, y, t, watering) {
  ctx.save();
  ctx.translate(x, y);
  // lantern glow
  ctx.save();
  const g = ctx.createRadialGradient(0, -70, 4, 0, -70, 90);
  g.addColorStop(0, 'rgba(255,200,110,0.35)'); g.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -70, 90, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // body: hooded gardener in deep blue cloak
  ctx.fillStyle = '#2e3a6e';
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-20, -46, -8, -52); ctx.lineTo(8, -52); ctx.quadraticCurveTo(20, -46, 16, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -60, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e3a6e';
  ctx.beginPath(); ctx.arc(0, -62, 12, Math.PI, 0); ctx.fill(); // hood
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(24, -34, 5, 0, Math.PI * 2); ctx.fill(); // hand
  drawWateringCan(ctx, 34, -30, 0.9, watering ? -0.5 : -0.15);
  // lantern in other hand
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, -34); ctx.lineTo(-26, -22); ctx.stroke();
  ctx.fillStyle = '#ffcf7a';
  rr(ctx, -32, -22, 12, 16, 3); ctx.fill();
  ctx.strokeStyle = '#8a6a3a'; ctx.stroke();
  ctx.restore();
}

export function drawGame(ctx, state, ui, t) {
  const moon = moonOf(state.day);
  const season = seasonOf(state.day);
  // --- night sky
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  sky.addColorStop(0, '#0b1030'); sky.addColorStop(0.55, '#141b3d'); sky.addColorStop(1, '#1d2340');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  for (const s of stars) {
    ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.4 * Math.abs(Math.sin(t * 0.0006 + s.tw))})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  drawMoon(ctx, 1232, 38, 20, moon.light, t);
  ctx.fillStyle = '#ffe9a8'; ctx.font = '12px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText(moon.name, 1204, 34);
  ctx.fillStyle = '#9aa8d8'; ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(`growth x${moon.growth.toFixed(1)}`, 1204, 50);

  // --- top bar
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f5e6b8'; ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('🌙 Moonlit Herb Garden', 24, 38);
  ctx.fillStyle = '#c9d2f2'; ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`Day ${state.day}  ·  ${season.name} (day ${season.dayInSeason} of 7)  ·  ${season.bonusText}`, 24, 62);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 18px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(`🪙 ${state.coins} coins`, 1000, 40);
  ctx.textAlign = 'left';

  // End Day button
  const endBtn = { x: 1010, y: 56, w: 150, h: 34 };
  ctx.fillStyle = '#3a5a8c'; rr(ctx, endBtn.x, endBtn.y, endBtn.w, endBtn.h, 8); ctx.fill();
  ctx.strokeStyle = '#7fa8e0'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🌅 End Day  ⏎', endBtn.x + endBtn.w / 2, endBtn.y + 22);
  ctx.textAlign = 'left';
  ui.endDayBtn = endBtn;

  // --- garden beds
  for (const plot of state.plots) {
    const px = BEDS.x + plot.col * (BEDS.w + BEDS.gapX);
    const py = BEDS.y + plot.row * (BEDS.h + BEDS.gapY);
    const hover = ui.hoverPlot === plot;
    ctx.fillStyle = hover ? '#4a3a22' : '#3a2c1c';
    rr(ctx, px, py, BEDS.w, BEDS.h, 12); ctx.fill();
    ctx.strokeStyle = hover ? '#ffd76a' : '#6b5232'; ctx.lineWidth = hover ? 2.5 : 1.5; ctx.stroke();
    // soil rows
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(px + 10, py + i * 30); ctx.lineTo(px + BEDS.w - 10, py + i * 30); ctx.stroke(); }
    // water sheen
    if (plot.water > 0.05) {
      ctx.fillStyle = `rgba(90,140,255,${0.10 + plot.water * 0.16})`;
      rr(ctx, px + 4, py + BEDS.h - 22, BEDS.w - 8, 16, 6); ctx.fill();
      ctx.fillStyle = '#9fc4ff'; ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(`💧 ${Math.round(plot.water * 100)}%`, px + 10, py + BEDS.h - 9);
    }
    if (plot.compost > 0) {
      ctx.fillStyle = '#c9a86a'; ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(`🌿 compost x${plot.compost}`, px + BEDS.w - 92, py + BEDS.h - 9);
    }
    if (plot.crop) {
      const stage = stageOf(plot);
      const cx = px + BEDS.w / 2, cy = py + BEDS.h - 26;
      drawCrop(ctx, cx, cy, plot.crop, stage, t, plot.ready);
      ctx.fillStyle = '#e8ecff'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`${CROPS[plot.crop].name} — ${STAGE_NAMES[stage]}`, cx, py + 18);
      ctx.textAlign = 'left';
      if (plot.ready) {
        ctx.fillStyle = '#ffe66d'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('✦ READY — harvest! ✦', cx, py + 34);
        ctx.textAlign = 'left';
      }
    } else {
      ctx.fillStyle = 'rgba(220,210,180,0.5)'; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('empty bed', px + BEDS.w / 2, py + BEDS.h / 2);
      ctx.textAlign = 'left';
    }
  }

  // watering droplets animation
  if (state.waterAnim) {
    const p = state.waterAnim.plot;
    const px = BEDS.x + p.col * (BEDS.w + BEDS.gapX) + BEDS.w / 2;
    const py = BEDS.y + p.row * (BEDS.h + BEDS.gapY) + 30;
    for (let i = 0; i < 8; i++) {
      const drop = ((state.waterAnim.t * 0.004 + i / 8) % 1);
      ctx.fillStyle = `rgba(140,190,255,${1 - drop})`;
      ctx.beginPath(); ctx.arc(px - 30 + i * 9, py + drop * 55, 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  // fireflies over the garden
  for (const f of fireflies) {
    const fx = f.x + Math.sin(t * 0.0004 * f.sp + f.ph) * 18;
    const fy = f.y + Math.cos(t * 0.0005 * f.sp + f.ph) * 10;
    ctx.save();
    ctx.shadowColor = '#ffe66d'; ctx.shadowBlur = 8;
    ctx.fillStyle = `rgba(255,230,109,${0.35 + 0.4 * Math.abs(Math.sin(t * 0.002 + f.ph))})`;
    ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // gardener holding the watering can, bottom-left of the garden
  drawGardener(ctx, 82, 648, t, state.tool === 'can');
  ctx.fillStyle = '#c9d2f2'; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Mira the gardener — watering can in hand', 150, 622);
  ctx.fillStyle = '#8f9cc8';
  ctx.fillText('Click a bed with a tool, or press 1–4 to switch tools, Q/W/E for seeds.', 150, 642);

  // --- right panel
  const px0 = 812, pw = 444;
  panel(ctx, px0, 88, pw, 200);
  ctx.fillStyle = '#f5e6b8'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`📅 Season Calendar — ${season.name}`, px0 + 16, 112);
  ctx.fillStyle = '#9aa8d8'; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(season.bonusText, px0 + 16, 130);
  // 7-day strip of this season
  for (let d = 0; d < 7; d++) {
    const dx = px0 + 16 + d * 60;
    const isToday = d + 1 === season.dayInSeason;
    const m = MOONS[(state.day - season.dayInSeason + d) % MOONS.length];
    ctx.fillStyle = isToday ? '#3a5a8c' : 'rgba(255,255,255,0.06)';
    rr(ctx, dx, 140, 52, 66, 8); ctx.fill();
    if (isToday) { ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = isToday ? '#fff' : '#c9d2f2'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(isToday ? 'TODAY' : `Day ${d + 1}`, dx + 26, 158);
    drawMoon(ctx, dx + 26, 178, 9, m.light, t);
    ctx.fillStyle = '#8f9cc8'; ctx.font = '10px system-ui, sans-serif';
    ctx.fillText(m.name.split(' ')[0], dx + 26, 200);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#8f9cc8'; ctx.font = '12px system-ui, sans-serif';
  const nextSeason = ['Springtide', 'Sunspire', 'Emberfall', 'Frosthollow'][(season.index + 1) % 4];
  ctx.fillText(`Next: ${nextSeason} in ${7 - season.dayInSeason + 1} day(s)  ·  seasons turn every 7 days`, px0 + 16, 228);
  ctx.fillText(`Moon tonight: ${moon.name} — growth x${moon.growth.toFixed(1)}${moon.name === 'Full Moon' ? ' · Glowberry x2!' : ''}`, px0 + 16, 248);
  ctx.fillText(`Water and compost carry between days — wet soil keeps working.`, px0 + 16, 268);

  // seed inventory
  panel(ctx, px0, 300, pw, 118);
  ctx.fillStyle = '#f5e6b8'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('🌱 Seed Inventory', px0 + 16, 324);
  ctx.fillStyle = '#9aa8d8'; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Click a seed to plant it · Q / W / E to switch · 3 coins buys 3 more', px0 + 16, 342);
  ui.seedBoxes = [];
  CROP_ORDER.forEach((id, i) => {
    const bx = px0 + 16 + i * 144;
    const sel = state.seed === id;
    ctx.fillStyle = sel ? '#3a5a8c' : 'rgba(255,255,255,0.06)';
    rr(ctx, bx, 352, 132, 52, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = CROPS[id].color; ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`${CROPS[id].name}  ×${state.seeds[id]}`, bx + 10, 372);
    ctx.fillStyle = '#c9d2f2'; ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`${CROPS[id].days} days · ${CROPS[id].value} coins`, bx + 10, 390);
    ui.seedBoxes.push({ x: bx, y: 352, w: 132, h: 52, crop: id });
  });

  // harvest inventory
  panel(ctx, px0, 430, pw, 96);
  ctx.fillStyle = '#f5e6b8'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('🧺 Harvest Inventory', px0 + 16, 454);
  let hx = px0 + 16;
  for (const id of CROP_ORDER) {
    ctx.fillStyle = CROPS[id].color; ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`${CROPS[id].name} ×${state.harvested[id]}`, hx, 482);
    hx += 150;
  }
  ctx.fillStyle = '#9aa8d8'; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Harvested today: ${state.harvestedToday}  ·  earned today: ${state.earnedToday} coins`, px0 + 16, 506);

  // tool belt — the watering can is the gardener's hand tool
  panel(ctx, px0, 538, pw, 76);
  ctx.fillStyle = '#f5e6b8'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('🧰 Tool Belt — in hand:', px0 + 16, 562);
  ui.toolBoxes = [];
  TOOLS.forEach((tool, i) => {
    const bx = px0 + 16 + i * 108;
    const sel = state.tool === tool.id;
    ctx.fillStyle = sel ? '#3a5a8c' : 'rgba(255,255,255,0.06)';
    rr(ctx, bx, 570, 100, 34, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = sel ? '#fff' : '#c9d2f2'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`${tool.key} ${tool.name}`, bx + 50, 591);
    ctx.textAlign = 'left';
    ui.toolBoxes.push({ x: bx, y: 570, w: 100, h: 34, tool: tool.id });
  });

  // message bar
  ctx.fillStyle = 'rgba(10,14,34,0.85)';
  rr(ctx, 24, 676, 1232, 32, 8); ctx.fill();
  ctx.fillStyle = '#e8ecff'; ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(state.message.slice(0, 130), 38, 696);

  // cursor watering can when the can is the active tool
  if (state.tool === 'can' && ui.mouse) {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 6, 0.8, -0.4);
  }
}
