// Maplewood Household Budget — charts.
// One job: draw the spending charts on <canvas> with the 2D API only.
// No chart library, no images: every bar and slice is drawn from the
// household's real figures, so the pictures always match the tables.

import { CATEGORY_COLORS, money0 } from './data.js';

function setupCanvas(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
  return { ctx, width, height };
}

// Horizontal bars: one bar per budget category, spent vs. limit.
export function drawBudgetBars(canvas, rows) {
  const { ctx, width, height } = setupCanvas(canvas, rows.length * 44 + 16);
  const labelW = 96;
  const barX = labelW + 8;
  const barW = width - barX - 124; // leave room for the "$spent of $limit" label
  const max = Math.max(...rows.map((r) => Math.max(r.limit, r.spent)), 1);
  ctx.clearRect(0, 0, width, height);
  rows.forEach((row, i) => {
    const y = 14 + i * 44;
    ctx.fillStyle = '#33413a';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.category, labelW, y + 11);
    // Budget limit as a light track.
    ctx.fillStyle = '#e8e2d4';
    roundRect(ctx, barX, y, barW, 22);
    ctx.fill();
    // Spent portion.
    const spentW = Math.max(2, (row.spent / max) * barW);
    ctx.fillStyle = row.spent > row.limit ? '#b4452f' : CATEGORY_COLORS[row.category] || '#2e6b4f';
    roundRect(ctx, barX, y, spentW, 22);
    ctx.fill();
    // Limit marker line.
    const limitX = barX + (row.limit / max) * barW;
    ctx.strokeStyle = '#33413a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(limitX, y - 3);
    ctx.lineTo(limitX, y + 25);
    ctx.stroke();
    // Value label: inside the spent bar in white when it fits, else after it.
    const label = money0(row.spent) + ' of ' + money0(row.limit);
    if (spentW >= 132) {
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'right';
      ctx.fillText(label, barX + spentW - 8, y + 11);
    } else {
      ctx.fillStyle = '#33413a';
      ctx.textAlign = 'left';
      ctx.fillText(label, barX + spentW + 8, y + 11);
    }
  });
}

// Donut: share of total spending by category.
export function drawDonut(canvas, rows) {
  const size = 260;
  const { ctx, width, height } = setupCanvas(canvas, size);
  const total = rows.reduce((s, r) => s + r.spent, 0) || 1;
  const cx = 110;
  const cy = size / 2;
  const outer = 96;
  const inner = 58;
  let angle = -Math.PI / 2;
  ctx.clearRect(0, 0, width, height);
  rows.forEach((row) => {
    if (row.spent <= 0) return;
    const sweep = (row.spent / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.fillStyle = CATEGORY_COLORS[row.category] || '#888';
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fill();
    angle += sweep;
  });
  // Hole + centre label.
  ctx.beginPath();
  ctx.fillStyle = '#fdfbf6';
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f2d26';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 17px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(money0(total), cx, cy - 8);
  ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillStyle = '#5c6b62';
  ctx.fillText('spent in Nov', cx, cy + 12);
  // Legend to the right.
  let ly = 18;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
  rows.forEach((row) => {
    ctx.fillStyle = CATEGORY_COLORS[row.category] || '#888';
    ctx.fillRect(218, ly - 5, 10, 10);
    ctx.fillStyle = '#33413a';
    const share = Math.round((row.spent / total) * 100);
    ctx.fillText(row.category + ' · ' + share + '%', 234, ly);
    ly += 24;
  });
}

// Vertical bars: spending per week of November.
export function drawWeeklyBars(canvas, weeks) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  const max = Math.max(...weeks.map((w) => w.spent), 1);
  const padL = 8;
  const padB = 34;
  const padT = 26;
  const slot = (width - padL * 2) / weeks.length;
  const barW = Math.min(64, slot * 0.55);
  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  weeks.forEach((w, i) => {
    const x = padL + slot * i + (slot - barW) / 2;
    const h = ((height - padB - padT) * w.spent) / max;
    const y = height - padB - h;
    ctx.fillStyle = '#2e6b4f';
    roundRect(ctx, x, y, barW, h);
    ctx.fill();
    ctx.fillStyle = '#1f2d26';
    ctx.font = 'bold 12px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(money0(w.spent), x + barW / 2, y - 6);
    ctx.fillStyle = '#5c6b62';
    ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(w.label, x + barW / 2, height - 14);
  });
}

function roundRect(ctx, x, y, w, h) {
  const r = Math.min(5, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
