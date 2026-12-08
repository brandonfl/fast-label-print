import { PAGE, getPreset } from './sheets.js';

const EPSILON = 1e-6;

function positive(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function nonNegative(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function resolveFullSheet(full) {
  const w = positive(full.w, 63.5);
  const h = positive(full.h, 38.1);
  const margin = nonNegative(full.margin, 7);
  const gap = nonNegative(full.gap, 2);
  const cols = Math.max(0, Math.floor((PAGE.w - 2 * margin + gap + EPSILON) / (w + gap)));
  const rows = Math.max(0, Math.floor((PAGE.h - 2 * margin + gap + EPSILON) / (h + gap)));
  const gridW = cols * w + Math.max(0, cols - 1) * gap;
  const gridH = rows * h + Math.max(0, rows - 1) * gap;
  return {
    cols, rows, w, h, gap, margin,
    left: (PAGE.w - gridW) / 2,
    top: (PAGE.h - gridH) / 2,
    hPitch: w + gap,
    vPitch: h + gap,
  };
}

function resolveCustomSheet(custom) {
  const w = positive(custom.w, 63.5);
  const h = positive(custom.h, 38.1);
  return {
    cols: Math.max(1, Math.floor(positive(custom.cols, 1))),
    rows: Math.max(1, Math.floor(positive(custom.rows, 1))),
    w, h,
    top: nonNegative(custom.top),
    left: nonNegative(custom.left),
    hPitch: positive(custom.hPitch, w),
    vPitch: positive(custom.vPitch, h),
  };
}

export function resolveSheet(sheet) {
  if (sheet.mode === 'full') return { ...resolveFullSheet(sheet.full), mode: 'full' };
  if (sheet.mode === 'custom') return { ...resolveCustomSheet(sheet.custom), mode: 'custom' };
  return { ...getPreset(sheet.presetId), mode: 'preset' };
}

export function perPage(grid) {
  return grid.cols * grid.rows;
}

export function cellRect(grid, index) {
  const col = index % grid.cols;
  const row = Math.floor(index / grid.cols);
  return { x: grid.left + col * grid.hPitch, y: grid.top + row * grid.vPitch, w: grid.w, h: grid.h };
}

export function gridWarnings(grid) {
  const warnings = [];
  if (perPage(grid) === 0) {
    warnings.push('L’étiquette est trop grande pour tenir sur une page A4 avec ces marges.');
    return warnings;
  }
  const right = grid.left + (grid.cols - 1) * grid.hPitch + grid.w;
  const bottom = grid.top + (grid.rows - 1) * grid.vPitch + grid.h;
  if (right > PAGE.w + 0.05 || bottom > PAGE.h + 0.05) {
    warnings.push('La grille dépasse de la page A4 : vérifiez les dimensions.');
  }
  if (grid.hPitch < grid.w - 0.05 || grid.vPitch < grid.h - 0.05) {
    warnings.push('Le pas est inférieur à la taille de l’étiquette : les étiquettes se chevauchent.');
  }
  return warnings;
}

export function clampStart(grid, start) {
  const max = Math.max(0, perPage(grid) - 1);
  return Math.min(max, Math.max(0, Math.floor(Number(start) || 0)));
}

export function countLabels(items) {
  return items.reduce((sum, item) => sum + item.qty, 0);
}

export function pageCount(grid, start, count) {
  const per = perPage(grid);
  if (per === 0) return 0;
  return Math.max(1, Math.ceil((start + count) / per));
}

export function freeCellsOnLastPage(grid, start, count) {
  const per = perPage(grid);
  if (per === 0) return 0;
  const used = (start + count) % per;
  return used === 0 && count > 0 ? per : per - used;
}
