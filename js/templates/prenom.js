import { h } from '../dom.js';
import { FONT_OPTIONS, labelRoot, line, upper } from './helpers.js';

export default {
  id: 'prenom',
  name: 'Prénom',
  category: 'Rangement / maison',
  description: 'Un nom en très grand, pour les affaires d’école, les casiers, les badges…',
  recommended: 'L7160',
  fields: [
    { key: 'texte', label: 'Prénom / nom', type: 'text', placeholder: 'Léa' },
    { key: 'sous_titre', label: 'Sous-titre', type: 'text', placeholder: 'CE2 — Mme Bernard' },
    { key: 'police', label: 'Police', type: 'select', options: FONT_OPTIONS, default: 'rounded' },
    { key: 'majuscules', label: 'Tout en majuscules', type: 'checkbox', default: false },
    { key: 'cadre', label: 'Cadre décoratif', type: 'checkbox', default: true },
  ],
  sample: { texte: 'Léa', sous_titre: 'CE2 — Mme Bernard', police: 'rounded', majuscules: false, cadre: true },
  fit: (size) => ({ max: Math.max(8, size.h * 1.6) }),
  render(data, size) {
    const name = data.majuscules ? upper(data.texte) : data.texte;
    return labelRoot(['lbl-name', data.cadre && 'lbl-name--framed'], size, [
      h('div', { class: 'lbl-body' }, line(name, 'nowrap name-main'), line(data.sous_titre, 'nowrap name-sub')),
    ], { font: data.police });
  },
};
