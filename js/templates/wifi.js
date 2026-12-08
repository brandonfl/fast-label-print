import { h, s } from '../dom.js';
import { qrCode, wifiPayload } from '../qr.js';
import { clamp, labelRoot, line, padding, present, tag } from './helpers.js';

const SECURITY = [
  { value: 'WPA', label: 'WPA / WPA2 / WPA3' },
  { value: 'WEP', label: 'WEP' },
  { value: 'nopass', label: 'Aucune (réseau ouvert)' },
];

function wifiIcon() {
  return s(
    'svg',
    { class: 'wifi-icon', viewBox: '0 0 24 24', fill: 'none', stroke: '#000', 'stroke-width': '2.4', 'stroke-linecap': 'round' },
    s('path', { d: 'M2 9a15 15 0 0 1 20 0' }),
    s('path', { d: 'M5.5 12.8a10 10 0 0 1 13 0' }),
    s('path', { d: 'M9 16.5a5 5 0 0 1 6 0' }),
    s('circle', { cx: '12', cy: '20', r: '1.5', fill: '#000', stroke: 'none' }),
  );
}

export default {
  id: 'wifi',
  name: 'Carte Wi-Fi',
  category: 'Matériel IT',
  description: 'Nom du réseau et mot de passe, avec un QR code à scanner pour se connecter directement.',
  recommended: 'L7165',
  summaryKeys: ['ssid'],
  fields: [
    { key: 'titre', label: 'Titre', type: 'text', default: 'Wi-Fi' },
    { key: 'ssid', label: 'Nom du réseau (SSID)', type: 'text' },
    { key: 'password', label: 'Mot de passe', type: 'text', showIf: (data) => data.security !== 'nopass' },
    { key: 'security', label: 'Sécurité', type: 'select', options: SECURITY, default: 'WPA' },
    { key: 'hidden', label: 'Réseau masqué', type: 'checkbox', default: false },
    { key: 'show_password', label: 'Afficher le mot de passe en clair', type: 'checkbox', default: true },
  ],
  sample: { titre: 'Wi-Fi invités', ssid: 'Maison-Invites', password: 'soleil-2026', security: 'WPA', hidden: false, show_password: true },
  fit: (size) => ({ max: clamp(Math.min(size.w, size.h) * 0.25, 6, 18) }),
  render(data, size) {
    const pad = padding(size);
    const horizontal = size.w >= size.h * 1.2;
    const qrSize = horizontal ? Math.min(size.h - 2 * pad, size.w * 0.45) : Math.min(size.w - 2 * pad, size.h * 0.55);
    const showPassword = data.security !== 'nopass' && data.show_password && present(data.password);
    return labelRoot(horizontal ? 'lbl-row lbl-wifi' : 'lbl-wifi lbl-wifi--vertical', size, [
      present(data.ssid) && qrCode(wifiPayload(data), qrSize),
      h(
        'div',
        { class: 'lbl-col', 'data-fit': '' },
        h(
          'div',
          { class: 'lbl-body' },
          h('div', { class: 'wifi-title nowrap' }, wifiIcon(), ` ${data.titre ?? ''}`),
          present(data.ssid) && [tag('Réseau'), line(data.ssid, 'wifi-value b')],
          showPassword && [tag('Mot de passe'), line(data.password, 'wifi-value wifi-password')],
        ),
      ),
    ], { pad });
  },
};
