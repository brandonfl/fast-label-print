import { h } from '../dom.js';
import { clamp, labelRoot, line } from './helpers.js';

const MODES = [
  { value: 'drapeau', label: 'Drapeau (plié autour du câble)' },
  { value: 'simple', label: 'Simple' },
];

function content(data) {
  return h('div', { class: 'cable-text' }, line(data.texte, 'nowrap b'), line(data.sous_texte, 'nowrap cable-sub'));
}

function foldZone(data) {
  return Math.max(0, Number(data.enroulement) || 0);
}

export default {
  id: 'cable',
  name: 'Câble (drapeau)',
  category: 'Matériel IT',
  description: 'Repère de câble : l’étiquette se plie autour du câble, le texte reste lisible des deux côtés.',
  recommended: 'L7651',
  fields: [
    { key: 'texte', label: 'Texte principal', type: 'text', placeholder: 'PC-01' },
    { key: 'sous_texte', label: 'Texte secondaire', type: 'text', placeholder: '→ Switch port 12' },
    { key: 'mode', label: 'Disposition', type: 'select', options: MODES, default: 'drapeau' },
    {
      key: 'enroulement',
      label: 'Zone d’enroulement (mm)',
      type: 'number',
      min: 0,
      step: 0.5,
      default: 0,
      help: 'Bande vide au centre, environ la circonférence du câble.',
      showIf: (data) => data.mode !== 'simple',
    },
  ],
  sample: { texte: 'PC-01', sous_texte: '→ Switch port 12', mode: 'drapeau', enroulement: 0 },
  fit: (size, data) => {
    const height = data.mode === 'simple' ? size.h : (size.h - foldZone(data)) / 2;
    return { min: 3, max: clamp(height * 1.3, 4, 36) };
  },
  render(data, size) {
    if (data.mode === 'simple') {
      return labelRoot('lbl-cable', size, h('div', { class: 'cable-half', 'data-fit': '' }, content(data)));
    }
    return labelRoot('lbl-cable', size, [
      h('div', { class: 'cable-half', 'data-fit': '' }, content(data)),
      h('div', { class: 'cable-fold', style: { height: `${Math.min(foldZone(data), size.h * 0.8)}mm` } }),
      h('div', { class: 'cable-half cable-half--flipped', 'data-fit': '' }, content(data)),
    ]);
  },
};
