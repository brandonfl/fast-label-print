import { h } from '../dom.js';
import { addressFields, addressLines, clamp, labelRoot, line, present, tag } from './helpers.js';

const MENTIONS = [
  { value: '', label: 'Aucune' },
  { value: 'FRAGILE', label: 'FRAGILE' },
  { value: 'NE PAS PLIER', label: 'NE PAS PLIER' },
  { value: '↑ HAUT ↑', label: '↑ HAUT ↑' },
  { value: 'FRAGILE · ↑ HAUT', label: 'FRAGILE · ↑ HAUT' },
  { value: 'URGENT', label: 'URGENT' },
];

export default {
  id: 'colis',
  name: 'Colis',
  category: 'Courrier',
  description: 'Grande étiquette d’expédition avec expéditeur, destinataire, mention spéciale et référence.',
  recommended: 'L7165',
  summaryKeys: ['dest_nom', 'dest_ville', 'reference'],
  fields: [
    { key: 'expediteur', label: 'Expéditeur (nom et adresse)', type: 'textarea', rows: 3, placeholder: 'Jean Dupont\n3 place du Marché\n69002 LYON' },
    ...addressFields('dest_', ' (destinataire)'),
    { key: 'dest_telephone', label: 'Téléphone (destinataire)', type: 'text' },
    { key: 'mention', label: 'Mention', type: 'select', options: MENTIONS, default: '' },
    { key: 'reference', label: 'Référence / n° de commande', type: 'text' },
  ],
  sample: {
    expediteur: 'Jean Dupont\n3 place du Marché\n69002 LYON',
    dest_nom: 'Mme Claire Martin',
    dest_adresse1: '24 rue des Lilas',
    dest_code_postal: '75011',
    dest_ville: 'Paris',
    dest_telephone: '06 12 34 56 78',
    mention: 'FRAGILE',
    reference: 'CMD-2026-0042',
  },
  fit: (size) => ({ max: clamp(size.h * 0.22, 7, 16) }),
  render(data, size) {
    const dest = {
      nom: data.dest_nom,
      complement: data.dest_complement,
      adresse1: data.dest_adresse1,
      adresse2: data.dest_adresse2,
      code_postal: data.dest_code_postal,
      ville: data.dest_ville,
      pays: data.dest_pays,
    };
    return labelRoot('lbl-parcel', size, [
      h(
        'div',
        { class: 'parcel-top' },
        h('div', { class: 'parcel-from', 'data-fit': '' }, tag('De'), line(data.expediteur, 'pre')),
        present(data.mention) && h('div', { class: 'parcel-mention nowrap' }, data.mention),
      ),
      h(
        'div',
        { class: 'parcel-to' },
        tag('À'),
        h(
          'div',
          { class: 'lbl-body parcel-address' },
          addressLines(dest),
          present(data.dest_telephone) && line(`Tél. ${data.dest_telephone.trim()}`, 'nowrap parcel-phone'),
        ),
      ),
      present(data.reference) && line(`Réf. ${data.reference.trim()}`, 'nowrap parcel-ref'),
    ]);
  },
};
