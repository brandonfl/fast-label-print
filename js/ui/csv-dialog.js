import { downloadFile, h } from '../dom.js';
import { parseCSV, rowsToItems, templateCSV } from '../csv.js';
import { TEMPLATES, getTemplate } from '../templates/index.js';

export function mountCsvDialog(app) {
  const dialog = document.getElementById('csv-dialog');
  const select = document.getElementById('csv-template');
  const textarea = document.getElementById('csv-text');
  const fileInput = document.getElementById('csv-file');
  const report = document.getElementById('csv-report');
  const replace = document.getElementById('csv-replace');
  const importButton = document.getElementById('csv-import');
  let parsed = null;

  select.replaceChildren(...TEMPLATES.map((t) => h('option', { value: t.id }, `${t.category} — ${t.name}`)));

  function analyse() {
    const template = getTemplate(select.value);
    const text = textarea.value;
    parsed = text.trim() ? rowsToItems(parseCSV(text), template) : null;
    importButton.disabled = !parsed || parsed.items.length === 0;
    if (!parsed) {
      report.replaceChildren();
      return;
    }
    const count = parsed.items.reduce((sum, item) => sum + item.qty, 0);
    report.replaceChildren(
      h(
        'div',
        null,
        h('div', null, h('strong', null, `${parsed.items.length} ligne(s)`), ` → ${count} étiquette(s)`),
        parsed.mapped.length > 0
          ? h('div', null, `Colonnes reconnues : ${parsed.mapped.join(', ')}`)
          : h('div', null, 'Aucune colonne reconnue : vérifiez la ligne d’en-tête (téléchargez le CSV modèle pour voir les noms attendus).'),
        parsed.ignored.length > 0 && h('div', null, `Colonnes ignorées : ${parsed.ignored.join(', ')}`),
      ),
    );
  }

  select.addEventListener('change', analyse);
  textarea.addEventListener('input', analyse);

  fileInput.addEventListener('change', async () => {
    const [file] = fileInput.files;
    if (!file) return;
    textarea.value = await file.text();
    fileInput.value = '';
    analyse();
  });

  document.getElementById('csv-sample').addEventListener('click', () => {
    const template = getTemplate(select.value);
    downloadFile(`modele-${template.id}.csv`, templateCSV(template), 'text/csv;charset=utf-8');
  });

  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'import' || !parsed || parsed.items.length === 0) return;
    const added = app.importItems(select.value, parsed.items, { replace: replace.checked });
    textarea.value = '';
    parsed = null;
    report.replaceChildren();
    app.toast(`${added} ligne(s) importée(s).`);
  });

  return {
    open() {
      select.value = app.template().id;
      replace.checked = false;
      dialog.returnValue = '';
      analyse();
      dialog.showModal();
    },
  };
}
