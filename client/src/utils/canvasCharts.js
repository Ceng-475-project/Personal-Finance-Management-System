/**
 * Saf JavaScript ile HTML5 <canvas> grafik çizimleri (harici grafik kütüphanesi yok).
 *
 *  drawPieChart(canvas, items)  – donut/pie chart of spending or income by category
 *  drawBarChart(canvas, months) – grouped monthly income (green) vs expense (red) bars
 *  drawLineChart(canvas, months)– monthly net savings trend line
 *  drawSparkline(canvas, points)– ana sayfadaki bakiye çizgisi
 *  exportMonthlyCsv(months)     – downloads the monthly report as a CSV file
 */

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2026-12' -> 'Dec 26' */
function shortMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${String(y).slice(2)}`;
}

/** Ayın adını grafiğin altına yazar. Yer darsa (örn. 12 ay) yazı dikey yazılır. */
function drawMonthLabel(ctx, text, x, y, space) {
  ctx.fillStyle = '#6b7280';
  if (space >= 52) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(text, x, y);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2); // 90 derece döndür
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** Formats large numbers compactly for axis labels (e.g. 45000 -> "45k"). */
function shortNumber(val) {
  const abs = Math.abs(val);
  if (abs >= 1000) return `${(val / 1000).toFixed(abs >= 10000 ? 0 : 1)}k`;
  return String(Math.round(val));
}

/** Prepares the canvas for HiDPI screens and returns { ctx, width, height }. */
function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 400;
  const height = canvas.clientHeight || 260;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  ctx.font = '12px Plus Jakarta Sans, Segoe UI, sans-serif';
  return { ctx, width, height };
}

function drawEmptyMessage(ctx, width, height, text = 'No data for this period') {
  ctx.fillStyle = '#6b7280';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2);
}

/** Draws a donut/pie chart for category totals. */
// data: { items: kategori toplamları, center: halkanın ortasına yazılacak toplam }
export function drawPieChart(canvas, { items = [], center = '' } = {}) {
  const { ctx, width, height } = setupCanvas(canvas);
  let total = 0;
  items.forEach((item) => {
    total += item.total;
  });
  if (!items.length || total <= 0) return drawEmptyMessage(ctx, width, height);

  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 14;
  let angle = -Math.PI / 2;

  for (const item of items) {
    const slice = (item.total / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + slice);
    ctx.closePath();
    ctx.fillStyle = item.color || '#6366f1';
    ctx.fill();
    angle += slice;
  }

  // Ortası boşaltılarak halka yapılır, içine toplam tutar yazılır
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.68, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.fillStyle = '#14231d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 17px Plus Jakarta Sans, Segoe UI, sans-serif';
  ctx.fillText(center, cx, cy);
}

/** Draws a grouped bar chart comparing monthly income and expense. */
export function drawBarChart(canvas, months = []) {
  const { ctx, width, height } = setupCanvas(canvas);
  const maxVal = Math.max(0, ...months.flatMap((m) => [m.income, m.expense]));
  if (!months.length || maxVal === 0) return drawEmptyMessage(ctx, width, height);

  // Ay adları dikey yazılacaksa altta daha fazla yer bırakılır
  const bottom = (width - 68) / months.length < 52 ? 54 : 32;
  const pad = { top: 20, right: 16, bottom, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Horizontal gridlines & Y-axis labels
  ctx.strokeStyle = '#e5e7eb';
  ctx.fillStyle = '#6b7280';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH * i) / 4;
    const val = maxVal * (1 - i / 4);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(shortNumber(val), pad.left - 8, y);
  }

  // Income (green) and Expense (red) bars per month
  const groupW = plotW / months.length;
  const barW = Math.max(8, Math.min(26, groupW * 0.32));

  months.forEach((m, idx) => {
    const center = pad.left + groupW * (idx + 0.5);
    const incH = (m.income / maxVal) * plotH;
    const expH = (m.expense / maxVal) * plotH;

    ctx.fillStyle = '#1f9d62';
    ctx.fillRect(center - barW - 2, pad.top + plotH - incH, barW, incH);

    ctx.fillStyle = '#e5604d';
    ctx.fillRect(center + 2, pad.top + plotH - expH, barW, expH);

    drawMonthLabel(ctx, shortMonth(m.month), center, pad.top + plotH + 8, groupW);
  });
}

/** Draws a line chart for monthly net savings (income - expense). */
export function drawLineChart(canvas, months = []) {
  const { ctx, width, height } = setupCanvas(canvas);
  if (!months.length || months.every((m) => m.net === 0)) return drawEmptyMessage(ctx, width, height);

  // Ay adları dikey yazılacaksa altta daha fazla yer bırakılır
  const bottom = (width - 68) / months.length < 52 ? 54 : 32;
  const pad = { top: 20, right: 20, bottom, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const values = months.map((m) => m.net);
  const minVal = Math.min(0, ...values);
  const maxVal = Math.max(0, ...values);
  const range = maxVal - minVal || 1;
  const toY = (v) => pad.top + ((maxVal - v) / range) * plotH;

  // Gridlines + Y-axis labels
  ctx.strokeStyle = '#e5e7eb';
  ctx.fillStyle = '#6b7280';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const val = maxVal - (range * i) / 4;
    const y = toY(val);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(shortNumber(val), pad.left - 8, y);
  }

  // Compute (x, y) points
  const stepX = months.length > 1 ? plotW / (months.length - 1) : 0;
  const points = months.map((m, i) => ({
    x: months.length > 1 ? pad.left + i * stepX : pad.left + plotW / 2,
    y: toY(m.net),
    label: shortMonth(m.month),
  }));

  // Çizginin altını açık tonla doldur
  traceCurve(ctx, points);
  ctx.lineTo(points[points.length - 1].x, pad.top + plotH);
  ctx.lineTo(points[0].x, pad.top + plotH);
  ctx.closePath();
  ctx.fillStyle = 'rgba(197, 240, 74, 0.28)';
  ctx.fill();

  // Noktaları birleştiren yumuşak eğri
  traceCurve(ctx, points);
  ctx.strokeStyle = '#12372a';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.lineWidth = 1;

  // Draw data points and X-axis month labels
  points.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#12372a';
    ctx.fill();

    drawMonthLabel(ctx, p.label, p.x, pad.top + plotH + 8, stepX || plotW);
  });
}

/** Noktalardan geçen yumuşak eğriyi çizer (değerlerin dışına taşmaz). */
function traceCurve(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const next = points[i];
    const midX = (prev.x + next.x) / 2;
    ctx.bezierCurveTo(midX, prev.y, midX, next.y, next.x, next.y);
  }
}

/** Koyu karttaki eksensiz bakiye çizgisi. points: [{ month, value }] */
export function drawSparkline(canvas, points = []) {
  const { ctx, width, height } = setupCanvas(canvas);
  if (points.length < 2) return;

  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const coords = values.map((v, i) => ({
    x: 4 + (i * (width - 8)) / (values.length - 1),
    y: height - 8 - ((v - min) / range) * (height - 16),
  }));

  traceCurve(ctx, coords);
  ctx.strokeStyle = '#c5f04a';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

/** Triggers a browser download of the monthly report as a CSV file (vanilla JS). */
export function exportMonthlyCsv(months) {
  const header = 'Month,Income,Expense,Net\n';
  const rows = months.map((m) => `${m.month},${m.income},${m.expense},${m.net}`).join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'fintrack-monthly-report.csv';
  link.click();
  URL.revokeObjectURL(url);
}
