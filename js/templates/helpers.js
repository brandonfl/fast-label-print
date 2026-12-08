import { h } from '../dom.js';
import { clamp } from '../format.js';

export { clamp };

export const FONT_OPTIONS = [
  { value: 'sans', label: 'Sans empattement' },
  { value: 'serif', label: 'Avec empattement' },
  { value: 'rounded', label: 'Arrondie' },
  { value: 'mono', label: 'Machine à écrire' },
];

export function padding(size, ratio = 0.07) {
  return clamp(Math.min(size.w, size.h) * ratio, 1.2, 4);
}

export function labelRoot(className, size, children, { pad, font } = {}) {
  return h(
    'div',
    { class: ['lbl', className, font && `font-${font}`], style: { '--pad': `${pad ?? padding(size)}mm` } },
    children,
  );
}

export function present(value) {
  return value != null && String(value).trim() !== '';
}

export function line(text, className = 'nowrap') {
  return present(text) ? h('div', { class: className }, String(text).trim()) : null;
}

export function upper(text) {
  return String(text ?? '').toLocaleUpperCase('fr-FR');
}

export function cityLine(postcode, city) {
  return [postcode, upper(city)].filter(present).join(' ');
}

export function addressLines(address, { nameClass = 'nowrap b' } = {}) {
  return [
    line(address.nom, nameClass),
    line(address.complement),
    line(address.adresse1),
    line(address.adresse2),
    line(cityLine(address.code_postal, address.ville)),
    line(upper(address.pays)),
  ];
}

export function addressFields(prefix = '', labelSuffix = '') {
  return [
    { key: `${prefix}nom`, label: `Nom${labelSuffix}`, type: 'text', placeholder: 'Mme Claire Martin' },
    { key: `${prefix}complement`, label: `Complément${labelSuffix}`, type: 'text', placeholder: 'Société, bâtiment, appartement…' },
    { key: `${prefix}adresse1`, label: `Adresse${labelSuffix}`, type: 'text', placeholder: '24 rue des Lilas' },
    { key: `${prefix}adresse2`, label: `Adresse (suite)${labelSuffix}`, type: 'text' },
    { key: `${prefix}code_postal`, label: `Code postal${labelSuffix}`, type: 'text', placeholder: '75011' },
    { key: `${prefix}ville`, label: `Ville${labelSuffix}`, type: 'text', placeholder: 'Paris' },
    { key: `${prefix}pays`, label: `Pays${labelSuffix}`, type: 'text', placeholder: 'Laisser vide pour la France' },
  ];
}

export function tag(text) {
  return h('span', { class: 'lbl-tag' }, text);
}

export function keyValueGrid(rows) {
  const visible = rows.filter(([, value]) => present(value));
  if (visible.length === 0) return null;
  return h(
    'div',
    { class: 'lbl-kv' },
    visible.map(([key, value]) => [h('span', { class: 'lbl-kv-key' }, key), h('span', { class: 'lbl-kv-value' }, value)]),
  );
}
