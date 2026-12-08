import { h } from '../dom.js';
import { addressFields, addressLines, clamp, labelRoot, line } from './helpers.js';

export default {
  id: 'destinataire',
  name: 'Destinataire',
  category: 'Courrier',
  description: 'Adresse du destinataire pour une enveloppe, présentée selon les recommandations de La Poste.',
  recommended: 'L7163',
  fields: [
    ...addressFields(),
    { key: 'expediteur', label: 'Ligne expéditeur (optionnelle)', type: 'text', placeholder: 'Exp. : J. Dupont, 3 place du Marché, 69002 Lyon' },
  ],
  sample: {
    nom: 'Mme Claire Martin',
    complement: 'Appartement 12',
    adresse1: '24 rue des Lilas',
    code_postal: '75011',
    ville: 'Paris',
    expediteur: 'Exp. : J. Dupont, 3 place du Marché, 69002 Lyon',
  },
  fit: (size) => ({ max: clamp(size.h * 0.38, 8, 18) }),
  render(data, size) {
    return labelRoot('lbl-address', size, [
      line(data.expediteur, 'lbl-sender-line nowrap'),
      h('div', { class: 'lbl-body' }, addressLines(data)),
    ]);
  },
};
