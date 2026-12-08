import { h } from '../dom.js';
import { uid } from '../format.js';
import { countLabels } from '../layout.js';
import { MAX_QTY, sanitizeQty } from '../state.js';
import { getTemplate, summarize } from '../templates/index.js';

function iconButton(label, glyph, onClick, disabled = false) {
  return h('button', { type: 'button', class: 'icon-btn', title: label, 'aria-label': label, disabled, onclick: onClick }, glyph);
}

export function mountList(root, hint, app, { openCsv }) {
  function move(index, delta) {
    const { items } = app.state;
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    app.update(['list']);
  }

  function remove(item) {
    const { items } = app.state;
    items.splice(items.indexOf(item), 1);
    if (app.editingId === item.id) app.stopEditing();
    else app.update(['list']);
  }

  function duplicate(index) {
    const { items } = app.state;
    items.splice(index + 1, 0, { ...structuredClone(items[index]), id: uid() });
    app.update(['list']);
  }

  function clearAll() {
    if (app.state.items.length === 0) return;
    if (!window.confirm('Supprimer toutes les étiquettes de la liste ?')) return;
    app.state.items.length = 0;
    if (app.editingId) app.stopEditing();
    else app.update(['list']);
  }

  function row(item, index, items) {
    const template = getTemplate(item.templateId);
    const qty = h('input', { type: 'number', class: 'item-qty', min: 1, max: MAX_QTY, step: 1, value: item.qty, 'aria-label': 'Quantité', title: 'Quantité' });
    qty.addEventListener('input', () => {
      if (Number.isNaN(qty.valueAsNumber)) return;
      item.qty = sanitizeQty(qty.valueAsNumber);
      app.update(['list-hint']);
    });
    return h(
      'li',
      { class: ['item', app.editingId === item.id && 'is-editing'] },
      h(
        'div',
        { class: 'item-main' },
        h('div', { class: 'item-template' }, template.name),
        h('div', { class: 'item-summary', title: summarize(template, item.data) }, summarize(template, item.data)),
      ),
      qty,
      h(
        'div',
        { class: 'item-actions' },
        iconButton('Monter', '↑', () => move(index, -1), index === 0),
        iconButton('Descendre', '↓', () => move(index, 1), index === items.length - 1),
        iconButton('Modifier', '✎', () => app.startEditing(item.id)),
        iconButton('Dupliquer', '⧉', () => duplicate(index)),
        iconButton('Supprimer', '✕', () => remove(item)),
      ),
    );
  }

  function refreshHint() {
    const count = countLabels(app.state.items);
    hint.textContent = count === 0 ? 'vide' : `${count} étiquette${count > 1 ? 's' : ''}`;
  }

  function render() {
    const { items } = app.state;
    root.replaceChildren(
      items.length === 0
        ? h('div', { class: 'empty-state' }, 'Aucune étiquette pour l’instant. Remplissez le formulaire puis « Ajouter à la liste », ou importez un CSV.')
        : h('ul', { class: 'item-list' }, items.map((item, index) => row(item, index, items))),
      h(
        'div',
        { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn btn-sm', onclick: openCsv }, 'Importer un CSV…'),
        h('button', { type: 'button', class: 'btn btn-sm btn-danger', onclick: clearAll, disabled: items.length === 0 }, 'Tout effacer'),
      ),
    );
    refreshHint();
  }

  return { render, refreshHint };
}
