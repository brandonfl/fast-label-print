import { fitLabel } from './fit.js';
import { getTemplate, withDefaults } from './templates/index.js';

export function buildLabel(templateId, data, size) {
  const template = getTemplate(templateId);
  const fullData = withDefaults(template, data);
  const node = template.render(fullData, size);
  const overflow = fitLabel(node, size, template.fit?.(size, fullData));
  if (overflow) node.classList.add('lbl--overflow');
  return node;
}

const CACHE_LIMIT = 400;

export function createLabelCache() {
  const cache = new Map();
  return {
    get(templateId, data, size) {
      const key = `${templateId}|${size.w}x${size.h}|${JSON.stringify(data)}`;
      let node = cache.get(key);
      if (!node) {
        if (cache.size >= CACHE_LIMIT) cache.clear();
        node = buildLabel(templateId, data, size);
        cache.set(key, node);
      }
      return node.cloneNode(true);
    },
  };
}
