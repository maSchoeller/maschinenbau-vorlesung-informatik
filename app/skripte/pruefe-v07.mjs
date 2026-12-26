/* =============================================================
   pruefe-v07.mjs – Termin 07 im Browser: Bausteine kreis, maschine und lupe, Roboteraufgaben und Aufgaben
   Aufruf:  node skripte/pruefe-v07.mjs [Ausgabeordner, Standard: dist] [--port 4507]   (erst bauen)
   Startet einen kleinen statischen Server, kein Emulator nötig. Chromium, 1440×900.
   Geprüft: Zahlenkreis und Kommazahl-Lupe (Theorie), Funktionsmaschine in beiden Zuschnitten (in „Kurz erklärt“),
   beide 3D-Aufgaben, je Aufgabe Vorlage (scheitert) und Lösung (besteht), Fehlerbilder der
   neuen Aufgaben, der Lückentext mit print statt return, die Verfolge-Übung u-komma und keine Skriptfehler.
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
const QUELLE = path.join(HIER, '..', 'inhalte', 'v07', 'labor');
if (!fs.existsSync(WURZEL)) { console.error('Ausgabeordner fehlt: ' + WURZEL); process.exit(2); }
const SEITEN = path.join(WURZEL, 'lektionen');
const seite = fs.existsSync(SEITEN) ? fs.readdirSync(SEITEN).find((n) => /^v07-.*\.html$/.test(n) && !/labor/.test(n)) : null;
if (!seite) { console.error('Theorieseite von Termin 07 nicht gefunden in ' + SEITEN); process.exit(2); }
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
const M = '−';
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE', serviceWorkers: 'block' });
  const p = await ctx.newPage();
  const probleme = [];
  p.on('pageerror', (e) => probleme.push(String(e.message || e)));
  await p.goto(BASIS + '/lektionen/' + seite);
  await p.locator('[data-explorable="kreis"] .v07-zahl').waitFor({ timeout: 30000 });

  console.log('\n== kreis');
  const k = p.locator('[data-explorable="kreis"]');
  const zahl = k.locator('.v07-zahl'), bits = k.locator('.v07-bits');
  const text = async (l) => (await l.innerText()).trim();
  pruefe(await text(zahl) === '250' && await text(bits) === '1111 1010', 'Start bei 250 mit den Bits 1111 1010', [await text(zahl), await text(bits)]);
  pruefe(!/Überlauf|Python rechnet/.test(await k.innerText()), 'im Ausgangszustand steht keine Lösung (kein Überlauf)');
  pruefe(await k.locator('.v07-ueber').isHidden(), 'der Kasten für den Überlauf ist verborgen');
  pruefe(await k.locator('svg').getAttribute('aria-label') !== null, 'der Kreis hat einen Text für Screenreader');
  pruefe(!(await k.locator('svg').innerHTML()).includes('v07-ring--neg'), 'ohne Vorzeichen gibt es keine negative Hälfte');
  const plus = k.getByRole('button', { name: 'Plus 1' }), minus = k.getByRole('button', { name: 'Minus 1' });
  for (let i = 0; i < 5; i++) await plus.click();
  pruefe(await text(zahl) === '255' && await text(bits) === '1111 1111', 'nach fünfmal +1 steht der Zähler auf 255', await text(zahl));
  pruefe(await k.locator('.v07-ueber').isHidden(), 'bei 255 ist noch kein Überlauf');
  await plus.click();
  pruefe(await text(zahl) === '0', 'nach 255 + 1 zeigt der Zähler 0', await text(zahl));
  pruefe(/Überlauf: 255 \+ 1 ergibt 0/.test(await k.innerText()) && /Der Platz reicht nicht/.test(await k.innerText()) && !/256/.test(await k.innerText()), 'Überlauf erscheint erst jetzt, die Zahl 256 steht nirgends');
  pruefe(!/[–—]/.test(await k.innerText()), 'kein Gedankenstrich im Baustein');
  await minus.click();
  pruefe(await text(zahl) === '255' && /Überlauf: 0 − 1 ergibt 255/.test(await k.innerText()) && /Der Platz reicht nicht/.test(await k.innerText()), 'nach 0 − 1 steht 255, der Überlauf nach unten wird gemeldet', await text(zahl));
  /* Start setzen */
  const start = k.locator('input[type="text"]');
  await start.fill('300');
  await k.getByRole('button', { name: 'Start setzen' }).click();
  pruefe(await start.getAttribute('aria-invalid') === 'true' && /Der Zähler zeigt nur Zahlen von 0 bis 255\./.test(await k.innerText()), '300 wird abgelehnt, mit Satz');
  pruefe(await text(zahl) === '255', 'bei ungültigem Start bleibt der Zähler stehen');
  await start.fill('128');
  await p.keyboard.press('Enter');
  pruefe(await text(zahl) === '128' && await text(bits) === '1000 0000', 'Eingabetaste im Feld setzt den Start: 128 ist 1000 0000');
  /* mit Vorzeichen */
  const vz = k.getByRole('switch');
  pruefe(await vz.getAttribute('aria-checked') === 'false', 'der Schalter „Mit Vorzeichen“ ist aus');
  await vz.focus();
  await p.keyboard.press('Space');
  pruefe(await vz.getAttribute('aria-checked') === 'true', 'Leertaste schaltet auf „mit Vorzeichen“');
  pruefe(await text(zahl) === M + '128' && await text(bits) === '1000 0000', 'dieselben Bits 1000 0000 sind jetzt −128', await text(zahl));
  pruefe(/Dieselben Bits 1000 0000, andere Lesart: eben noch 128, jetzt −128\./.test(await k.innerText()), 'der Satz zur anderen Lesart steht da');
  pruefe((await k.locator('svg').innerHTML()).includes('v07-ring--neg') && /negativ/.test(await k.locator('svg').innerHTML()), 'die negative Hälfte trägt auch das Wort „negativ“');
  await start.fill('127');
  await k.getByRole('button', { name: 'Start setzen' }).click();
  pruefe(await text(zahl) === '127' && await text(bits) === '0111 1111', '127 ist 0111 1111');
  pruefe(await k.locator('.v07-ueber').isHidden(), 'vor dem Schritt über 127 steht kein Überlauf da');
  await plus.click();
  pruefe(await text(zahl) === M + '128', 'mit Vorzeichen: nach 127 + 1 steht −128', await text(zahl));
  pruefe(/Überlauf: 127 \+ 1 ergibt −128/.test(await k.innerText()) && /Der Platz reicht nicht/.test(await k.innerText()), 'Überlauf: 127 + 1 ergibt −128');
  await start.fill('-1');
  await k.getByRole('button', { name: 'Start setzen' }).click();
  pruefe(await text(zahl) === M + '1' && await text(bits) === '1111 1111', '−1 ist 1111 1111');
  await start.fill('128');
  await k.getByRole('button', { name: 'Start setzen' }).click();
  pruefe(await start.getAttribute('aria-invalid') === 'true' && /von −128 bis 127/.test(await k.innerText()), 'mit Vorzeichen ist 128 als Start nicht erlaubt');
  /* 4 Bit */
  await k.getByRole('button', { name: '4 Bit' }).click();
  pruefe(await k.getByRole('button', { name: '4 Bit' }).getAttribute('aria-pressed') === 'true', '4 Bit ist gewählt');
  pruefe(await vz.getAttribute('aria-checked') === 'false' && await vz.getAttribute('aria-disabled') === 'true', 'mit 4 Bit ist „mit Vorzeichen“ aus und gesperrt');
  pruefe(/nur bei 8 Bit/.test(await k.innerText()), 'ein Satz sagt, warum der Schalter gesperrt ist');
  pruefe(await text(zahl) === '13' && await text(bits) === '1101', '4 Bit starten bei 13 mit 1101');
  await vz.click({ force: true });
  pruefe(await vz.getAttribute('aria-checked') === 'false', 'ein Klick auf den gesperrten Schalter ändert nichts');
  await plus.click(); await plus.click(); await plus.click();
  pruefe(await text(zahl) === '0' && /Überlauf: 15 \+ 1 ergibt 0/.test(await k.innerText()) && /Der Platz reicht nicht/.test(await k.innerText()), 'mit 4 Bit: 15 + 1 ergibt 0');
  await k.getByRole('button', { name: '4 Bit' }).focus();
  await p.keyboard.press('ArrowRight');
  pruefe(await k.getByRole('button', { name: '8 Bit' }).getAttribute('aria-pressed') === 'true', 'Pfeiltaste wechselt zu 8 Bit');
  pruefe(await text(zahl) === '250', 'beim Wechsel beginnt der Zähler wieder bei 250');
  pruefe(await k.locator('.v07-ueber').isHidden(), 'der Überlauf-Kasten verschwindet beim Wechsel');
  pruefe((await k.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');

  console.log('\n== lupe');
  const l = p.locator('[data-explorable="lupe"]');
  pruefe(!/0\.30000000000000004|nicht genau/.test(await l.innerText()), 'im Ausgangszustand steht kein Ergebnis und keine Lösung');
  pruefe(/Noch nicht gerechnet/.test(await l.innerText()), 'ein Satz sagt, dass noch nicht gerechnet wurde');
  pruefe(/Python zeigt: \?/.test(await l.locator('.v07-erg').innerText()), 'der Ergebniskasten zeigt nur Fragezeichen');
  const sel = l.locator('select');
  pruefe(await sel.nth(0).inputValue() === '10' && await sel.nth(1).inputValue() === '20', 'vorbelegt sind 0.1 und 0.2');
  await l.getByRole('button', { name: 'Addieren', exact: true }).click();
  pruefe(/Python zeigt: 0\.30000000000000004/.test(await l.innerText()), 'Python zeigt 0.30000000000000004');
  pruefe(/Mit 20 Nachkommastellen: 0\.30000000000000004441/.test(await l.innerText()), 'mit 20 Nachkommastellen 0.30000000000000004441');
  pruefe(/nicht genau/.test(await l.locator('.v07-ampel').innerText()), 'die Ampel sagt „nicht genau“ (als Wort)');
  pruefe(/0\.1 \+ 0\.2 == 0\.3 ergibt False/.test(await l.innerText()), '0.1 + 0.2 == 0.3 ergibt False');
  pruefe(/round\(0\.1 \+ 0\.2, 2\) == 0\.3 ergibt True/.test(await l.innerText()), 'mit round(…, 2) ergibt der Vergleich True');
  await sel.nth(0).selectOption('50');
  pruefe(/Python zeigt: \?/.test(await l.locator('.v07-erg').innerText()) && /Noch nicht gerechnet/.test(await l.innerText()), 'eine neue Zahl räumt das Ergebnis weg, die Vermutung kommt wieder zuerst');
  await sel.nth(1).selectOption('25');
  await l.getByRole('button', { name: 'Addieren', exact: true }).click();
  pruefe(/Python zeigt: 0\.75/.test(await l.innerText()) && /genau/.test(await l.locator('.v07-ampel').innerText()) && !/nicht genau/.test(await l.locator('.v07-ampel').innerText()), '0.5 + 0.25 zeigt 0.75, Ampel „genau“');
  pruefe(/0\.5 \+ 0\.25 == 0\.75 ergibt True/.test(await l.innerText()), '0.5 + 0.25 == 0.75 ergibt True');
  /* Teil 2 */
  await l.getByRole('button', { name: 'Zehnmal 0.1 aufsummieren' }).click();
  pruefe(!/0\.9999999999999999/.test(await l.innerText()), 'vor den Schritten steht 0.9999999999999999 nirgends');
  const leinzel = l.getByRole('button', { name: 'Ein Schritt' });
  for (let i = 0; i < 3; i++) await leinzel.click();
  pruefe(/0\.30000000000000004/.test(await l.locator('.v07-tabelle').innerText()), 'nach drei Schritten steht in der Tabelle 0.30000000000000004');
  for (let i = 0; i < 7; i++) await leinzel.click();
  pruefe(/0\.9999999999999999/.test(await l.locator('.v07-tabelle').innerText()) && /Nach zehnmal 0\.1 steht dort nicht 1\.0\./.test(await l.innerText()), 'nach zehn Schritten steht dort 0.9999999999999999');
  await leinzel.click();
  pruefe(/1\.0999999999999999/.test(await l.locator('.v07-tabelle').innerText()), 'der elfte Schritt zeigt 1.0999999999999999');
  pruefe(await leinzel.getAttribute('aria-disabled') === 'true', 'danach ist „Ein Schritt“ gesperrt');
  const jas = await l.locator('.v07-tabelle tbody tr td:last-child').allInnerTexts();
  pruefe(jas.length === 11 && jas.every((t) => t.trim() === 'ja'), 'bei jedem Schritt ist x != 1.0 mit „ja“ beantwortet', jas.length);
  pruefe(!/[–—]/.test(await l.innerText()), 'kein Gedankenstrich im Baustein');

  console.log('\n== maschine');
  await p.goto(BASIS + '/lektionen/v07-labor.html#a-gehe');
  await p.locator('#a-gehe .k-kurz > summary').click();
  const g = p.locator('#a-gehe [data-explorable="maschine"]');
  const einerG = g.getByRole('button', { name: 'Ein Schritt' });
  await einerG.waitFor({ timeout: 30000 });
  pruefe(await g.getByRole('group', { name: 'Funktion' }).count() === 0 && await g.getByRole('switch').count() === 0, 'Parameter: nur begruessen, ohne Auswahl und Schalter');
  for (let i = 0; i < 6; i++) await einerG.click();
  pruefe(/Hallo Lea\s+Hallo Tom/.test(await g.locator('.v07-ausgabe').innerText()), 'nach sechs Schritten stehen beide Grüße da');
  await p.goto(BASIS + '/lektionen/v07-labor.html#a-luecken');
  await p.locator('#a-luecken .k-kurz > summary').click();
  const m = p.locator('#a-luecken [data-explorable="maschine"]');
  const einer = m.getByRole('button', { name: 'Ein Schritt' });
  await einer.waitFor({ timeout: 30000 });
  pruefe(await m.getByRole('group', { name: 'Funktion' }).getByRole('button').count() === 2 && /def quadrat\(x\):/.test(await m.innerText()), 'return: quadrat und doppelt zur Wahl');
  const sw = m.getByRole('switch');
  await sw.focus();
  await p.keyboard.press('Enter');
  for (let i = 0; i < 6; i++) await einer.click();
  pruefe((await m.locator('td').allInnerTexts()).map((t) => t.trim()).join('|') === '4|None' && /16\s+None/.test(await m.locator('.v07-ausgabe').innerText()), 'print statt return: ergebnis ist None');
  await sw.click();
  for (let i = 0; i < 6; i++) await einer.click();
  pruefe((await m.locator('td').allInnerTexts()).map((t) => t.trim()).join('|') === '4|16', 'mit return steht 16 in ergebnis');

  console.log('\n== Aufgaben');
  const aufgabe = (id) => p.locator(`.a-task[data-id="${id}"]`);
  const setze = (id, code) => p.evaluate(([i, c]) => window.KursEditor.setValue(document.querySelector(`.a-task[data-id="${i}"] textarea`), c), [id, code]);
  const fertig = (id) => p.waitForFunction((i) => { const b = [...document.querySelectorAll(`.a-task[data-id="${i}"] button`)].find((x) => x.textContent === 'Prüfen'); return b && !b.disabled; }, id, { timeout: 120000 });
  const ergebnis = async (id) => aufgabe(id).locator('.a-results, .a-banner').first().innerText().catch(() => '');
  const pruefen = async (id) => { await aufgabe(id).getByRole('button', { name: 'Prüfen', exact: true }).click(); await p.waitForTimeout(200); await fertig(id); await p.waitForTimeout(300); return ergebnis(id); };
  const besteht = (t) => /(?:Alle \d+ Tests|Test) bestanden/.test(t);
  const loesung = (name) => fs.readFileSync(path.join(QUELLE, name), 'utf8');
  for (const [id, station, lager, falsch] of [['r-1', 'a-dreh', true, [1, 2, 3]], ['r-2', 'a-gehe', true, [1, 2, 3]], ['d-1', 'a-tisch', false, [4]], ['p-1', 'a-angebot', false, [2, 5]], ['d-2', 'a-hantel', false, [1, 5]], ['tr-8', 't-7', false, [2, 5]]]) {
    await p.goto(BASIS + '/lektionen/v07-labor.html#' + station);
    await aufgabe(id).locator('.cm-editor').waitFor({ timeout: 30000 });
    if (lager) pruefe(await aufgabe(id).locator('svg.kr-bild .kr-figur').count() === 1, id + ': Lager ist vor dem ersten Lauf gezeichnet');
    const v = await pruefen(id);
    pruefe(!besteht(v), id + ': Vorlage besteht nicht');
    await setze(id, loesung(id + '.solution.py'));
    const l = await pruefen(id);
    pruefe(besteht(l), id + ': Lösung besteht', l.slice(0, 300));
    for (const nr of falsch) {
      await setze(id, loesung(`${id}.falsch-${nr}.py`));
      const f = await pruefen(id);
      pruefe(!besteht(f) && f.length > 0, `${id}: falsch-${nr} fällt durch`, f.replace(/\s+/g, ' ').slice(0, 160));
    }
  }

  console.log('\n== Lückentext');
  for (const [zweite, soll] of [['return', true], ['print', false]]) {
    await p.goto(BASIS + '/lektionen/v07-labor.html#a-luecken');
    await aufgabe('w-luecken').locator('input.a-gap__in, .a-gap input').first().waitFor({ timeout: 30000 });
    const felder = aufgabe('w-luecken').locator('input.a-gap__in, .a-gap input');
    const werte = ['def', zweite, 'addiere', 'stand'];
    pruefe(await felder.count() === 4, 'vier Lücken', await felder.count());
    for (let i = 0; i < 4; i++) await felder.nth(i).fill(werte[i]);
    const t = await pruefen('w-luecken');
    pruefe(besteht(t) === soll, `Lückentext mit „${zweite}“ ${soll ? 'besteht' : 'fällt durch'}`, t.replace(/\s+/g, ' ').slice(0, 200));
  }

  console.log('\n== 3D');
  for (const [id, station] of [['d-1', 'a-tisch'], ['d-2', 'a-hantel']]) {
    await p.goto(BASIS + '/lektionen/v07-labor.html#' + station);
    await aufgabe(id).locator('.cm-editor').waitFor({ timeout: 30000 });
    await setze(id, loesung(id + '.solution.py'));
    await aufgabe(id).getByRole('button', { name: 'Ausführen', exact: true }).click();
    if (id === 'd-2') { await aufgabe(id).locator('input:visible').first().waitFor({ timeout: 60000 }); await p.keyboard.type('60'); await p.keyboard.press('Enter'); }
    await fertig(id);
    await aufgabe(id).locator('.v3d__info').waitFor({ timeout: 60000 });
    await aufgabe(id).locator('canvas:visible').first().waitFor({ timeout: 30000 }).catch(() => {});
    const flaechen = await aufgabe(id).locator('canvas:visible').count();
    pruefe(flaechen === 1, id + ': die Lösung zeigt ein Bauteil', [flaechen, await aufgabe(id).locator('.v3d__info').innerText()]);
  }

  pruefe(probleme.length === 0, 'keine Skriptfehler', probleme.slice(0, 3));
} finally { await browser.close(); server.close(); }
console.log(fehler.length ? `\n${fehler.length} von ${ok.length + fehler.length} Prüfungen fehlgeschlagen.` : `\n${ok.length} von ${ok.length} Prüfungen bestanden.`);
process.exit(fehler.length ? 1 : 0);
