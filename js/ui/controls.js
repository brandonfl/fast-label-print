import { h } from '../dom.js';

let idCounter = 0;
export function nextId(prefix) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export function numberField(label, value, onInput, { min, max, step = 0.1, suffix } = {}) {
  const id = nextId('num');
  const input = h('input', { type: 'number', id, value, min, max, step, inputmode: 'decimal' });
  input.addEventListener('input', () => {
    if (input.value === '' || Number.isNaN(input.valueAsNumber)) return;
    onInput(input.valueAsNumber);
  });
  return h('label', { class: 'field', for: id }, h('span', null, suffix ? `${label} (${suffix})` : label), input);
}

export function selectField(label, options, value, onChange) {
  const select = h(
    'select',
    null,
    options.map((o) => h('option', { value: o.value, selected: String(o.value) === String(value) }, o.label)),
  );
  select.addEventListener('change', () => onChange(select.value));
  return h('label', { class: 'field' }, h('span', null, label), select);
}

export function segmented(name, options, value, onChange) {
  return h(
    'div',
    { class: 'seg', role: 'radiogroup' },
    options.map((o) =>
      h(
        'label',
        null,
        h('input', {
          type: 'radio',
          name,
          value: o.value,
          checked: o.value === value,
          onchange: () => onChange(o.value),
        }),
        o.label,
      ),
    ),
  );
}

export function scaledLabel(node, size, maxWidthPx, maxHeightPx) {
  const pxPerMm = 96 / 25.4;
  const scale = Math.min(maxWidthPx / (size.w * pxPerMm), maxHeightPx / (size.h * pxPerMm), 2.5);
  const inner = h(
    'div',
    { class: 'thumb-label', style: { width: `${size.w}mm`, height: `${size.h}mm`, transform: `scale(${scale})` } },
    node,
  );
  return h(
    'div',
    { class: 'thumb-scale', style: { width: `${size.w * pxPerMm * scale}px`, height: `${size.h * pxPerMm * scale}px` } },
    inner,
  );
}
