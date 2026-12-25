/* =============================================================
   pruefe-v06.mjs – Termin 06 im Browser: Bausteine hexfarbe, xorschrift, sprung und doppelschleife, Roboteraufgaben, Leiter und Säulenhalle in 3D
   Aufruf:  node skripte/pruefe-v06.mjs [Ausgabeordner, Standard: dist] [--port 4506]   (erst bauen)
   Startet einen kleinen statischen Server, kein Emulator nötig. Chromium, 1440×900.
   Geprüft: Hex-Farbmischer (Regler, Zahlfeld, Farbcode eintippen, ungültige Eingabe, Farbe als Text), Sprünge, Schleife in Schleife
   (Schritt für Schritt, j beginnt wieder bei 1, Grenzen, Würfelmodus mit 6 Treffern), XOR-Geheimschrift (ELAAB, ?WZZY,
   noch einmal ergibt das Wort, Schlüssel 0, ungültiges Wort), Tastatur an den Schaltern, keine Skriptfehler.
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
const QUELLE = path.join(HIER, '..', 'inhalte', 'v06', 'labor');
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
  await p.goto(BASIS + '/lektionen/v06-hexadezimal-xor-und-schleifen.html');
  await p.locator('[data-explorable="hexfarbe"] .v06-regler').first().waitFor({ timeout: 30000 });

  console.log('\n== hexfarbe');
  const hex = p.locator('[data-explorable="hexfarbe"]');
  pruefe((await hex.locator('.v06-codegross').innerText()).trim() === '#E2001A', 'Start mit dem Rot der DHBW: #E2001A', await hex.locator('.v06-codegross').innerText());
  pruefe(/Rot 226, Grün 0, Blau 26/.test(await hex.innerText()), 'die Farbe steht auch als Text da');
  pruefe(/1110/.test(await hex.innerText()) && /0010/.test(await hex.innerText()), 'Vierergruppen 1110 und 0010 sind sichtbar');
  const rot = hex.locator('input[type="number"]').first();
  await rot.fill('255');
  await hex.locator('input[type="number"]').nth(1).fill('255');
  await hex.locator('input[type="number"]').nth(2).fill('255');
  pruefe((await hex.locator('.v06-codegross').innerText()).trim() === '#FFFFFF', '255, 255, 255 ergibt #FFFFFF', await hex.locator('.v06-codegross').innerText());
  pruefe(/Weiß/.test(await hex.innerText()), 'Weiß wird als Wort genannt');
  const code = hex.locator('input[type="text"]');
  await code.fill('00ff00');
  pruefe((await hex.locator('.v06-codegross').innerText()).trim() === '#00FF00', 'Eingabe 00ff00 (klein, ohne #) ergibt #00FF00');
  pruefe(/Rot 0, Grün 255, Blau 0/.test(await hex.innerText()) && /Reines Grün/.test(await hex.innerText()), 'Reines Grün als Text');
  pruefe(await hex.locator('input[type="number"]').nth(1).inputValue() === '255', 'das Zahlfeld Grün steht auf 255');
  await code.fill('#12');
  pruefe(await code.getAttribute('aria-invalid') === 'true' && /sechs Hex-Ziffern/.test(await hex.innerText()), 'zu kurzer Farbcode wird mit einem Satz abgelehnt');
  pruefe(await hex.locator('.v06-flaeche').getAttribute('aria-label') === 'Farbfläche: Rot 0, Grün 255, Blau 0', 'bei ungültiger Eingabe bleibt die letzte Farbe stehen');
  await hex.locator('input[type="range"]').first().focus();
  await p.keyboard.press('End');
  pruefe((await hex.locator('.v06-codegross').innerText()).trim() === '#FFFF00', 'Taste Ende am Rot-Regler ergibt #FFFF00', await hex.locator('.v06-codegross').innerText());

  console.log('\n== xorschrift');
  const xor = p.locator('[data-explorable="xorschrift"]');
  /* die Kette im Fuß ohne die Wörter, die nur vorgelesen werden: „HALLO → ELAAB → HALLO“ */
  const kette = () => xor.locator('.v06-kette').evaluate((k) => [...k.childNodes].filter((n) => !(n.classList && n.classList.contains('k-sr'))).map((n) => n.textContent).join(''));
  pruefe(await kette() === 'HALLO → ELAAB', 'HALLO mit 13 ergibt ELAAB', await kette());
  await xor.getByRole('button', { name: 'Noch einmal mit demselben Schlüssel' }).click();
  pruefe(await kette() === 'HALLO → ELAAB → HALLO', 'noch einmal mit demselben Schlüssel ergibt HALLO', await kette());
  const schl = xor.locator('input[type="number"]');
  await schl.fill('22');
  pruefe(await kette() === 'HALLO → ?WZZY', 'Schlüssel 22 ergibt ?WZZY', await kette());
  pruefe(/Für 30 gibt es keinen Buchstaben\. Er bleibt als Zahl stehen\./.test(await xor.innerText()), 'der Satz zur 30 steht da');
  await xor.getByRole('button', { name: 'Noch einmal mit demselben Schlüssel' }).click();
  pruefe(await kette() === 'HALLO → ?WZZY → HALLO', 'auch mit Fragezeichen kommt das Wort zurück', await kette());
  await schl.fill('0');
  pruefe(/Dieser Schlüssel ändert nichts\./.test(await xor.innerText()) && await kette() === 'HALLO → HALLO', 'Schlüssel 0 ändert nichts, mit Hinweis');
  const kipp = xor.locator('.v06-bit');
  pruefe(await kipp.count() === 5, 'fünf Kippschalter für den Schlüssel');
  await kipp.last().focus();
  await p.keyboard.press('Enter');
  pruefe(await kipp.last().getAttribute('aria-checked') === 'true' && await schl.inputValue() === '1', 'Eingabetaste am Schalter 1 ergibt Schlüssel 1', await schl.inputValue());
  const wortFeld = xor.locator('input[type="text"]');
  await wortFeld.fill('GRÖSSE');
  pruefe(await wortFeld.getAttribute('aria-invalid') === 'true' && /Umlaute und Zahlen gehen nicht/.test(await xor.innerText()), 'ein Wort mit Umlaut wird abgelehnt');
  await wortFeld.fill('zebra');
  pruefe((await kette()).startsWith('ZEBRA → '), 'Kleinbuchstaben werden zu Großbuchstaben', await kette());


  console.log('\n== sprung');
  await p.goto(BASIS + '/lektionen/v06-labor.html#t-3');
  await p.locator('#t-3 .k-kurz > summary').click();
  const sp = p.locator('[data-explorable="sprung"]');
  await sp.locator('.v06-sprung__feld').waitFor({ timeout: 30000 });
  pruefe(/range\(0, 11, 3\) ergibt 0, 3, 6, 9/.test(await sp.innerText()), 'Start: 0, 3, 6, 9');
  pruefe(await sp.locator('.v06-sprung__zelle').count() === 13 && await sp.locator('.is-dabei').count() === 4, '13 Zellen, 4 getroffen');
  const hoehe = async () => (await sp.boundingBox()).height;
  const h0 = await hoehe();
  const minus = sp.getByRole('button', { name: 'Schritt verkleinern' });
  for (let i = 0; i < 3; i++) await minus.click({ force: true });
  pruefe(/ValueError/.test(await sp.innerText()), 'Schritt 0 meldet ValueError');
  for (let i = 0; i < 3; i++) await minus.click({ force: true });
  pruefe(await minus.getAttribute('aria-disabled') === 'true' && /keine Zahl/.test(await sp.innerText()), 'Schritt −3 von 0 bis 11: keine Zahl, Untergrenze erreicht');
  pruefe(Math.abs(await hoehe() - h0) < 2, 'nichts springt beim Bedienen', [h0, await hoehe()]);
  const klein = await sp.locator('button').evaluateAll((l) => l.filter((b) => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length);
  pruefe(klein === 0, 'alle Knöpfe mindestens 44 px', klein);
  console.log('\n== doppelschleife');
  await p.goto(BASIS + '/lektionen/v06-labor.html#a-doppel');
  await p.locator('#a-doppel .k-kurz > summary').click();
  await p.locator('[data-explorable="doppelschleife"] .v06-raster').waitFor({ timeout: 30000 });
  const ds = p.locator('[data-explorable="doppelschleife"]');
  pruefe(/for i in range\(1, 4\):/.test(await ds.innerText()) && /for j in range\(1, 5\):/.test(await ds.innerText()), 'vorbelegt: range(1, 4) und range(1, 5)');
  pruefe(!/12 Durchl/.test(await ds.innerText()), 'am Anfang steht die Zahl der Durchläufe noch nicht da (Vermutung)');
  const schritt = ds.getByRole('button', { name: 'Ein Schritt' });
  for (let i = 0; i < 4; i++) await schritt.click();
  await schritt.click();
  pruefe(/j beginnt wieder bei 1/.test(await ds.locator('[role="status"]').innerText()), 'beim fünften Schritt beginnt j wieder bei 1', await ds.locator('[role="status"]').innerText());
  pruefe(await ds.locator('.v06-zelle.is-jetzt').count() === 1, 'genau eine Zelle ist die aktive');
  await ds.getByRole('button', { name: 'Bis zum Ende' }).click();
  pruefe(/3 mal 4 = 12/.test(await ds.innerText()), 'am Ende steht 3 mal 4 = 12 Durchläufe');
  pruefe(/Beide Schleifen sind zu Ende/.test(await ds.locator('[role="status"]').innerText()) && await schritt.getAttribute('aria-disabled') === 'true', '„Bis zum Ende“ beendet beide Schleifen, „Ein Schritt“ ist gesperrt');
  const plusI = ds.getByRole('button', { name: 'Grenze für i vergrößern' });
  for (let i = 0; i < 5; i++) await plusI.click({ force: true });
  pruefe(await plusI.getAttribute('aria-disabled') === 'true' && (await ds.locator('output').first().innerText()) === '6', 'Grenze für i geht nicht über 6');
  const wuerfel = ds.getByRole('switch');
  await wuerfel.focus();
  await p.keyboard.press('Space');
  pruefe(await wuerfel.getAttribute('aria-checked') === 'true', 'Leertaste schaltet den Würfelmodus an');
  pruefe(/for i in range\(1, 7\):/.test(await ds.innerText()) && /if i \+ j == 7:/.test(await ds.innerText()), 'Würfelmodus zeigt range(1, 7) und die if-Zeile');
  await ds.getByRole('button', { name: 'Bis zum Ende' }).click();
  pruefe(await ds.locator('.v06-zelle.is-treffer').count() === 6, 'sechs Zellen mit Summe 7 sind hervorgehoben', await ds.locator('.v06-zelle.is-treffer').count());
  pruefe(/Summe 7/.test(await ds.locator('.v06-zelle.is-treffer').first().innerText()), 'ein Treffer trägt das Wort „Summe 7“');
  pruefe(/Treffer bisher: 6/.test(await ds.innerText()), 'der Zähler steht auf 6');


  console.log('\n== Verfolgen, Roboter und 3D');
  const aufgabe = (id) => p.locator(`.a-task[data-id="${id}"]`);
  const setze = (id, code) => p.evaluate(([i, c]) => window.KursEditor.setValue(document.querySelector(`.a-task[data-id="${i}"] textarea`), c), [id, code]);
  const fertig = (id) => p.waitForFunction((i) => { const b = [...document.querySelectorAll(`.a-task[data-id="${i}"] button`)].find((x) => x.textContent === 'Prüfen'); return b && !b.disabled; }, id, { timeout: 120000 });
  const ergebnis = (id) => aufgabe(id).locator('.a-results, .a-banner').first().innerText();
  const loesung = (name) => fs.readFileSync(path.join(QUELLE, name), 'utf8');
  pruefe(await aufgabe('w-sitze').locator('input').count() > 0, 'w-sitze: der Ablauf ist bedienbar');
  for (const [id, station, lager] of [['tr-3', 't-3', 0], ['d-1', 'a-leiter', 0], ['d-2', 'a-halle', 0], ['rw-1', 'roboter-1', 2], ['rw-2', 'roboter-2', 4]]) {
    await p.goto(BASIS + '/lektionen/v06-labor.html#' + station);
    await aufgabe(id).locator('.cm-editor').waitFor({ timeout: 30000 });
    if (lager) pruefe(await aufgabe(id).locator('svg.kr-bild .kr-figur').count() === 1, id + ': Lager ist vor dem ersten Lauf gezeichnet');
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
