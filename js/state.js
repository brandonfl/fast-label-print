import { DEFAULT_PRESET_ID, getPreset } from './sheets.js';
import { getTemplate } from './templates/index.js';
import { uid } from './format.js';

const STATE_KEY = 'fast-label-print:project';
const PREFS_KEY = 'fast-label-print:prefs';
export const MAX_QTY = 999;

function defaultSheet() {
  const preset = getPreset(DEFAULT_PRESET_ID);
  return {
    mode: 'preset',
    presetId: preset.id,
    custom: {
      cols: preset.cols, rows: preset.rows, w: preset.w, h: preset.h,
      top: preset.top, left: preset.left, hPitch: preset.hPitch, vPitch: preset.vPitch,
    },
    full: { w: 63.5, h: 38.1, margin: 7, gap: 2 },
    cutMarks: 'outline',
    start: 0,
  };
}

export function defaultState() {
  return {
    sheet: defaultSheet(),
    templateId: 'destinataire',
    drafts: {},
    items: [],
  };
}

function defaultPrefs() {
  return { offsetX: 0, offsetY: 0, skipPrintHelp: false };
}

function isObject(value) {
  return value != null && typeof value === 'object' && !Array.isArray(value);
}

export function sanitizeQty(value) {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.min(MAX_QTY, Math.max(1, n)) : 1;
}

function sanitizeItems(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter((item) => isObject(item) && typeof item.templateId === 'string' && isObject(item.data))
    .map((item) => ({
      id: typeof item.id === 'string' ? item.id : uid(),
      templateId: getTemplate(item.templateId).id,
      data: item.data,
      qty: sanitizeQty(item.qty),
    }));
}

function sanitizeSheet(sheet) {
  const base = defaultSheet();
  if (!isObject(sheet)) return base;
  return {
    mode: ['preset', 'custom', 'full'].includes(sheet.mode) ? sheet.mode : base.mode,
    presetId: getPreset(sheet.presetId).id,
    custom: { ...base.custom, ...(isObject(sheet.custom) ? sheet.custom : {}) },
    full: { ...base.full, ...(isObject(sheet.full) ? sheet.full : {}) },
    cutMarks: ['outline', 'crop', 'none'].includes(sheet.cutMarks) ? sheet.cutMarks : base.cutMarks,
    start: Number.isFinite(Number(sheet.start)) ? Number(sheet.start) : 0,
  };
}

export function sanitizeProject(raw) {
  const state = defaultState();
  if (!isObject(raw)) return state;
  state.sheet = sanitizeSheet(raw.sheet);
  state.items = sanitizeItems(raw.items);
  if (typeof raw.templateId === 'string') state.templateId = getTemplate(raw.templateId).id;
  if (isObject(raw.drafts)) state.drafts = raw.drafts;
  return state;
}

function readJSON(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage indisponible (navigation privée, quota) : l'app reste utilisable sans persistance.
  }
}

export function loadState() {
  return sanitizeProject(readJSON(STATE_KEY));
}

export function saveState(state) {
  writeJSON(STATE_KEY, state);
}

export function loadPrefs() {
  const raw = readJSON(PREFS_KEY);
  return { ...defaultPrefs(), ...(isObject(raw) ? raw : {}) };
}

export function savePrefs(prefs) {
  writeJSON(PREFS_KEY, prefs);
}

export function exportProject(state) {
  return JSON.stringify({ app: 'fast-label-print', version: 1, sheet: state.sheet, items: state.items }, null, 2);
}

export function parseProject(text) {
  const raw = JSON.parse(text);
  if (!isObject(raw) || raw.app !== 'fast-label-print') {
    throw new Error('Ce fichier n’est pas un projet Fast Label Print.');
  }
  return { sheet: sanitizeSheet(raw.sheet), items: sanitizeItems(raw.items) };
}
