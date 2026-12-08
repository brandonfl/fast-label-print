import { h } from '../dom.js';
import { qrCode } from '../qr.js';
import { clamp, labelRoot, line, padding, present } from './helpers.js';

const QR_OPTIONS = [
  { value: '', label: 'Pas de QR code' },
  { value: 'tel', label: 'Appeler le téléphone' },
  { value: 'mailto', label: 'Écrire un e-mail' },
];

function qrContent(data) {
  if (data.qr === 'tel' && present(data.telephone)) return `tel:${data.telephone.replace(/[^\d+]/g, '')}`;
  if (data.qr === 'mailto' && present(data.email)) return `mailto:${data.email.trim()}`;
  return '';
}

export default {
  id: 'si-trouve',
  name: 'Si trouvé, contacter',
  category: 'Matériel IT',
  description: 'Coordonnées à coller sur un ordinateur, des clés, un disque dur… pour qu’on puisse vous le rendre.',
  recommended: 'L7651',
  summaryKeys: ['nom', 'telephone', 'email'],
  fields: [
    { key: 'titre', label: 'Titre', type: 'text', default: 'Si trouvé, merci de contacter :' },
    { key: 'nom', label: 'Nom', type: 'text' },
    { key: 'telephone', label: 'Téléphone', type: 'text' },
    { key: 'email', label: 'E-mail', type: 'text' },
    { key: 'message', label: 'Message', type: 'text', placeholder: 'Récompense promise !' },
    { key: 'qr', label: 'QR code', type: 'select', options: QR_OPTIONS, default: '' },
  ],
  sample: {
    titre: 'Si trouvé, merci de contacter :',
    nom: 'Jean Dupont',
    telephone: '06 12 34 56 78',
    email: 'jean.dupont@example.com',
    message: 'Merci !',
    qr: '',
  },
  fit: (size) => ({ max: clamp(size.h * 0.3, 6, 18) }),
  render(data, size) {
    const pad = padding(size);
    const content = qrContent(data);
    return labelRoot('lbl-row lbl-found', size, [
      h(
        'div',
        { class: 'lbl-col', 'data-fit': '' },
        h(
          'div',
          { class: 'lbl-body' },
          line(data.titre, 'nowrap found-title'),
          line(data.nom, 'nowrap b'),
          line(present(data.telephone) ? `Tél. ${data.telephone.trim()}` : '', 'nowrap'),
          line(data.email, 'nowrap'),
          line(data.message, 'nowrap found-message'),
        ),
      ),
      present(content) && qrCode(content, Math.min(size.h - 2 * pad, size.w * 0.38)),
    ], { pad });
  },
};
