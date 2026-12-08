import { debounce, downloadFile } from './dom.js';
import { todayISO, uid } from './format.js';
import { clampStart, countLabels, resolveSheet } from './layout.js';
import { exportProject, loadPrefs, loadState, parseProject, savePrefs, saveState, sanitizeQty } from './state.js';
import { defaultData, getTemplate, withDefaults } from './templates/index.js';
import { mountCsvDialog } from './ui/csv-dialog.js';
import { mountForm } from './ui/item-form.js';
import { mountList } from './ui/item-list.js';
import { mountPreview } from './ui/preview.js';
import { mountSheetPanel } from './ui/sheet-panel.js';
import { mountGallery } from './ui/template-gallery.js';

const $ = (id) => document.getElementById(id);

const state = loadState();
const prefs = loadPrefs();
const persist = debounce(() => saveState(state), 250);
let previewPending = false;
let toastTimer;

const app = {
  state,
  prefs,
  editingId: null,

  grid() {
    return resolveSheet(state.sheet);
  },

  editingItem() {
    return state.items.find((item) => item.id === this.editingId) ?? null;
  },

  template() {
    const item = this.editingItem();
    return getTemplate(item ? item.templateId : state.templateId);
  },

  formData() {
    const item = this.editingItem();
    if (item) {
      item.data = withDefaults(getTemplate(item.templateId), item.data);
      return item.data;
    }
    const template = getTemplate(state.templateId);
    state.drafts[template.id] ??= defaultData(template);
    return state.drafts[template.id];
  },

  update(parts = []) {
    persist();
    for (const part of new Set(parts)) refreshers[part]?.();
    schedulePreview();
  },

  savePrefs() {
    savePrefs(prefs);
  },

  selectTemplate(id) {
    this.editingId = null;
    state.templateId = getTemplate(id).id;
    this.update(['form', 'gallery-hint', 'list']);
  },

  startEditing(id) {
    this.editingId = id;
    this.update(['form', 'gallery-hint', 'list']);
    $('form-panel').closest('details').open = true;
    $('form-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  stopEditing() {
    this.editingId = null;
    this.update(['form', 'gallery-hint', 'list']);
  },

  addItem(qty) {
    const template = this.template();
    state.items.push({ id: uid(), templateId: template.id, data: structuredClone(this.formData()), qty });
    this.update(['list']);
    this.toast(`${qty} étiquette${qty > 1 ? 's' : ''} « ${template.name} » ajoutée${qty > 1 ? 's' : ''}.`);
  },

  importItems(templateId, rows, { replace }) {
    const template = getTemplate(templateId);
    const items = rows.map((row) => ({
      id: uid(),
      templateId: template.id,
      data: withDefaults(template, row.data),
      qty: sanitizeQty(row.qty),
    }));
    if (replace) state.items.length = 0;
    state.items.push(...items);
    this.editingId = null;
    this.update(['list', 'form', 'gallery-hint']);
    return items.length;
  },

  setStart(index) {
    state.sheet.start = clampStart(this.grid(), index);
    this.update(['sheet-info']);
  },

  toast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  },

  print() {
    if (countLabels(state.items) === 0) {
      this.toast('La liste est vide : ajoutez au moins une étiquette avant d’imprimer.');
      return;
    }
    if (prefs.skipPrintHelp) {
      flushPreview();
      window.print();
      return;
    }
    const dialog = $('print-dialog');
    $('print-skip-help').checked = false;
    dialog.returnValue = '';
    dialog.showModal();
  },

  printTest() {
    preview.renderTest();
    document.body.classList.add('print-test');
    window.print();
  },
};

const sheetPanel = mountSheetPanel($('sheet-panel'), $('sheet-hint'), app);
const gallery = mountGallery($('gallery-panel'), $('template-hint'), app);
const form = mountForm($('form-panel'), app);
const csvDialog = mountCsvDialog(app);
const list = mountList($('list-panel'), $('list-hint'), app, { openCsv: () => csvDialog.open() });
const preview = mountPreview(app);

const refreshers = {
  sheet: sheetPanel.render,
  'sheet-info': sheetPanel.refreshInfo,
  'gallery-hint': gallery.refreshHint,
  form: form.render,
  'form-preview': form.refreshPreview,
  list: list.render,
  'list-hint': list.refreshHint,
};

function flushPreview() {
  previewPending = false;
  preview.render();
}

function schedulePreview() {
  if (previewPending) return;
  previewPending = true;
  setTimeout(() => {
    if (previewPending) flushPreview();
  }, 60);
}

$('print-dialog').addEventListener('close', () => {
  if ($('print-dialog').returnValue !== 'print') return;
  if ($('print-skip-help').checked) {
    prefs.skipPrintHelp = true;
    savePrefs(prefs);
  }
  flushPreview();
  setTimeout(() => window.print(), 50);
});

$('btn-print').addEventListener('click', () => app.print());
$('btn-test').addEventListener('click', () => app.printTest());

$('btn-export').addEventListener('click', () => {
  downloadFile(`etiquettes-${todayISO()}.json`, exportProject(state), 'application/json');
});

$('input-import').addEventListener('change', async (event) => {
  const input = event.target;
  const [file] = input.files;
  input.value = '';
  if (!file) return;
  try {
    const project = parseProject(await file.text());
    if (state.items.length > 0 && !window.confirm('Remplacer la planche et la liste actuelles par celles du fichier ?')) return;
    state.sheet = project.sheet;
    state.items = project.items;
    app.editingId = null;
    app.update(['sheet', 'gallery-hint', 'form', 'list']);
    app.toast(`Projet importé : ${project.items.length} élément(s).`);
  } catch (error) {
    app.toast(error instanceof SyntaxError ? 'Fichier illisible : JSON invalide.' : error.message);
  }
});

window.addEventListener('beforeprint', () => {
  if (previewPending) flushPreview();
});

window.addEventListener('afterprint', () => {
  if (!document.body.classList.contains('print-test')) return;
  document.body.classList.remove('print-test');
  preview.clearTest();
});

window.addEventListener('pagehide', () => saveState(state));

sheetPanel.render();
gallery.render();
form.render();
list.render();
flushPreview();
