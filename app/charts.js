// Hearth & Ledger — charts.js
// Hand-rolled SVG charts: a donut of spending by category and a planned-vs-actual
// bar list. No chart library, no images — just geometry computed from the numbers.

import { money } from './data.js';

// A donut chart: segments are { label, value, color }. The centre shows the total.
export function donutChart(segments, total, size = 220) {
  const radius = 88;
  const thickness = 34;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;

  const parts = segments.filter((s) => s.value > 0);
  if (parts.length === 0) {
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img"
      aria-label="No spending recorded yet"><circle cx="${cx}" cy="${cy}" r="${radius}"
      fill="none" stroke="#e8e0cf" stroke-width="${thickness}"/></svg>`;
  }

  let offset = 0;
  const rings = parts.map((seg) => {
    const frac = seg.value / total;
    const dash = Math.max(frac * circumference - 2, 1);
    const ring = `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${seg.color}"
      stroke-width="${thickness}" stroke-dasharray="${dash.toFixed(1)} ${circumference.toFixed(1)}"
      stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})">
      <title>${seg.label}: ${money(seg.value)}</title></circle>`;
    offset += frac * circumference;
    return ring;
  });

  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img"
    aria-label="Donut chart of spending by category, total ${money(total)}">
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#f0e9d8" stroke-width="${thickness}"/>
    ${rings.join('')}
    <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="15" fill="#6b6156">Spent in month</text>
    <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="24" font-weight="700" fill="#16301f">${money(total)}</text>
  </svg>`;
}

// Planned vs actual bars, one row per category: a pale track for the plan and a
// solid fill for what was actually spent. Over-budget rows turn terracotta.
export function plannedVsActualBars(rows) {
  const max = Math.max(1, ...rows.map((r) => Math.max(r.planned, r.actual)));
  return `<div class="bar-chart" role="img" aria-label="Planned versus actual spending by category">
    ${rows
      .map((row) => {
        const actualPct = Math.min(100, (row.actual / max) * 100);
        const planPct = Math.min(100, (row.planned / max) * 100);
        const over = row.actual > row.planned;
        return `<div class="bar-row">
          <span class="bar-name" title="${row.name}">${row.name}</span>
          <span class="bar-track" title="Planned ${money(row.planned)} · spent ${money(row.actual)}">
            <span class="bar-fill plan" style="width:${planPct.toFixed(1)}%"></span>
            <span class="bar-fill ${over ? 'over' : ''}" style="width:${actualPct.toFixed(1)}%; opacity:.85"></span>
          </span>
          <span class="bar-amt">${money(row.actual)} <span class="muted">/ ${money(row.planned)}</span></span>
        </div>`;
      })
      .join('')}
  </div>`;
}

// The 50/30/20 split as three stacked segments plus the unassigned remainder.
// `amounts` is { needs, wants, savings, unassigned } and income is the total.
export function splitBar(amounts, income) {
  const pctOf = (value) => (income > 0 ? (value / income) * 100 : 0);
  const segments = [
    { key: 'needs', label: 'Needs', value: amounts.needs, cls: 'split-needs', color: '#234434' },
    { key: 'wants', label: 'Wants', value: amounts.wants, cls: 'split-wants', color: '#c97b1e' },
    { key: 'savings', label: 'Savings', value: amounts.savings, cls: 'split-savings', color: '#5f7a5a' },
    { key: 'unassigned', label: 'Unassigned', value: amounts.unassigned, cls: 'split-unassigned', color: '#e8e0cf' },
  ];
  const bar = segments
    .filter((s) => s.value > 0)
    .map(
      (s) =>
        `<div class="${s.cls}" style="width:${pctOf(s.value).toFixed(1)}%" title="${s.label}: ${money(s.value)} (${pctOf(s.value).toFixed(0)}%)"></div>`,
    )
    .join('');
  const legend = segments
    .map(
      (s) =>
        `<span><span class="swatch" style="background:${s.color}"></span>${s.label} <strong>${money(s.value)}</strong> · ${pctOf(s.value).toFixed(0)}%</span>`,
    )
    .join('');
  return `<div class="split-bar" role="img" aria-label="Income split: needs ${pctOf(amounts.needs).toFixed(0)} percent, wants ${pctOf(amounts.wants).toFixed(0)} percent, savings ${pctOf(amounts.savings).toFixed(0)} percent">${bar}</div>
  <div class="split-legend">${legend}</div>`;
}
