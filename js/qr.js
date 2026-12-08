import qrcode from './vendor/qrcode.mjs';
import { h, s } from './dom.js';

const encoder = new TextEncoder();
qrcode.stringToBytes = (text) => Array.from(encoder.encode(text));

const QUIET_ZONE = 1;

function modulesPath(qr) {
  const count = qr.getModuleCount();
  let d = '';
  for (let row = 0; row < count; row++) {
    let col = 0;
    while (col < count) {
      if (!qr.isDark(row, col)) {
        col++;
        continue;
      }
      const start = col;
      while (col < count && qr.isDark(row, col)) col++;
      d += `M${start + QUIET_ZONE} ${row + QUIET_ZONE}h${col - start}v1h-${col - start}z`;
    }
  }
  return d;
}

/** Returns a square <svg> QR code for `text`, or an error placeholder if the text is too long. */
export function qrCode(text, sizeMm) {
  const style = { width: `${sizeMm}mm`, height: `${sizeMm}mm` };
  try {
    const qr = qrcode(0, 'M');
    qr.addData(text, 'Byte');
    qr.make();
    const size = qr.getModuleCount() + QUIET_ZONE * 2;
    return s(
      'svg',
      { class: 'qr', viewBox: `0 0 ${size} ${size}`, 'shape-rendering': 'crispEdges', style },
      s('path', { d: modulesPath(qr), fill: '#000' }),
    );
  } catch {
    return h('div', { class: 'qr qr--error', style }, 'QR trop long');
  }
}

export function wifiPayload({ ssid, password, security, hidden }) {
  const escape = (value) => String(value ?? '').replace(/([\\;,:"])/g, '\\$1');
  const type = security === 'nopass' ? 'nopass' : security;
  let payload = `WIFI:T:${type};S:${escape(ssid)};`;
  if (type !== 'nopass') payload += `P:${escape(password)};`;
  if (hidden) payload += 'H:true;';
  return `${payload};`;
}
