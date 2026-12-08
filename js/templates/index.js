import destinataire from './destinataire.js';
import expediteur from './expediteur.js';
import colis from './colis.js';
import inventaire from './inventaire.js';
import siTrouve from './si-trouve.js';
import cable from './cable.js';
import wifi from './wifi.js';
import boite from './boite.js';
import bocal from './bocal.js';
import prenom from './prenom.js';
import libre from './libre.js';

export const TEMPLATES = [destinataire, expediteur, colis, inventaire, siTrouve, cable, wifi, boite, bocal, prenom, libre];

export const CATEGORIES = ['Courrier', 'Matériel IT', 'Rangement / maison', 'Texte libre'];

export function getTemplate(id) {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}

export function defaultData(template) {
  const data = {};
  for (const field of template.fields) {
    const value = typeof field.default === 'function' ? field.default() : field.default;
    data[field.key] = value ?? (field.type === 'checkbox' ? false : '');
  }
  return data;
}

export function withDefaults(template, data) {
  return { ...defaultData(template), ...data };
}

export function summarize(template, data) {
  const keys = template.summaryKeys ?? template.fields.filter((f) => ['text', 'textarea'].includes(f.type)).map((f) => f.key);
  const parts = keys
    .map((key) => String(data[key] ?? '').split('\n')[0].trim())
    .filter(Boolean);
  return parts.slice(0, 3).join(' · ') || '(vide)';
}
