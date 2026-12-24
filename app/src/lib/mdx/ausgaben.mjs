/* =============================================================
   ausgaben.mjs – vorab berechnete Ausgaben der Beispiele in Merken-Karten und Vorhersagen.
   Merken-Karten zeigen die Ausgabe sofort, ohne dass Python geladen wird; Vorhersagen halten damit nur den Platz frei.
   Die Werte stehen in ausgaben.json (Kennung aus Code und Eingaben -> Text; null: ändert sich bei jedem Lauf).
   Nach einer Änderung an einem Beispiel: node skripte/ausgaben-bauen.mjs (braucht Python 3).
   ============================================================= */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const AUSGABEN_DATEI = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ausgaben.json');
export const kennung = (code, eingaben = '') => crypto.createHash('sha256').update(code + '\0' + eingaben, 'utf8').digest('hex').slice(0, 16);

let werte = null;
/** Beispiele ohne gespeicherte Ausgabe: Kennung -> { code, eingaben } (für skripte/ausgaben-bauen.mjs und den Selbsttest) */
export const gefragt = new Map();

/** Ausgabe des Beispiels als Text; null, wenn es keine feste gibt */
export function ausgabeVon(code, eingaben = '') {
  if (!werte) werte = fs.existsSync(AUSGABEN_DATEI) ? JSON.parse(fs.readFileSync(AUSGABEN_DATEI, 'utf8')) : {};
  const k = kennung(code, eingaben);
  gefragt.set(k, { code, eingaben, da: k in werte });
  return werte[k] ?? null;
}
