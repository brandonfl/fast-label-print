import { h } from './dom.js';
import { PAGE } from './sheets.js';
import { cellRect, perPage } from './layout.js';
import { formatMm } from './format.js';

const CROP_GAP = 1;
const CROP_LENGTH = 5;

function pageShell(offset, children) {
  return h(
    'div',
    { class: 'page' },
    h('div', { class: 'page-inner', style: { transform: `translate(${offset.x}mm, ${offset.y}mm)` } }, children),
  );
}

function positionStyle(rect) {
  return { left: `${rect.x}mm`, top: `${rect.y}mm`, width: `${rect.w}mm`, height: `${rect.h}mm` };
}

function uniqueSorted(values) {
  return [...new Set(values.map((v) => Math.round(v * 1000) / 1000))].sort((a, b) => a - b);
}

function cropMarks(grid) {
  const xs = uniqueSorted(Array.from({ length: grid.cols }, (_, c) => [grid.left + c * grid.hPitch, grid.left + c * grid.hPitch + grid.w]).flat());
  const ys = uniqueSorted(Array.from({ length: grid.rows }, (_, r) => [grid.top + r * grid.vPitch, grid.top + r * grid.vPitch + grid.h]).flat());
  const gridRight = xs[xs.length - 1];
  const gridBottom = ys[ys.length - 1];
  const vLength = Math.min(CROP_LENGTH, grid.top - CROP_GAP);
  const hLength = Math.min(CROP_LENGTH, grid.left - CROP_GAP);
  const marks = [];
  if (vLength > 0.5) {
    for (const x of xs) {
      marks.push(h('div', { class: 'crop-mark crop-mark--v', style: { left: `${x}mm`, top: `${grid.top - CROP_GAP - vLength}mm`, height: `${vLength}mm` } }));
      marks.push(h('div', { class: 'crop-mark crop-mark--v', style: { left: `${x}mm`, top: `${gridBottom + CROP_GAP}mm`, height: `${vLength}mm` } }));
    }
  }
  if (hLength > 0.5) {
    for (const y of ys) {
      marks.push(h('div', { class: 'crop-mark crop-mark--h', style: { top: `${y}mm`, left: `${grid.left - CROP_GAP - hLength}mm`, width: `${hLength}mm` } }));
      marks.push(h('div', { class: 'crop-mark crop-mark--h', style: { top: `${y}mm`, left: `${gridRight + CROP_GAP}mm`, width: `${hLength}mm` } }));
    }
  }
  return marks;
}

/**
 * Builds the A4 pages for the label list. `ghost` (optional) is a label node shown, screen only,
 * in the first free cell to preview the label being edited.
 */
export function renderSheetPages({ grid, items, start, cutMarks, offset, cache, ghost }) {
  const per = perPage(grid);
  if (per === 0) return [];
  const labels = items.flatMap((item) => Array.from({ length: item.qty }, () => item));
  const ghostIndex = ghost ? start + labels.length : -1;
  const total = start + labels.length + (ghost ? 1 : 0);
  const pages = Math.max(1, Math.ceil(total / per));
  const size = { w: grid.w, h: grid.h };
  const cutClass = grid.mode === 'full' && cutMarks === 'outline' ? 'cell--cut' : null;

  return Array.from({ length: pages }, (_, pageIndex) => {
    const cells = [];
    for (let i = 0; i < per; i++) {
      const absolute = pageIndex * per + i;
      const labelIndex = absolute - start;
      const isUsed = pageIndex === 0 && i < start;
      let content = null;
      let state = 'empty';
      if (isUsed) {
        state = 'used';
      } else if (labelIndex < labels.length) {
        const item = labels[labelIndex];
        content = cache.get(item.templateId, item.data, size);
        state = 'filled';
      } else if (absolute === ghostIndex) {
        content = ghost;
        state = 'ghost';
      }
      cells.push(
        h(
          'div',
          {
            class: ['cell', `cell--${state}`, (state === 'filled' || state === 'ghost') && cutClass],
            style: positionStyle(cellRect(grid, i)),
            dataset: { page: pageIndex, index: i },
            title: pageIndex === 0 ? `Étiquette n° ${i + 1} — cliquer pour commencer ici` : null,
          },
          content,
        ),
      );
    }
    const marks = grid.mode === 'full' && cutMarks === 'crop' ? cropMarks(grid) : [];
    return pageShell(offset, [...cells, ...marks]);
  });
}

export function renderTestPage(grid, offset) {
  const per = perPage(grid);
  const cells = Array.from({ length: per }, (_, i) =>
    h(
      'div',
      { class: 'test-cell', style: positionStyle(cellRect(grid, i)) },
      h('span', { class: 'test-cross' }),
      h('span', { class: 'test-number' }, String(i + 1)),
    ),
  );
  const panel = h(
    'div',
    { class: 'test-panel', style: { left: `${PAGE.w / 2}mm`, top: `${PAGE.h / 2}mm` } },
    h('strong', null, 'Page de test'),
    h('p', null, `Planche : ${grid.cols} × ${grid.rows}, étiquettes de ${formatMm(grid.w)} × ${formatMm(grid.h)} mm. Décalage appliqué : X ${formatMm(offset.x)} mm, Y ${formatMm(offset.y)} mm.`),
    h('p', null, 'Imprimez sur du papier normal, superposez à une planche à contre-jour et mesurez l’écart entre les cadres et les étiquettes.'),
    h('div', { class: 'test-scale' }, h('span', null, 'Ce trait doit mesurer exactement 100 mm')),
  );
  return pageShell(offset, [...cells, panel]);
}
