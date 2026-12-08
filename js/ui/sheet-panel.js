import { h } from '../dom.js';
import { PRESETS, getPreset, presetLabel, sizeLabel } from '../sheets.js';
import { clampStart, gridWarnings, perPage } from '../layout.js';
import { formatMm } from '../format.js';
import { numberField, segmented, selectField } from './controls.js';

const MODES = [
  { value: 'preset', label: 'Prédécoupée' },
  { value: 'custom', label: 'Personnalisée' },
  { value: 'full', label: 'Planche pleine' },
];

const CUT_MARKS = [
  { value: 'outline', label: 'Contours en pointillés' },
  { value: 'crop', label: 'Repères dans la marge (marge ≥ 8 mm)' },
  { value: 'none', label: 'Aucun' },
];

const CUSTOM_FIELDS = [
  ['cols', 'Colonnes', { min: 1, step: 1 }],
  ['rows', 'Lignes', { min: 1, step: 1 }],
  ['w', 'Largeur', { min: 1, suffix: 'mm' }],
  ['h', 'Hauteur', { min: 1, suffix: 'mm' }],
  ['top', 'Marge haute', { min: 0, suffix: 'mm' }],
  ['left', 'Marge gauche', { min: 0, suffix: 'mm' }],
  ['hPitch', 'Pas horizontal', { min: 1, suffix: 'mm' }],
  ['vPitch', 'Pas vertical', { min: 1, suffix: 'mm' }],
];

function uniqueSizes() {
  const seen = new Map();
  for (const p of PRESETS) {
    const key = `${p.w}x${p.h}`;
    if (!seen.has(key)) seen.set(key, { value: key, label: sizeLabel(p) });
  }
  return [...seen.values()];
}

export function mountSheetPanel(root, hint, app) {
  const info = h('div', { class: 'info-line' });
  const warnings = h('div');
  let startInput;

  function sheet() {
    return app.state.sheet;
  }

  function changed({ rerender = false } = {}) {
    if (rerender) render();
    else refreshInfo();
    app.update(['gallery-hint', 'form-preview']);
  }

  function refreshInfo() {
    const grid = app.grid();
    const per = perPage(grid);
    info.textContent = per > 0
      ? `${grid.cols} × ${grid.rows} = ${per} étiquettes de ${sizeLabel(grid)} par page`
      : 'Aucune étiquette ne tient sur la page.';
    warnings.replaceChildren(...gridWarnings(grid).map((w) => h('div', { class: 'notice' }, w)));
    hint.textContent = per > 0 ? `${per} × ${sizeLabel(grid)}` : '';
    if (startInput) {
      startInput.max = String(Math.max(1, per));
      const start = clampStart(grid, sheet().start);
      if (start !== sheet().start) sheet().start = start;
      if (document.activeElement !== startInput) startInput.value = String(start + 1);
    }
  }

  function presetControls() {
    const preset = getPreset(sheet().presetId);
    return [
      selectField('Format de planche', PRESETS.map((p) => ({ value: p.id, label: presetLabel(p) })), preset.id, (id) => {
        sheet().presetId = id;
        changed({ rerender: true });
      }),
      h('div', { class: 'muted' }, `Marges : haut ${formatMm(preset.top)} mm, gauche ${formatMm(preset.left)} mm · pas ${formatMm(preset.hPitch)} × ${formatMm(preset.vPitch)} mm. Les références correspondent aux formats Avery/Herma équivalents.`),
    ];
  }

  function customControls() {
    const custom = sheet().custom;
    const copyFrom = selectField('Partir d’un format existant', [{ value: '', label: '— Choisir —' }, ...PRESETS.map((p) => ({ value: p.id, label: presetLabel(p) }))], '', (id) => {
      if (!id) return;
      const p = getPreset(id);
      Object.assign(custom, { cols: p.cols, rows: p.rows, w: p.w, h: p.h, top: p.top, left: p.left, hPitch: p.hPitch, vPitch: p.vPitch });
      changed({ rerender: true });
    });
    return [
      copyFrom,
      h(
        'div',
        { class: 'grid-2' },
        CUSTOM_FIELDS.map(([key, label, opts]) =>
          numberField(label, custom[key], (value) => {
            custom[key] = value;
            changed();
          }, opts),
        ),
      ),
      h('div', { class: 'muted' }, 'Le pas est la distance entre le bord gauche (ou haut) d’une étiquette et celui de la suivante : taille + espace entre étiquettes.'),
    ];
  }

  function fullControls() {
    const full = sheet().full;
    return [
      selectField('Taille rapide', [{ value: '', label: '— Choisir une taille standard —' }, ...uniqueSizes()], '', (key) => {
        if (!key) return;
        const [w, hgt] = key.split('x').map(Number);
        Object.assign(full, { w, h: hgt });
        changed({ rerender: true });
      }),
      h(
        'div',
        { class: 'grid-2' },
        numberField('Largeur', full.w, (v) => { full.w = v; changed(); }, { min: 5, suffix: 'mm' }),
        numberField('Hauteur', full.h, (v) => { full.h = v; changed(); }, { min: 5, suffix: 'mm' }),
        numberField('Marge', full.margin, (v) => { full.margin = v; changed(); }, { min: 0, suffix: 'mm' }),
        numberField('Espacement', full.gap, (v) => { full.gap = v; changed(); }, { min: 0, suffix: 'mm' }),
      ),
      selectField('Repères de coupe', CUT_MARKS, sheet().cutMarks, (value) => {
        sheet().cutMarks = value;
        changed();
      }),
      h('div', { class: 'muted' }, 'Les imprimantes laser n’impriment pas à moins de 4 à 5 mm du bord : gardez une marge suffisante.'),
    ];
  }

  function startControls() {
    const id = 'start-position';
    startInput = h('input', { type: 'number', id, min: 1, step: 1, value: sheet().start + 1 });
    startInput.addEventListener('input', () => {
      if (Number.isNaN(startInput.valueAsNumber)) return;
      sheet().start = clampStart(app.grid(), startInput.valueAsNumber - 1);
      changed();
    });
    return h(
      'label',
      { class: 'field', for: id },
      h('span', null, 'Commencer à l’étiquette n°'),
      startInput,
      h('span', { class: 'field-help' }, 'Pour une planche déjà entamée. Vous pouvez aussi cliquer sur une case de la première page de l’aperçu.'),
    );
  }

  function calibrationControls() {
    const { prefs } = app;
    const onOffset = (key) => (value) => {
      prefs[key] = value;
      app.savePrefs();
      app.update([]);
    };
    return h(
      'details',
      { class: 'sub-details', open: prefs.offsetX !== 0 || prefs.offsetY !== 0 },
      h('summary', null, 'Calibration de l’imprimante'),
      h(
        'div',
        { class: 'panel-body' },
        h('div', { class: 'muted' }, 'Si l’impression est décalée, imprimez la page de test sur papier normal, superposez-la à une planche et mesurez l’écart. Valeur positive = vers la droite / vers le bas. Ce réglage est mémorisé pour ce navigateur.'),
        h(
          'div',
          { class: 'grid-2' },
          numberField('Décalage X', prefs.offsetX, onOffset('offsetX'), { min: -20, max: 20, suffix: 'mm' }),
          numberField('Décalage Y', prefs.offsetY, onOffset('offsetY'), { min: -20, max: 20, suffix: 'mm' }),
        ),
        h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn btn-sm', onclick: () => app.printTest() }, 'Imprimer la page de test')),
      ),
    );
  }

  function render() {
    const mode = sheet().mode;
    const controls = mode === 'full' ? fullControls() : mode === 'custom' ? customControls() : presetControls();
    root.replaceChildren(
      segmented('sheet-mode', MODES, mode, (value) => {
        sheet().mode = value;
        changed({ rerender: true });
      }),
      ...controls,
      info,
      warnings,
      startControls(),
      calibrationControls(),
    );
    refreshInfo();
  }

  return { render, refreshInfo };
}
