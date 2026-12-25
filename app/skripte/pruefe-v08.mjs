/* =============================================================
   pruefe-v08.mjs – Termin 08 im Browser: Bausteine lesarten, umwandler, raeume, kette, Roboteraufgabe, Schraube in 3D
   Aufruf:  node skripte/pruefe-v08.mjs [Ausgabeordner, Standard: dist] [--port 4508]   (erst bauen)
   Startet einen kleinen statischen Server, kein Emulator nötig. Chromium, 1440×900.
   Geprüft: Bit-Schalter mit Tastatur, vier Lesarten; Umwandler; Zwei Räume; Aufrufkette; für jede Code-Aufgabe
   besteht die Vorlage nicht und die Lösung besteht; keine Skriptfehler.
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
const QUELLE = path.join(HIER, '..', 'inhalte', 'v08', 'labor');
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
  const LABOR = BASIS + '/lektionen/v08-labor.html';
  const oeffne = async (station) => { await p.goto(LABOR + '#' + station); await p.reload(); };

  console.log('\n== lesarten');
  await p.goto(BASIS + '/lektionen/v08-text-namen-und-funktionen.html');
  const les = p.locator('[data-explorable="lesarten"]');
  await les.locator('.v08-bit').first().waitFor({ timeout: 30000 });
  const bits = les.locator('.v08-bit');
  const werte = async () => (await les.locator('.v08-art__wert').allInnerTexts()).map((x) => x.trim());
  pruefe(await bits.count() === 8, 'acht Schalter');
  pruefe((await bits.evaluateAll((l) => l.every((b) => b.getBoundingClientRect().width >= 44 && b.getBoundingClientRect().height >= 44))), 'jeder Schalter mindestens 44 px');
  pruefe(JSON.stringify(await werte()) === JSON.stringify(['65', '65', '65', 'A']), 'Start 0100 0001: 65, 65, 65, A', await werte());
  const hoehe = (await les.boundingBox()).height;
  await bits.first().focus(); await p.keyboard.press('Space');
  pruefe(await bits.first().getAttribute('aria-checked') === 'true', 'Leertaste schaltet den linken Schalter');
  pruefe(JSON.stringify(await werte()) === JSON.stringify(['193', '-63', '193', 'keins']), '1100 0001: 193, -63, 193, keins', await werte());
  pruefe((await les.boundingBox()).height === hoehe, 'beim Schalten springt nichts');
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter');
  pruefe(await bits.nth(1).getAttribute('aria-checked') === 'false', 'Tab und Eingabetaste schalten den zweiten Schalter');

  const text = async (l) => (await l.innerText()).trim();
  const kasten = async (b) => (await b.locator('.v08-kasten').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());

  console.log('\n== umwandler');
  await oeffne('a-zahltext');
  await p.locator('[data-explorable="umwandler"] .b-seg').first().waitFor({ timeout: 30000 });
  const u = p.locator('[data-explorable="umwandler"]');
  const nichts = async () => (await u.locator('.k-karte__sag').innerText()).trim() === 'Noch nichts ausgeführt. Vermute, wähle und drück auf Ausführen.';
  const tab = (n) => u.getByRole('group', { name: 'Versuch' }).getByRole('button', { name: n }).click();
  pruefe(await nichts(), 'im Ausgangszustand steht der Satz „Noch nichts ausgeführt“');
  await tab('Zusammenrechnen');
  pruefe(await nichts(), 'auch der zweite Versuch steht am Anfang');
  await tab('Umwandeln');
  pruefe(await u.locator('.v08-ausgabe.is-leer').count() === 2, 'beide Ausgaben sind leer');
  pruefe(!/TypeError|Als Wert geschrieben: [^?]/.test(await u.innerText()), 'im Ausgangszustand steht keine Ausgabe, kein Typ und keine Meldung');
  const los = u.getByRole('button', { name: 'Ausführen' });
  /* Teil 1 */
  await u.getByRole('group', { name: 'Wert' }).getByRole('button', { name: '3.7' }).click();
  await u.getByRole('group', { name: 'Funktion' }).getByRole('button', { name: 'int' }).click();
  pruefe(await u.locator('.v08-ausgabe.is-leer').count() === 2, 'nach der Wahl, vor dem Ausführen, steht noch kein Ergebnis da');
  await los.click();
  const e1 = u.locator('.v08-sicht').first(), aus1 = e1.locator('.v08-ausgabe'), typ1 = e1.locator('.b-wert strong');
  pruefe(/print\(int\(3\.7\)\)/.test(await text(e1)) && await text(aus1) === '3' && await text(typ1) === 'int', 'int(3.7) ergibt 3 vom Typ int', await text(e1));
  await u.getByRole('group', { name: 'Funktion' }).getByRole('button', { name: 'float' }).click();
  pruefe(await aus1.getAttribute('class').then((c) => /is-leer/.test(c)) && await text(typ1) === '?', 'eine neue Wahl räumt das Ergebnis weg');
  await u.getByRole('group', { name: 'Wert' }).getByRole('button', { name: '5', exact: true }).click();
  await los.click();
  pruefe(await text(aus1) === '5.0' && await text(typ1) === 'float', 'float(5) ergibt 5.0');
  await u.getByRole('group', { name: 'Funktion' }).getByRole('button', { name: 'str' }).click();
  await los.click();
  pruefe(await text(typ1) === 'str' && /Als Wert geschrieben: '5'/.test(await text(e1)), "str(5) hat den Typ str und steht als '5' da", await text(e1));
  /* Tastatur */
  const fg = u.getByRole('group', { name: 'Funktion' });
  await fg.getByRole('button', { name: 'str' }).focus();
  await p.keyboard.press('ArrowLeft');
  pruefe(await fg.getByRole('button', { name: 'float' }).getAttribute('aria-pressed') === 'true', 'die Pfeiltaste wechselt die Funktion');
  /* Teil 2 */
  const a = u.getByRole('group', { name: 'Erste Zahl' }), b = u.getByRole('group', { name: 'Zweite Zahl' });
  const e2 = u.locator('.v08-sicht').nth(1);
  await tab('Zusammenrechnen');
  await los.click();
  pruefe(/print\(5 \+ 3\)/.test(await text(e2)) && await text(e2.locator('.v08-ausgabe')) === '8', '5 + 3 ergibt 8');
  await a.getByRole('button', { name: '"5"' }).click(); await b.getByRole('button', { name: '"3"' }).click();
  await los.click();
  pruefe(await text(e2.locator('.v08-ausgabe')) === '53', '"5" + "3" ergibt 53', await text(e2));
  await b.getByRole('button', { name: '3', exact: true }).click();
  await los.click();
  pruefe(/TypeError: can only concatenate str \(not "int"\) to str/.test(await text(e2)) && /Das Programm bricht in dieser Zeile ab\./.test(await text(u.locator('.k-karte__sag'))), '"5" + 3 meldet den TypeError, mit Satz');
  await a.getByRole('button', { name: '5', exact: true }).click(); await b.getByRole('button', { name: '"3"' }).click();
  await los.click();
  pruefe(/TypeError: unsupported operand type\(s\) for \+: 'int' and 'str'/.test(await text(e2)), '5 + "3" meldet die andere Zeile');
  pruefe(!/[–—]/.test(await u.innerText()), 'kein Gedankenstrich im Baustein');

  console.log('\n== raeume');
  await oeffne('a-namen');
  await p.locator('[data-explorable="raeume"] .b-seg').first().waitFor({ timeout: 30000 });
  const r = p.locator('[data-explorable="raeume"]');
  const rEin = r.getByRole('button', { name: 'Ein Schritt' }), rVorn = r.getByRole('button', { name: 'Von vorn' });
  const rAus = r.locator('.v08-ausgabe');
  pruefe(/def quadrat\(x\):/.test(await r.innerText()) && /print\(ergebnis\)/.test(await r.innerText()), 'vorbelegt ist Programm A');
  pruefe((await kasten(r)).length === 0 && /Hier erscheint die Ausgabe/.test(await text(rAus)) && await r.locator('.v08-meldung').isHidden(), 'im Ausgangszustand gibt es keine Kästen, keine Ausgabe und keine Meldung');
  pruefe(!/NameError|16/.test(await r.innerText()), 'im Ausgangszustand steht weder NameError noch die 16');
  pruefe(await rVorn.getAttribute('aria-disabled') === 'true', '„Von vorn“ ist am Anfang gesperrt');
  await rEin.click(); await rEin.click();
  pruefe(JSON.stringify(await kasten(r)) === JSON.stringify(['Hauptprogramm keine Namen', 'quadrat (läuft gerade) x = 4']), 'beim Aufruf entsteht der Kasten quadrat mit x = 4', await kasten(r));
  await rEin.click();
  pruefe((await kasten(r))[1].includes('ergebnis = 16'), 'ergebnis steht im Kasten der Funktion');
  await rEin.click();
  pruefe((await kasten(r)).length === 1 && /Rückgabewert unterwegs: 16/.test(await r.innerText()), 'nach return ist der Kasten weg, der Wert 16 ist unterwegs');
  await rEin.click(); await rEin.click();
  pruefe(/^16$/.test(await text(rAus)) && (await kasten(r))[0].includes('zahl = 16') && !(await kasten(r))[0].includes('ergebnis'), 'zahl ist 16, print zeigt 16, im Hauptkasten steht kein ergebnis');
  pruefe(await r.locator('.v08-meldung').isHidden(), 'die Meldung kommt erst im letzten Schritt');
  await rEin.click();
  pruefe(/NameError: name 'ergebnis' is not defined/.test(await text(r.locator('.v08-meldung'))), 'im letzten Schritt steht der NameError wörtlich');
  pruefe(await rEin.getAttribute('aria-disabled') === 'true', 'am Ende ist „Ein Schritt“ gesperrt');
  await rVorn.click();
  pruefe((await kasten(r)).length === 0 && await r.locator('.v08-meldung').isHidden(), '„Von vorn“ räumt Kästen und Meldung weg');
  await r.getByRole('button', { name: 'Programm B' }).click();
  pruefe(/def verdoppeln\(x\):/.test(await r.innerText()) && (await kasten(r)).length === 0, 'Programm B beginnt leer');
  for (let i = 0; i < 4; i++) await rEin.click();
  pruefe(JSON.stringify(await kasten(r)) === JSON.stringify(['Hauptprogramm x = 5', 'verdoppeln (läuft gerade) x = 10']), 'zwei Plätze: draußen x = 5, in der Funktion x = 10', await kasten(r));
  await rEin.click();
  pruefe((await kasten(r)).length === 1 && /Rückgabewert unterwegs: 10/.test(await r.innerText()), 'nach return ist der Kasten von verdoppeln weg');
  await rEin.click(); await rEin.click(); await rEin.click();
  pruefe(/^5\s+10$/.test(await text(rAus)), 'die Ausgabe zeigt 5 und 10', await text(rAus));
  pruefe(await r.locator('.v08-meldung').isHidden(), 'Programm B hat keine Meldung');
  await r.getByRole('button', { name: 'Programm B' }).focus();
  await p.keyboard.press('ArrowLeft');
  pruefe(await r.getByRole('button', { name: 'Programm A' }).getAttribute('aria-pressed') === 'true' && (await kasten(r)).length === 0, 'Pfeiltaste wechselt zu Programm A und setzt zurück');
  pruefe((await r.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');
  pruefe(!/[–—]/.test(await r.innerText()), 'kein Gedankenstrich im Baustein');

  console.log('\n== kette');
  await oeffne('a-rest');
  await p.locator('[data-explorable="kette"] .b-seg').first().waitFor({ timeout: 30000 });
  const k = p.locator('[data-explorable="kette"]');
  const kEin = k.getByRole('button', { name: 'Ein Schritt' });
  pruefe(/print\(sieger\(7\)\)/.test(await k.innerText()), 'vorbelegt ist die Summe 7');
  pruefe((await kasten(k)).length === 0 && /Hier erscheint die Ausgabe/.test(await text(k.locator('.v08-ausgabe'))), 'im Ausgangszustand ist der Stapel leer');
  pruefe((await k.locator('.b-zeile.is-grau').count()) === 0, 'am Anfang ist keine Zeile grau');
  for (let i = 0; i < 3; i++) await kEin.click();
  pruefe((await kasten(k)).length === 2, 'nach dem Aufruf von sieger stehen zwei Kästen da');
  await kEin.click();
  pruefe((await kasten(k)).length === 3 && (await kasten(k))[2].includes('n = 7'), 'beim Aufruf von ist_gerade stehen drei Kästen da', await kasten(k));
  await kEin.click();
  pruefe(/Rechnung: 7 % 2 ist 1. Der Rest ist nicht 0./.test((await kasten(k))[2]), 'beim Rechnen steht 7 % 2 ist 1', await kasten(k));
  pruefe((await k.locator('.b-zeile.is-grau').count()) === 0, 'vor dem Ende ist keine Zeile grau');
  await kEin.click();
  pruefe((await kasten(k)).length === 2 && /Rückgabewert unterwegs: False/.test(await k.innerText()), 'ist_gerade ist fertig, sein Kasten ist weg, False ist unterwegs');
  await kEin.click(); await kEin.click();
  pruefe(/^Ben$/.test(await text(k.locator('.v08-ausgabe'))), 'am Ende zeigt print Ben');
  const grau = await k.locator('.b-zeile.is-grau').allInnerTexts();
  pruefe(grau.length === 2 && grau.every((t) => /lief nicht/.test(t)), 'am Ende sind zwei Zeilen grau und tragen das Wort „lief nicht“', grau);
  await k.getByRole('button', { name: '10', exact: true }).click();
  pruefe((await kasten(k)).length === 0 && (await k.locator('.b-zeile.is-grau').count()) === 0 && /print\(sieger\(10\)\)/.test(await k.innerText()), 'eine neue Summe beginnt von vorn');
  for (let i = 0; i < 5; i++) await kEin.click();
  pruefe(/Rechnung: 10 % 2 ist 0. Der Rest ist 0, der Vergleich mit 0 stimmt./.test((await kasten(k))[2]), 'bei 10 steht 10 % 2 ist 0');
  for (let i = 0; i < 3; i++) await kEin.click();
  pruefe(/^Anna$/.test(await text(k.locator('.v08-ausgabe'))), 'bei 10 zeigt print Anna');
  pruefe(!/[–—]/.test(await k.innerText()), 'kein Gedankenstrich im Baustein');

  console.log('\n== Code-Aufgaben');
  const aufgabe = (id) => p.locator(`.a-task[data-id="${id}"]`);
  /* Die Ersatzaufgabe ohne 3D liegt zur Laufzeit in der linken Spalte der Schraube: immer die eigene Aufgabe nehmen. */
  const eigen = (id, wahl) => p.evaluate(([i, w]) => [...document.querySelectorAll(w)].findIndex((e) => e.closest('.a-task') && e.closest('.a-task').dataset.id === i), [id, wahl]);
  const setze = (id, code) => p.evaluate(([i, c]) => window.KursEditor.setValue([...document.querySelectorAll('textarea')].find((t) => t.closest('.a-task') && t.closest('.a-task').dataset.id === i), c), [id, code]);
  const ergebnis = async (id) => p.locator('.a-results, .a-banner').nth(await eigen(id, '.a-results, .a-banner')).innerText();
  const knopf = async (id) => p.locator('.a-task button', { hasText: /^Prüfen$/ }).nth(await p.evaluate((i) => [...document.querySelectorAll('.a-task button')].filter((b) => /^Prüfen$/.test(b.textContent.trim())).findIndex((b) => b.closest('.a-task').dataset.id === i), id));
  async function pruefen(id) {
    const k = await knopf(id);
    await k.click();
    await p.waitForFunction((i) => { const b = [...document.querySelectorAll('.a-task button')].find((x) => x.textContent.trim() === 'Prüfen' && x.closest('.a-task').dataset.id === i); return b && !b.disabled; }, id, { timeout: 120000 });
    await p.waitForTimeout(400);
    return ergebnis(id);
  }
  for (const [id, station] of [['tr-3', 't-3'], ['r-1', 'a-schilder'], ['w-3d', 'a-schraube'], ['tr-5', 't-5'], ['tr-4', 't-4'],
    ['w-ist-gueltig', 'a-pruefziffer'], ['tr-6', 't-6'], ['tr-7', 't-7'], ['k-1', 'kn-1'], ['k-2', 'kn-2']]) {
    await oeffne(station);
    await p.locator(`.a-task[data-id="${id}"] > * .cm-editor, .a-task[data-id="${id}"] .cm-editor`).last().waitFor({ timeout: 30000 });
    if (id === 'r-1') pruefe(await aufgabe(id).locator('svg.kr-bild .kr-figur').count() === 1, 'r-1: Lager ist vor dem ersten Lauf gezeichnet');
    const vorher = await pruefen(id);
    pruefe(!/(?:Alle \d+ Tests|Test) bestanden/.test(vorher), id + ': Vorlage besteht nicht');
    await setze(id, fs.readFileSync(path.join(QUELLE, id + '.solution.py'), 'utf8'));
    const nachher = await pruefen(id);
    pruefe(/(?:Alle \d+ Tests|Test) bestanden/.test(nachher), id + ': Lösung besteht', nachher.slice(0, 250));
  }

  pruefe(probleme.length === 0, 'keine Skriptfehler', probleme.slice(0, 3));
} finally { await browser.close(); server.close(); }
console.log(fehler.length ? `\n${fehler.length} von ${ok.length + fehler.length} Prüfungen fehlgeschlagen.` : `\n${ok.length} von ${ok.length} Prüfungen bestanden.`);
process.exit(fehler.length ? 1 : 0);
