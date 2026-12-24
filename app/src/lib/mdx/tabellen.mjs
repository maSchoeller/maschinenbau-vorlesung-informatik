/* =============================================================
   tabellen.mjs – Zahlentabellen beim Bauen erkennen (DESIGN.md Regel 21).
   Stehen in einer .k-types nur kurze Zahlen oder Ziffern (Stellenwerte, Hex-Ziffern, Wahrheitstabellen), bekommt sie
   .k-ziffern: gleich breite Spalten in Schreibmaschinenschrift. In Zeilen aus lauter 0 und 1 ist jede 1 getönt (.is-an).
   .is-gr zieht eine senkrechte Linie: nach vier Bits oder vor der ersten Ergebnisspalte einer Wahrheitstabelle.
   ============================================================= */
import { hatKlasse, istElement, textVon } from './knoten.mjs';

const KURZ = /^(?:[\d−-]{1,4}|[0-9A-F]|[01]{4}|ja|nein)$/;
const BIT = /^[01]$/;
const text = (z) => textVon(z).trim();
const plus = (z, klasse) => { z.attrs.class = `${z.attrs.class || ''} ${klasse}`.trim(); };

function zeilen(k, ziel = []) {
  for (const x of k.kinder || []) {
    if (istElement(x, 'tr')) ziel.push(x.kinder.filter((z) => istElement(z, 'td') || istElement(z, 'th')));
    else if (istElement(x)) zeilen(x, ziel);
  }
  return ziel;
}

function tabelle(t) {
  const [kopf, ...rumpf] = zeilen(t);
  if (!kopf || kopf.length < 3 || !rumpf.length || rumpf.some((r) => r.length !== kopf.length)) return;
  const mitName = istElement(rumpf[0][0], 'th');
  const werte = rumpf.map((r) => (mitName ? r.slice(1) : r));
  if (!werte.every((r) => r.every((z) => KURZ.test(text(z))))) return;
  const wahrheit = !mitName && werte.every((r) => r.every((z) => BIT.test(text(z))));
  const koepfe = kopf.map(text);
  if (!wahrheit && koepfe.slice(mitName ? 1 : 0).some((s) => s.length > 4)) return;
  plus(t, 'k-ziffern');
  for (const r of werte) if (r.every((z) => BIT.test(text(z)))) r.filter((z) => text(z) === '1').forEach((z) => plus(z, 'is-an'));
  const linie = wahrheit ? koepfe.findIndex((s, i) => i > 0 && !/^[A-D]$/.test(s)) : koepfe.slice(1).join() === '128,64,32,16,8,4,2,1' ? 5 : -1;
  if (linie > 0) for (const r of [kopf, ...rumpf]) plus(r[linie], 'is-gr');
}

export function zifferntabellen(k) {
  if (Array.isArray(k)) { k.forEach(zifferntabellen); return k; }
  if (!istElement(k)) return k;
  if (hatKlasse(k, 'k-types')) tabelle(k); else k.kinder.forEach(zifferntabellen);
  return k;
}
