/* =============================================================
   pruefe-v05.mjs – Termin 05 im Browser: Bausteine byte, range und summe, Roboteraufgaben, Treppe und Stufenpyramide in 3D
   Aufruf:  node skripte/pruefe-v05.mjs [Ausgabeordner, Standard: dist] [--port 4505]   (erst bauen)
   Startet einen kleinen statischen Server, kein Emulator nötig. Chromium, 1440×900.
   Geprüft: Tastatur und aria-checked an den Bit-Schaltern, „Nächste Stelle“ achtmal, Stepper-Grenzen,
   „Bis zum Ende“ bei „Startwert fehlt“ mit NameError, beide summe-Bausteine laufen unabhängig.
   ============================================================= */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const PORT = args.includes('--port') ? Number(args.splice(args.indexOf('--port'), 2)[1]) : 0;
const WURZEL = path.resolve(HIER, '..', args[0] || 'dist');
const QUELLE = path.join(HIER, '..', 'inhalte', 'v05', 'labor');
if (!fs.existsSync(WURZEL)) { console.error('Ausgabeordner fehlt: ' + WURZEL); process.exit(2); }
const TYPEN = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.zip': 'application/zip', '.whl': 'application/zip', '.py': 'text/plain; charset=utf-8' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(WURZEL, p);
  if (!f.startsWith(WURZEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPEN[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const BASIS = 'http://127.0.0.1:' + server.address().port;

const ok = [], fehler = [];
function pruefe(b, text, info) {
  const z = text + (info !== undefined ? ' – ' + JSON.stringify(info) : '');
  (b ? ok : fehler).push(z);
  console.log((b ? '  ok      ' : '  FEHLER  ') + z);
}
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE', serviceWorkers: 'block' });
  const p = await ctx.newPage();
  const probleme = [];
  p.on('pageerror', (e) => probleme.push(String(e.message || e)));
  await p.goto(BASIS + '/lektionen/v05-zweiersystem-und-zaehlschleifen.html');
  await p.locator('[data-explorable="byte"] .v05-bit').first().waitFor({ timeout: 30000 });

  console.log('\n== byte');
  const byte = p.locator('[data-explorable="byte"]').first();
  const bits = byte.locator('.v05-bit');
  pruefe(await bits.count() === 8, 'acht Bit-Schalter');
  const erster = bits.first();
  pruefe(await erster.getAttribute('aria-label') === 'Stellenwert 128', 'Name ohne Zustand', await erster.getAttribute('aria-label'));
  await erster.focus();
  await p.keyboard.press('Space');
  pruefe(await erster.getAttribute('aria-checked') === 'true', 'Leertaste schaltet den linken Schalter an');
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter');
  pruefe(await bits.nth(1).getAttribute('aria-checked') === 'true', 'Tab und Eingabetaste schalten den zweiten Schalter an');
  pruefe((await byte.locator('.v05-gross').innerText()).trim() === '192', 'Zahl 128 + 64 = 192', await byte.locator('.v05-gross').innerText());
  await byte.getByRole('button', { name: 'Zahl eingeben' }).click();
  pruefe(await byte.getByRole('button', { name: 'Zahl eingeben' }).getAttribute('aria-pressed') === 'true', 'Betriebsart Zahl eingeben ist gedrückt');
  pruefe(await bits.first().getAttribute('aria-disabled') === 'true', 'in der Zahl-Betriebsart sind die Schalter gesperrt');
  await byte.locator('input[type="number"]').fill('45');
  const weiter = byte.getByRole('button', { name: 'Nächste Stelle' });
  let letzte = '';
  for (let i = 0; i < 8; i++) { await weiter.click({ force: true }); letzte = await byte.locator('.v05-byte').innerText(); }
  pruefe(letzte.replace(/\s+/g, '') === '00101101', 'nach achtmal „Nächste Stelle“ steht 0010 1101', letzte);
  pruefe(await weiter.getAttribute('aria-disabled') === 'true', '„Nächste Stelle“ ist am Ende gesperrt');
  await byte.locator('input[type="number"]').fill('300');
  pruefe(await byte.locator('input[type="number"]').getAttribute('aria-invalid') === 'true', '300 ist ungültig (aria-invalid)');

  console.log('\n== range');
  await p.goto(BASIS + '/lektionen/v05-labor.html#a-roboter');
  await p.locator('#a-roboter .k-kurz > summary').click();
  await p.locator('#a-roboter [data-explorable="range"] .b-stufe button').first().waitFor({ timeout: 30000 });
  const range = p.locator('[data-explorable="range"]');
  const druecke = async (name, mal) => { const b = range.getByRole('button', { name }); for (let i = 0; i < mal; i++) await b.click({ force: true }); return b; };
  const startMinus = await druecke('Start verkleinern', 6);
  pruefe(await startMinus.getAttribute('aria-disabled') === 'true' && (await range.locator('output').first().innerText()) === '0', 'Start geht nicht unter 0');
  const stoppPlus = await druecke('Stopp vergrößern', 12);
  pruefe(await stoppPlus.getAttribute('aria-disabled') === 'true' && (await range.locator('output').nth(1).innerText()) === '10', 'Stopp geht nicht über 10');
  await druecke('Stopp verkleinern', 10);
  const text = await range.innerText();
  pruefe(/Keine Zahl/.test(text), 'Stopp 0 und Start 0: keine Zahl, der Rumpf läuft nie');
  pruefe(/gleich beim ersten Mal nein/.test(text), 'Raute ohne unsinnige Zahlen');

  console.log('\n== summe');
  await p.goto(BASIS + '/lektionen/v05-labor.html#a-luecken');
  await p.locator('#a-luecken .k-kurz > summary').click();
  const a = p.locator('#a-luecken [data-explorable="summe"]'), b = p.locator('#a-pakete [data-explorable="summe"]');
  await a.locator('select').waitFor({ timeout: 30000 });
  await a.locator('select').selectOption('startfehlt');
  await a.getByRole('button', { name: 'Bis zum Ende' }).click();
  pruefe(/NameError: name 'summe' is not defined/.test(await a.innerText()), '„Startwert fehlt“ endet mit NameError');
  const feld = a.locator('input[type="number"]').first();
  await feld.fill('11');
  pruefe(await feld.getAttribute('aria-invalid') === 'true' && /0 bis 10, ganze Zahl/.test(await a.innerText()), '11 ist ungültig, die erlaubte Eingabe steht sichtbar da');
  await feld.blur();
  pruefe(await feld.inputValue() === '8', 'nach dem Verlassen steht der letzte gültige Wert wieder da', await feld.inputValue());
  await p.goto(BASIS + '/lektionen/v05-labor.html#a-pakete');
  await p.locator('#a-pakete .k-kurz > summary').click();
  await b.locator('select').waitFor({ timeout: 30000 });
  pruefe(await b.getByRole('switch').getAttribute('aria-checked') === 'true', '„Mitzählen“ ist im zweiten Baustein an');
  pruefe(!/NameError/.test(await b.innerText()), 'der zweite Baustein läuft unabhängig (kein NameError)');
  await b.getByRole('button', { name: 'Bis zum Ende' }).click();
  pruefe(/mindestens 8 Punkten: 3/.test(await b.innerText()), 'mit >= zählen drei Blätter', '');

  console.log('\n== Roboter und 3D');
  const aufgabe = (id) => p.locator(`.a-task[data-id="${id}"]`);
  const setze = (id, code) => p.evaluate(([i, c]) => window.KursEditor.setValue(document.querySelector(`.a-task[data-id="${i}"] textarea`), c), [id, code]);
  const fertig = (id) => p.waitForFunction((i) => { const b = [...document.querySelectorAll(`.a-task[data-id="${i}"] button`)].find((x) => x.textContent === 'Prüfen'); return b && !b.disabled; }, id, { timeout: 120000 });
  const ergebnis = (id) => aufgabe(id).locator('.a-results, .a-banner').first().innerText();
  const loesung = (name) => fs.readFileSync(path.join(QUELLE, name), 'utf8');
  for (const [id, station, lager] of [['r-1', 'a-roboter', 1], ['r-2', 'a-pakete', 2], ['d-1', 'a-treppe', 0], ['d-2', 'a-pyramide', 0]]) {
    await p.goto(BASIS + '/lektionen/v05-labor.html#' + station);
    await aufgabe(id).locator('.cm-editor').waitFor({ timeout: 30000 });
    if (lager) pruefe(await aufgabe(id).locator('svg.kr-bild .kr-figur').count() === 1, id + ': Lager ist vor dem ersten Lauf gezeichnet');
    if (id === 'r-1') {
      await aufgabe(id).getByRole('button', { name: 'Ausführen', exact: true }).click();
      await fertig(id);
      await p.waitForFunction(() => document.querySelector('.a-task[data-id="r-1"] .kr-status').textContent.includes('Schritt '), null, { timeout: 30000 });
      pruefe(true, 'r-1: die Vorlage fährt sofort');
    }
    if (id === 'd-1') {
      /* Zweimal ausführen: Die Teile aus dem ersten Lauf dürfen nicht stehen bleiben */
      const angabe = async () => { await aufgabe(id).getByRole('button', { name: 'Ausführen', exact: true }).click(); await fertig(id); await aufgabe(id).locator('.v3d__info').waitFor({ timeout: 30000 }); return aufgabe(id).locator('.v3d__info').innerText(); };
      const erst = await angabe(), dann = await angabe();
      pruefe(/145/.test(erst) && erst === dann && await aufgabe(id).locator('canvas:visible').count() === 1, 'd-1: zweimal Ausführen zeigt dieselbe Treppe', [erst, dann]);
      await aufgabe(id).getByRole('button', { name: 'Schritt für Schritt', exact: true }).click();
      const fenster = p.locator('dialog[open], [role="dialog"]').filter({ hasText: '3D-Welt' }).first();
      await fenster.waitFor({ timeout: 60000 });
      pruefe(/Noch gibt es kein Bauteil/.test(await fenster.innerText()), 'd-1: „Schritt für Schritt“ beginnt mit leerer 3D-Welt');
      await fenster.locator('input[type="range"]').evaluate((r) => { r.value = r.max; r.dispatchEvent(new Event('input', { bubbles: true })); });
      pruefe(await p.waitForFunction(() => ![...document.querySelectorAll('dialog[open], [role="dialog"]')].some((x) => /Noch gibt es kein Bauteil/.test(x.innerText)), null, { timeout: 10000 }).then(() => true, () => false), 'd-1: am Ende steht die Treppe in der 3D-Welt');
      await fenster.getByRole('button', { name: /Schließen/ }).click();
    }
    await aufgabe(id).getByRole('button', { name: 'Prüfen', exact: true }).click();
    await fertig(id);
    pruefe(!/(?:Alle \d+ Tests|Test) bestanden/.test(await ergebnis(id)), id + ': Vorlage besteht nicht');
    await setze(id, loesung(id + '.solution.py'));
    await aufgabe(id).getByRole('button', { name: 'Prüfen', exact: true }).click();
    await fertig(id);
    await p.waitForFunction((i) => /(?:Alle \d+ Tests|Test) bestanden/.test((document.querySelector(`.a-task[data-id="${i}"] .a-results, .a-task[data-id="${i}"] .a-banner`) || {}).textContent || ''), id, { timeout: 60000 }).catch(() => {});
    pruefe(/(?:Alle \d+ Tests|Test) bestanden/.test(await ergebnis(id)), id + ': Lösung besteht', (await ergebnis(id)).slice(0, 300));
  }

  pruefe(probleme.length === 0, 'keine Skriptfehler', probleme.slice(0, 3));
} finally { await browser.close(); server.close(); }
console.log(fehler.length ? `\n${fehler.length} von ${ok.length + fehler.length} Prüfungen fehlgeschlagen.` : `\n${ok.length} von ${ok.length} Prüfungen bestanden.`);
process.exit(fehler.length ? 1 : 0);
