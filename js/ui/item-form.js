import { debounce, h } from '../dom.js';
import { buildLabel } from '../label.js';
import { freeCellsOnLastPage, countLabels } from '../layout.js';
import { MAX_QTY, sanitizeQty } from '../state.js';
import { defaultData, withDefaults } from '../templates/index.js';
import { nextId, scaledLabel } from './controls.js';

const PREVIEW_MAX_HEIGHT = 190;

function control(field, value, id, onChange) {
  switch (field.type) {
    case 'textarea': {
      const el = h('textarea', { id, rows: field.rows ?? 3, placeholder: field.placeholder });
      el.value = value ?? '';
      el.addEventListener('input', () => onChange(el.value));
      return el;
    }
    case 'select': {
      const el = h(
        'select',
        { id },
        field.options.map((o) => h('option', { value: o.value, selected: String(o.value) === String(value ?? '') }, o.label)),
      );
      el.addEventListener('change', () => onChange(el.value));
      return el;
    }
    case 'checkbox': {
      const el = h('input', { type: 'checkbox', id, checked: Boolean(value) });
      el.addEventListener('change', () => onChange(el.checked));
      return el;
    }
    case 'number': {
      const el = h('input', { type: 'number', id, value: value ?? '', min: field.min, max: field.max, step: field.step ?? 1 });
      el.addEventListener('input', () => onChange(el.value === '' ? '' : el.valueAsNumber));
      return el;
    }
    case 'date':
    case 'color': {
      const el = h('input', { type: field.type, id, value: value ?? '' });
      el.addEventListener('input', () => onChange(el.value));
      return el;
    }
    default: {
      const el = h('input', { type: 'text', id, value: value ?? '', placeholder: field.placeholder, autocomplete: 'off' });
      el.addEventListener('input', () => onChange(el.value));
      return el;
    }
  }
}

function fieldRow(field, value, onChange) {
  const id = nextId(`f-${field.key}`);
  const input = control(field, value, id, onChange);
  if (field.type === 'checkbox') {
    return h('label', { class: 'field-check', for: id }, input, field.label);
  }
  return h(
    'label',
    { class: 'field', for: id },
    h('span', null, field.label),
    input,
    field.help && h('span', { class: 'field-help' }, field.help),
  );
}

export function mountForm(root, app) {
  const preview = h('div', { class: 'draft-preview' });
  const qtyInput = h('input', { type: 'number', class: 'qty-input', min: 1, max: MAX_QTY, step: 1, value: 1, 'aria-label': 'Quantité' });
  let rows = [];

  function data() {
    return app.formData();
  }

  function refreshPreview() {
    const grid = app.grid();
    const size = { w: grid.w, h: grid.h };
    const width = Math.max(120, preview.clientWidth - 24 || 320);
    preview.replaceChildren(scaledLabel(buildLabel(app.template().id, data(), size), size, width, PREVIEW_MAX_HEIGHT));
  }

  const refreshPreviewSoon = debounce(refreshPreview, 120);

  function refreshVisibility() {
    const current = withDefaults(app.template(), data());
    for (const { field, row } of rows) {
      row.hidden = field.showIf ? !field.showIf(current) : false;
    }
  }

  function onFieldChange(field, value) {
    data()[field.key] = value;
    refreshVisibility();
    refreshPreviewSoon();
    app.update(app.editingId ? ['list'] : []);
  }

  function addToList(qty) {
    app.addItem(sanitizeQty(qty));
  }

  function fillPage() {
    const { sheet, items } = app.state;
    addToList(freeCellsOnLastPage(app.grid(), sheet.start, countLabels(items)));
  }

  function resetForm() {
    const template = app.template();
    const fresh = defaultData(template);
    if (app.editingId) Object.assign(app.editingItem().data, fresh);
    else app.state.drafts[template.id] = fresh;
    app.update(['form', 'list']);
  }

  function fillSample() {
    const template = app.template();
    const sample = { ...defaultData(template), ...structuredClone(template.sample) };
    if (app.editingId) Object.assign(app.editingItem().data, sample);
    else app.state.drafts[template.id] = sample;
    app.update(['form', 'list']);
  }

  function actions() {
    if (app.editingId) {
      const item = app.editingItem();
      const itemQty = h('input', { type: 'number', class: 'qty-input', min: 1, max: MAX_QTY, step: 1, value: item.qty, 'aria-label': 'Quantité' });
      itemQty.addEventListener('input', () => {
        if (Number.isNaN(itemQty.valueAsNumber)) return;
        item.qty = sanitizeQty(itemQty.valueAsNumber);
        app.update(['list']);
      });
      return [
        h('div', { class: 'editing-banner' }, 'Modification d’une étiquette de la liste : les changements sont appliqués directement.'),
        h(
          'div',
          { class: 'add-bar' },
          h('label', { class: 'field' }, h('span', null, 'Quantité'), itemQty),
          h('button', { type: 'button', class: 'btn btn-primary grow', onclick: () => app.stopEditing() }, 'Terminer'),
        ),
      ];
    }
    return [
      h(
        'div',
        { class: 'add-bar' },
        h('label', { class: 'field' }, h('span', null, 'Quantité'), qtyInput),
        h('button', { type: 'button', class: 'btn btn-primary', onclick: () => addToList(qtyInput.valueAsNumber || 1) }, 'Ajouter à la liste'),
        h('button', { type: 'button', class: 'btn', onclick: fillPage, title: 'Ajoute autant d’exemplaires que de cases libres sur la dernière page' }, 'Remplir la page'),
      ),
    ];
  }

  function render() {
    const template = app.template();
    const current = data();
    rows = template.fields.map((field) => ({ field, row: fieldRow(field, current[field.key], (value) => onFieldChange(field, value)) }));
    root.replaceChildren(
      preview,
      h('div', { class: 'form-fields' }, rows.map((r) => r.row)),
      h(
        'div',
        { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn btn-sm', onclick: fillSample }, 'Exemple'),
        h('button', { type: 'button', class: 'btn btn-sm', onclick: resetForm }, 'Vider le formulaire'),
      ),
      ...actions(),
    );
    refreshVisibility();
    requestAnimationFrame(refreshPreview);
  }

  return { render, refreshPreview };
}
