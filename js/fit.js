import { h } from './dom.js';

const PRINT_SAFETY = 0.97;
const ITERATIONS = 8;
let sandbox;

function getSandbox() {
  if (!sandbox) {
    sandbox = h('div', { class: 'fit-sandbox', 'aria-hidden': 'true' });
    document.body.append(sandbox);
  }
  return sandbox;
}

function overflows(el) {
  return el.scrollHeight > el.clientHeight + 0.5 || el.scrollWidth > el.clientWidth + 0.5;
}

function fitsAt(node, pt) {
  node.style.fontSize = `${pt}pt`;
  if (overflows(node)) return false;
  for (const el of node.querySelectorAll('[data-fit]')) {
    if (overflows(el)) return false;
  }
  return true;
}

/** Shrinks the label root font size (pt) until its content fits the label. Returns true if it overflows even at min. */
export function fitLabel(node, size, { min = 4, max = 14 } = {}) {
  const box = h('div', { class: 'fit-box', style: { width: `${size.w}mm`, height: `${size.h}mm` } }, node);
  getSandbox().append(box);
  let overflow = false;
  if (!fitsAt(node, max)) {
    if (!fitsAt(node, min)) {
      overflow = true;
    } else {
      let lo = min;
      let hi = max;
      for (let i = 0; i < ITERATIONS; i++) {
        const mid = (lo + hi) / 2;
        if (fitsAt(node, mid)) lo = mid;
        else hi = mid;
      }
      // Le rendu impression peut différer légèrement de l'écran (hinting, arrondis) : on garde une petite marge.
      node.style.fontSize = `${Math.max(min, Math.round(lo * PRINT_SAFETY * 100) / 100)}pt`;
    }
  }
  box.remove();
  return overflow;
}
