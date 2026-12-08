import { h } from '../dom.js';
import { addressFields, cityLine, clamp, labelRoot, line, present, upper } from './helpers.js';

const PREFIXES = [
  { value: 'Exp. :', label: 'Exp. :' },
  { value: 'Expéditeur :', label: 'Expéditeur :' },
  { value: 'De :', label: 'De :' },
  { value: '', label: 'Aucun' },
];

export default {
  id: 'expediteur',
  name: 'Expéditeur (retour)',
  category: 'Courrier',
  description: 'Petite étiquette d’adresse de retour, idéale pour remplir une planche entière.',
  recommended: 'L7651',
  fields: [
    { key: 'prefixe', label: 'Préfixe', type: 'select', options: PREFIXES, default: 'Exp. :' },
    ...addressFields().filter((field) => field.key !== 'complement'),
  ],
  sample: {
    prefixe: 'Exp. :',
    nom: 'Jean Dupont',
    adresse1: '3 place du Marché',
    code_postal: '69002',
    ville: 'Lyon',
  },
  fit: (size) => ({ max: clamp(size.h * 0.4, 6, 14) }),
  render(data, size) {
    return labelRoot('lbl-sender', size, [
      h(
        'div',
        { class: 'lbl-body' },
        h('div', { class: 'nowrap' }, present(data.prefixe) && h('span', { class: 'lbl-sender-prefix' }, `${data.prefixe} `), h('b', null, data.nom ?? '')),
        line(data.adresse1),
        line(data.adresse2),
        line(cityLine(data.code_postal, data.ville)),
        line(upper(data.pays)),
      ),
    ]);
  },
};
