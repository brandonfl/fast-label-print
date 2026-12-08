import { formatMm } from './format.js';

export const PAGE = { w: 210, h: 297 };

// Formats A4 standards (dimensions en mm, d'après les gabarits fabricants). "ref" = référence la plus courante.
export const PRESETS = [
  { id: 'L7651', ref: 'L7651', cols: 5, rows: 13, w: 38.1, h: 21.2, top: 10.7, left: 4.75, hPitch: 40.6, vPitch: 21.2 },
  { id: 'L7159', ref: 'L7159', cols: 3, rows: 8, w: 63.5, h: 33.9, top: 12.9, left: 7.21, hPitch: 66.04, vPitch: 33.9 },
  { id: '3474', ref: '3474, sans marge', cols: 3, rows: 8, w: 70, h: 37, top: 0.5, left: 0, hPitch: 70, vPitch: 37 },
  { id: 'L7160', ref: 'L7160', cols: 3, rows: 7, w: 63.5, h: 38.1, top: 15.15, left: 7.21, hPitch: 66.04, vPitch: 38.1 },
  { id: '3652', ref: '3652, sans marge', cols: 3, rows: 7, w: 70, h: 42.3, top: 0.45, left: 0, hPitch: 70, vPitch: 42.3 },
  { id: 'L7161', ref: 'L7161', cols: 3, rows: 6, w: 63.5, h: 46.6, top: 8.7, left: 7.21, hPitch: 66.04, vPitch: 46.6 },
  { id: 'L7162', ref: 'L7162', cols: 2, rows: 8, w: 99.1, h: 33.9, top: 12.9, left: 4.65, hPitch: 101.6, vPitch: 33.9 },
  { id: 'L7163', ref: 'L7163', cols: 2, rows: 7, w: 99.1, h: 38.1, top: 15.15, left: 4.65, hPitch: 101.6, vPitch: 38.1 },
  { id: 'L7173', ref: 'L7173', cols: 2, rows: 5, w: 99.1, h: 57, top: 6, left: 4.65, hPitch: 101.6, vPitch: 57 },
  { id: 'L7165', ref: 'L7165', cols: 2, rows: 4, w: 99.1, h: 67.7, top: 13.1, left: 4.65, hPitch: 101.6, vPitch: 67.7 },
  { id: 'A7', ref: 'A7, sans marge', cols: 2, rows: 4, w: 105, h: 74, top: 0.5, left: 0, hPitch: 105, vPitch: 74 },
  { id: 'L7166', ref: 'L7166', cols: 2, rows: 3, w: 99.1, h: 93.1, top: 8.85, left: 4.65, hPitch: 101.6, vPitch: 93.1 },
  { id: 'A6', ref: 'A6, sans marge', cols: 2, rows: 2, w: 105, h: 148.5, top: 0, left: 0, hPitch: 105, vPitch: 148.5 },
  { id: 'L7168', ref: 'L7168', cols: 1, rows: 2, w: 199.6, h: 143.5, top: 5, left: 5.2, hPitch: 199.6, vPitch: 143.5 },
  { id: 'L7167', ref: 'L7167', cols: 1, rows: 1, w: 199.6, h: 289.1, top: 3.95, left: 5.2, hPitch: 199.6, vPitch: 289.1 },
];

export const DEFAULT_PRESET_ID = 'L7160';

export function getPreset(id) {
  return PRESETS.find((p) => p.id === id) ?? PRESETS.find((p) => p.id === DEFAULT_PRESET_ID);
}

export function presetLabel(preset) {
  return `${preset.cols * preset.rows} étiquettes · ${formatMm(preset.w)} × ${formatMm(preset.h)} mm (${preset.ref})`;
}

export function sizeLabel(size) {
  return `${formatMm(size.w)} × ${formatMm(size.h)} mm`;
}
