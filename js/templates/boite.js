import { h } from '../dom.js';
import { clamp, labelRoot, line, present, upper } from './helpers.js';

function isDark(hex) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex ?? '');
  if (!match) return true;
  const value = parseInt(match[1], 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 150;
}

export default {
  id: 'boite',
  name: 'Boîte de rangement',
  category: 'Rangement / maison',
  description: 'Titre bien visible, numéro, catégorie en bandeau et liste du contenu.',
  recommended: 'L7165',
  fields: [
    { key: 'titre', label: 'Titre', type: 'text', placeholder: 'Câbles & chargeurs' },
    { key: 'numero', label: 'Numéro', type: 'text', placeholder: '12' },
    { key: 'categorie', label: 'Catégorie', type: 'text', placeholder: 'Bureau' },
    { key: 'contenu', label: 'Contenu (une ligne par élément)', type: 'textarea', rows: 4 },
    { key: 'bandeau', label: 'Bandeau de catégorie', type: 'checkbox', default: true },
    { key: 'couleur', label: 'Couleur du bandeau', type: 'color', default: '#1f2937', showIf: (data) => data.bandeau },
  ],
  sample: {
    titre: 'Câbles & chargeurs',
    numero: '12',
    categorie: 'Bureau',
    contenu: 'Câbles USB-C\nChargeurs portables\nAdaptateurs HDMI',
    bandeau: true,
    couleur: '#1f2937',
  },
  fit: (size) => ({ max: clamp(size.h * 0.3, 7, 28) }),
  render(data, size) {
    const hasBand = data.bandeau && (present(data.categorie) || present(data.numero));
    const items = String(data.contenu ?? '')
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
    return labelRoot('lbl-box', size, [
      hasBand &&
        h(
          'div',
          { class: ['box-band', !isDark(data.couleur) && 'box-band--light'], style: { 'background-color': data.couleur || '#1f2937' } },
          h('span', { class: 'nowrap' }, upper(data.categorie)),
          present(data.numero) && h('span', { class: 'nowrap box-number' }, `N° ${data.numero.trim()}`),
        ),
      h(
        'div',
        { class: 'box-main', 'data-fit': '' },
        !hasBand && present(data.numero) && h('div', { class: 'box-number box-number--corner nowrap' }, `N° ${data.numero.trim()}`),
        h(
          'div',
          { class: ['lbl-body', items.length === 0 && 'box-body--title-only'] },
          line(data.titre, 'box-title'),
          items.length > 0 && h('ul', { class: 'box-items' }, items.map((item) => h('li', null, item))),
        ),
      ),
    ]);
  },
};
