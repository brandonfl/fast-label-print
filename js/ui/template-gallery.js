import { h } from '../dom.js';
import { getPreset, sizeLabel } from '../sheets.js';
import { buildLabel } from '../label.js';
import { CATEGORIES, TEMPLATES } from '../templates/index.js';
import { scaledLabel } from './controls.js';

const THUMB_WIDTH = 150;
const THUMB_HEIGHT = 70;

function sameSize(a, b) {
  return Math.abs(a.w - b.w) < 0.05 && Math.abs(a.h - b.h) < 0.05;
}

export function mountGallery(root, hint, app) {
  const cards = new Map();
  const recommendation = h('div', { class: 'tpl-hint' });

  function thumbnail(template) {
    const preset = getPreset(template.recommended);
    const size = { w: preset.w, h: preset.h };
    return h('div', { class: 'thumb' }, scaledLabel(buildLabel(template.id, template.sample, size), size, THUMB_WIDTH, THUMB_HEIGHT));
  }

  function card(template) {
    const button = h(
      'button',
      {
        type: 'button',
        class: 'tpl-card',
        title: template.description,
        'aria-pressed': 'false',
        onclick: () => app.selectTemplate(template.id),
      },
      h('div', { class: 'thumb' }),
      h('span', { class: 'tpl-name' }, template.name),
    );
    cards.set(template.id, button);
    return button;
  }

  function useRecommended(preset) {
    const { sheet } = app.state;
    if (sheet.mode === 'full') {
      Object.assign(sheet.full, { w: preset.w, h: preset.h });
    } else {
      sheet.mode = 'preset';
      sheet.presetId = preset.id;
    }
    app.update(['sheet', 'gallery-hint', 'form-preview']);
  }

  function refreshHint() {
    const template = app.template();
    hint.textContent = template.name;
    for (const [id, button] of cards) button.setAttribute('aria-pressed', String(id === template.id));
    const preset = getPreset(template.recommended);
    const grid = app.grid();
    if (sameSize(grid, preset)) {
      recommendation.replaceChildren(h('span', null, `✓ Format conseillé utilisé (${sizeLabel(preset)})`));
      return;
    }
    const target = app.state.sheet.mode === 'full' ? sizeLabel(preset) : `${sizeLabel(preset)} (${preset.ref})`;
    recommendation.replaceChildren(
      h('span', null, `Format conseillé : ${target}`),
      h('button', { type: 'button', class: 'btn btn-sm', onclick: () => useRecommended(preset) }, 'Utiliser'),
    );
  }

  function render() {
    cards.clear();
    root.replaceChildren(
      ...CATEGORIES.map((category) =>
        h(
          'div',
          { class: 'gallery-group' },
          h('h3', { class: 'gallery-title' }, category),
          h('div', { class: 'gallery-grid' }, TEMPLATES.filter((t) => t.category === category).map(card)),
        ),
      ),
      recommendation,
    );
    refreshHint();
    requestAnimationFrame(() => {
      for (const template of TEMPLATES) {
        cards.get(template.id)?.querySelector('.thumb')?.replaceWith(thumbnail(template));
      }
    });
  }

  return { render, refreshHint };
}
