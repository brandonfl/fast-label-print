import { h } from '../dom.js';
import { createLabelCache } from '../label.js';
import { clampStart, countLabels, gridWarnings, pageCount, perPage } from '../layout.js';
import { PAGE } from '../sheets.js';
import { renderSheetPages, renderTestPage } from '../render.js';

const PX_PER_MM = 96 / 25.4;
const MAX_FIT_SCALE = 1.25;

export function mountPreview(app) {
  const pagesRoot = document.getElementById('pages');
  const scroller = document.getElementById('preview-scroll');
  const summary = document.getElementById('summary');
  const zoom = document.getElementById('zoom');
  const testRoot = document.getElementById('test-root');
  const cache = createLabelCache();

  function currentScale() {
    if (zoom.value !== 'fit') return Number(zoom.value);
    const available = scroller.clientWidth - 48;
    return Math.max(0.25, Math.min(MAX_FIT_SCALE, available / (PAGE.w * PX_PER_MM)));
  }

  function applyScale() {
    const scale = currentScale();
    for (const frame of pagesRoot.querySelectorAll('.page-frame')) {
      frame.style.width = `${PAGE.w * PX_PER_MM * scale}px`;
      frame.style.height = `${PAGE.h * PX_PER_MM * scale}px`;
      frame.firstElementChild.style.transform = `scale(${scale})`;
    }
  }

  function render() {
    const grid = app.grid();
    const { sheet, items } = app.state;
    const start = clampStart(grid, sheet.start);
    const ghost = app.editingId ? null : cache.get(app.template().id, app.formData(), { w: grid.w, h: grid.h });
    const pages = renderSheetPages({
      grid,
      items,
      start,
      cutMarks: sheet.cutMarks,
      offset: { x: app.prefs.offsetX, y: app.prefs.offsetY },
      cache,
      ghost,
    });
    const count = countLabels(items);
    const printedPages = count > 0 ? pageCount(grid, start, count) : 0;
    const warnings = gridWarnings(grid);
    pagesRoot.replaceChildren(
      ...warnings.map((w) => h('div', { class: 'notice pages-warning' }, w)),
      ...pages.map((page, index) =>
        h(
          'div',
          { class: ['page-frame', index >= printedPages && 'page-frame--screen-only'], dataset: { page: index } },
          page,
          h('span', { class: 'page-caption' }, index >= printedPages ? `Page ${index + 1} (aperçu, non imprimée)` : `Page ${index + 1} / ${printedPages}`),
        ),
      ),
    );
    applyScale();

    summary.replaceChildren(
      `${count} étiquette${count > 1 ? 's' : ''} · ${printedPages} page${printedPages > 1 ? 's' : ''} `,
      h('small', null, `(${perPage(grid)} par page${start > 0 ? `, départ case n° ${start + 1}` : ''})`),
    );
  }

  pagesRoot.addEventListener('click', (event) => {
    const cell = event.target.closest('.page-frame[data-page="0"] .cell');
    if (!cell) return;
    app.setStart(Number(cell.dataset.index));
  });

  zoom.addEventListener('change', applyScale);
  new ResizeObserver(() => {
    if (zoom.value === 'fit') applyScale();
  }).observe(scroller);

  function renderTest() {
    const grid = app.grid();
    testRoot.replaceChildren(renderTestPage(grid, { x: app.prefs.offsetX, y: app.prefs.offsetY }));
  }

  return { render, renderTest, clearTest: () => testRoot.replaceChildren() };
}
