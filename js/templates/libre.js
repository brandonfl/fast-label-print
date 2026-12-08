import { h } from '../dom.js';
import { qrCode } from '../qr.js';
import { FONT_OPTIONS, clamp, labelRoot, padding, present } from './helpers.js';

const ALIGN_H = [
  { value: 'left', label: 'Gauche' },
  { value: 'center', label: 'Centré' },
  { value: 'right', label: 'Droite' },
];

const ALIGN_V = [
  { value: 'top', label: 'Haut' },
  { value: 'middle', label: 'Milieu' },
  { value: 'bottom', label: 'Bas' },
];

export default {
  id: 'libre',
  name: 'Texte libre',
  category: 'Texte libre',
  description: 'Votre texte, sur plusieurs lignes, ajusté automatiquement à la taille de l’étiquette.',
  recommended: 'L7160',
  fields: [
    { key: 'texte', label: 'Texte', type: 'textarea', rows: 4 },
    { key: 'police', label: 'Police', type: 'select', options: FONT_OPTIONS, default: 'sans' },
    { key: 'align_h', label: 'Alignement horizontal', type: 'select', options: ALIGN_H, default: 'center' },
    { key: 'align_v', label: 'Alignement vertical', type: 'select', options: ALIGN_V, default: 'middle' },
    { key: 'gras', label: 'Gras', type: 'checkbox', default: false },
    { key: 'italique', label: 'Italique', type: 'checkbox', default: false },
    { key: 'bordure', label: 'Bordure', type: 'checkbox', default: false },
    { key: 'taille_max', label: 'Taille maximale (pt)', type: 'number', min: 4, step: 1, help: 'Laisser vide pour une taille automatique.' },
    { key: 'qr_texte', label: 'QR code (texte ou URL, optionnel)', type: 'text' },
  ],
  sample: {
    texte: 'Ne pas jeter\nArchives 2025',
    police: 'sans',
    align_h: 'center',
    align_v: 'middle',
    gras: true,
    italique: false,
    bordure: false,
  },
  fit: (size, data) => {
    const max = Number(data.taille_max);
    return { max: max > 0 ? max : clamp(size.h * 1.2, 6, 96) };
  },
  render(data, size) {
    const pad = padding(size);
    return labelRoot(
      ['lbl-row', 'lbl-free', data.bordure && 'lbl-framed'],
      size,
      [
        h(
          'div',
          { class: 'lbl-col', 'data-fit': '' },
          h(
            'div',
            {
              class: ['free-text', `valign-${data.align_v}`, data.gras && 'b', data.italique && 'i'],
              style: { 'text-align': data.align_h },
            },
            data.texte ?? '',
          ),
        ),
        present(data.qr_texte) && qrCode(data.qr_texte.trim(), Math.min(size.h - 2 * pad, size.w * 0.4)),
      ],
      { pad, font: data.police },
    );
  },
};
