import { h } from '../dom.js';
import { addDays, formatDate, isISODate, todayISO } from '../format.js';
import { clamp, labelRoot, line, present } from './helpers.js';

function bestBefore(data) {
  if (isISODate(data.consommer_avant)) return data.consommer_avant;
  const days = Number(data.conservation);
  if (isISODate(data.prepare_le) && days > 0) return addDays(data.prepare_le, days);
  return '';
}

function row(label, value, className) {
  if (!present(value)) return null;
  return h('div', { class: ['nowrap', className] }, h('span', { class: 'jar-key' }, `${label} `), value);
}

export default {
  id: 'bocal',
  name: 'Bocal / congélation',
  category: 'Rangement / maison',
  description: 'Nom du produit, date de préparation et date limite calculée automatiquement.',
  recommended: 'L7160',
  fields: [
    { key: 'produit', label: 'Produit', type: 'text', placeholder: 'Confiture de fraises' },
    { key: 'detail', label: 'Détail', type: 'text', placeholder: 'Maison, peu sucrée' },
    { key: 'prepare_le', label: 'Préparé le', type: 'date', default: () => todayISO() },
    { key: 'conservation', label: 'Conservation (jours)', type: 'number', min: 0, step: 1, help: 'Calcule la date limite à partir de la date de préparation.' },
    { key: 'consommer_avant', label: 'À consommer avant (date imposée)', type: 'date' },
    { key: 'quantite', label: 'Quantité / portions', type: 'text', placeholder: '4 parts' },
  ],
  sample: {
    produit: 'Confiture de fraises',
    detail: 'Maison, peu sucrée',
    prepare_le: '2026-06-14',
    conservation: 365,
    quantite: '370 g',
  },
  fit: (size) => ({ max: clamp(size.h * 0.3, 6, 22) }),
  render(data, size) {
    return labelRoot('lbl-jar', size, [
      h(
        'div',
        { class: 'lbl-body' },
        line(data.produit, 'jar-title'),
        line(data.detail, 'jar-detail'),
        h(
          'div',
          { class: 'jar-rows' },
          row('Préparé le', formatDate(data.prepare_le)),
          row('À consommer avant', formatDate(bestBefore(data)), 'b'),
          row('Quantité', data.quantite),
        ),
      ),
    ]);
  },
};
