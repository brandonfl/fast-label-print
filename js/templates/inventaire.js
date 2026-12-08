import { h } from '../dom.js';
import { formatDate } from '../format.js';
import { qrCode } from '../qr.js';
import { clamp, keyValueGrid, labelRoot, line, padding, present } from './helpers.js';

const QR_SOURCES = [
  { value: '', label: 'Pas de QR code' },
  { value: 'serie', label: 'N° de série' },
  { value: 'inventaire', label: 'N° d’inventaire' },
  { value: 'nom', label: 'Nom de la machine' },
  { value: 'custom', label: 'Texte ou URL personnalisé' },
];

function qrContent(data) {
  if (data.qr === 'custom') return data.qr_texte;
  return data.qr ? data[data.qr] : '';
}

export default {
  id: 'inventaire',
  name: 'Inventaire matériel',
  category: 'Matériel IT',
  description: 'Étiquette d’inventaire pour PC, écran, périphérique… avec QR code optionnel.',
  recommended: 'L7160',
  summaryKeys: ['nom', 'serie', 'proprietaire'],
  fields: [
    { key: 'entete', label: 'En-tête', type: 'text', placeholder: 'Propriété de ACME' },
    { key: 'nom', label: 'Nom de la machine', type: 'text', placeholder: 'PC-COMPTA-01' },
    { key: 'modele', label: 'Modèle', type: 'text' },
    { key: 'serie', label: 'N° de série', type: 'text' },
    { key: 'inventaire', label: 'N° d’inventaire', type: 'text' },
    { key: 'proprietaire', label: 'Utilisateur / service', type: 'text' },
    { key: 'date', label: 'Date de mise en service', type: 'date' },
    { key: 'qr', label: 'QR code', type: 'select', options: QR_SOURCES, default: 'serie' },
    { key: 'qr_texte', label: 'Contenu du QR code', type: 'text', placeholder: 'https://…', showIf: (data) => data.qr === 'custom' },
  ],
  sample: {
    entete: 'Propriété de ACME',
    nom: 'PC-COMPTA-01',
    modele: 'ThinkPad T14 Gen 5',
    serie: 'PF4X7K2M',
    inventaire: 'INV-0042',
    proprietaire: 'Comptabilité',
    date: '2026-03-15',
    qr: 'serie',
  },
  fit: (size) => ({ max: clamp(size.h * 0.22, 6, 18) }),
  render(data, size) {
    const pad = padding(size);
    const content = qrContent(data);
    return labelRoot('lbl-row lbl-asset', size, [
      h(
        'div',
        { class: 'lbl-col', 'data-fit': '' },
        h(
          'div',
          { class: 'lbl-body' },
          line(data.entete, 'nowrap lbl-overline'),
          line(data.nom, 'nowrap asset-name'),
          keyValueGrid([
            ['Modèle', data.modele],
            ['S/N', data.serie],
            ['Inv.', data.inventaire],
            ['Util.', data.proprietaire],
            ['Date', formatDate(data.date)],
          ]),
        ),
      ),
      present(content) && qrCode(String(content).trim(), Math.min(size.h - 2 * pad, size.w * 0.4)),
    ], { pad });
  },
};
