/* =============================================================
   pruefe-v15.mjs – Bedienung der Bausteine tabelle und datei im Browser (Termin 15)
   Aufruf:  node skripte/pruefe-v15.mjs [Ausgabeordner, Standard: dist]   (erst bauen)
   Startet einen kleinen statischen Server, kein Emulator nötig. Chromium, 1440×900.
   Geprüft: Frag die Tabelle (Ausgangszustand ohne Treffer und Namen, Meldung ohne Zahl, minuten > 20, Namen dazuholen, kein Treffer,
   Tastatur, Höhe bleibt gleich), Zeile für Zeile (Liste leer, fünf Zeilen, mit und ohne float, Von vorn, Höhe bleibt gleich),
   der ausführbare Code mit Datei, kein Gedankenstrich, keine Skriptfehler. Danach fünf Aufgaben und die Plan-Aufgabe: Vorlage besteht nicht, Lösung besteht.
   ============================================================= */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, '..', process.argv[2] || 'dist');
if (!fs.existsSync(WURZEL)) { console.error('Ausgabeordner fehlt: ' + WURZEL); process.exit(2); }
const SEITEN = path.join(WURZEL, 'lektionen');
const seite = fs.existsSync(SEITEN) ? fs.readdirSync(SEITEN).find((n) => /^v15-.*\.html$/.test(n) && !/labor/.test(n)) : null;
if (!seite) { console.error('Lerneinheit von Termin 15 nicht gefunden in ' + SEITEN); process.exit(2); }
const TYPEN = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.zip': 'application/zip', '.whl': 'application/zip', '.py': 'text/plain; charset=utf-8', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(WURZEL, p);
  if (!f.startsWith(WURZEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPEN[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASIS = 'http://127.0.0.1:' + server.address().port;

const ok = [], fehler = [];
function pruefe(b, text, info) {
  const z = text + (info !== undefined ? ' – ' + JSON.stringify(info) : '');
  (b ? ok : fehler).push(z);
  console.log((b ? '  ok      ' : '  FEHLER  ') + z);
}
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE', serviceWorkers: 'block', reducedMotion: 'no-preference' });
  const p = await ctx.newPage();
  const probleme = [];
  p.on('pageerror', (e) => probleme.push(String(e.message || e)));
  await p.goto(BASIS + '/lektionen/' + seite);
  const t = p.locator('[data-explorable="tabelle"]');
  await t.locator('.v15-tabellen').waitFor({ timeout: 30000 });
  const hoehe = (l) => l.evaluate((e) => Math.round(e.getBoundingClientRect().height));

  console.log('\n== tabelle');
  const treffer = async () => (await t.locator('.v15-fahrten tbody tr').evaluateAll((l) => l.filter((r) => r.cells[0].textContent === '✓').map((r) => r.cells[1].textContent))).join();
  const namen = async () => (await t.locator('.v15-name').allInnerTexts()).map((x) => x.trim()).filter(Boolean).join();
  const sag = t.locator('[role="status"]'), wert = t.getByLabel('Wert'), fragen = t.getByRole('button', { name: 'Fragen' });
  pruefe(await treffer() === '' && await namen() === '' && await t.locator('.is-blass').count() === 0, 'im Ausgangszustand kein Treffer, kein Name, nichts blass');
  const h0 = await hoehe(t);
  await fragen.click();
  pruefe(/Zahl/.test(await sag.innerText()) && await wert.getAttribute('aria-invalid') === 'true', 'ohne Wert: Meldung');
  await wert.fill('20'); await p.keyboard.press('Enter');
  pruefe(await treffer() === '102,104,106', 'minuten > 20: 102, 104, 106', await treffer());
  pruefe(await t.locator('.v15-fahrten .is-blass').count() === 3 && await namen() === '', 'die anderen drei sind blass, noch keine Namen');
  await t.getByRole('switch').click();
  pruefe(await namen() === 'Lena,Mia,Ben', 'Namen dazuholen: Lena, Mia, Ben', await namen());
  pruefe(await t.locator('.v15-kunden .is-blass').innerText().then((x) => /Tom/.test(x)), 'Tom ist blass, er ist nie gefahren');
  pruefe(Math.abs(await hoehe(t) - h0) <= 1, 'die Höhe des Bausteins bleibt gleich', [h0, await hoehe(t)]);
  await t.getByLabel('Spalte').selectOption('preis'); await wert.fill('50'); await fragen.click();
  pruefe(await treffer() === '' && /kein Treffer/.test(await sag.innerText()), 'preis > 50: kein Treffer');
  await t.getByRole('button', { name: 'Alle zeigen' }).click();
  pruefe(await t.locator('.v15-fahrten .is-blass').count() === 0, '„Alle zeigen“ setzt zurück');
  pruefe(!/[–—]/.test(await t.innerText()), 'kein Gedankenstrich im Baustein');

  console.log('\n== datei');
  const d = p.locator('[data-explorable="datei"]');
  const liste = async () => (await d.locator('.v15-liste').innerText()).trim();
  const lies = d.getByRole('button', { name: 'Zeile lesen' });
  pruefe(await liste() === 'werte = []' && await d.locator('.is-jetzt').count() === 0, 'im Ausgangszustand ist die Liste leer');
  const h1 = await hoehe(d);
  await lies.click();
  pruefe(await liste() === 'werte = [5.1]' && await d.locator('.is-jetzt').count() === 2, 'eine Zeile gelesen: Datei und Programm heben die Stelle hervor');
  for (let i = 0; i < 4; i++) await lies.click();
  pruefe(await liste() === 'werte = [5.1, 4.8, 5.3, 4.9, 48.0]' && await lies.getAttribute('aria-disabled') === 'true', 'nach fünf Zeilen ist Schluss', await liste());
  await d.getByRole('switch').click();
  pruefe(await liste() === 'werte = []', 'Wechsel ohne float: von vorn');
  for (let i = 0; i < 5; i++) await lies.click();
  pruefe((await liste()).startsWith("werte = ['5.1\\n', '4.8\\n'"), 'ohne float stehen Texte mit \\n in der Liste', await liste());
  pruefe(Math.abs(await hoehe(d) - h1) <= 1, 'die Höhe des Bausteins bleibt gleich', [h1, await hoehe(d)]);
  await d.getByRole('button', { name: 'Von vorn' }).click();
  pruefe(await liste() === 'werte = []', '„Von vorn“ leert die Liste');
  pruefe(!/[–—]/.test(await d.innerText()), 'kein Gedankenstrich im Baustein');

  console.log('\n== Aufgaben');
  const QUELLE = path.join(HIER, '..', 'inhalte', 'v15', 'labor');
  const aufgabe = (id) => p.locator(`.a-task[data-id="${id}"]`);
  const setze = (id, code) => p.evaluate(([i, c]) => window.KursEditor.setValue(document.querySelector(`.a-task[data-id="${i}"] textarea`), c), [id, code]);
  const fertig = (id) => p.waitForFunction((i) => { const b = [...document.querySelectorAll(`.a-task[data-id="${i}"] button`)].find((x) => x.textContent === 'Prüfen'); return b && !b.disabled; }, id, { timeout: 120000 });
  const ergebnis = (id) => aufgabe(id).locator('.a-results, .a-banner').first().innerText();
  for (const [id, station] of [['w-gaeste', 'a-gaeste'], ['w-aquarium', 'a-aquarium'], ['d-1', 'a-figur'], ['w-maschinen', 'a-maschinen'], ['rw-1', 'roboter-1']]) {
    await p.goto(BASIS + '/lektionen/v15-labor.html#' + station);
    await aufgabe(id).locator('.cm-editor').waitFor({ timeout: 30000 });
    await aufgabe(id).getByRole('button', { name: 'Prüfen', exact: true }).click();
    await fertig(id);
    pruefe(!/(?:Alle \d+ Tests|Test) bestanden/.test(await ergebnis(id)), id + ': Vorlage besteht nicht');
    await setze(id, fs.readFileSync(path.join(QUELLE, id + '.solution.py'), 'utf8'));
    await aufgabe(id).getByRole('button', { name: 'Prüfen', exact: true }).click();
    await fertig(id);
    await p.waitForFunction((i) => /(?:Alle \d+ Tests|Test) bestanden/.test((document.querySelector(`.a-task[data-id="${i}"] .a-results, .a-task[data-id="${i}"] .a-banner`) || {}).textContent || ''), id, { timeout: 60000 }).catch(() => {});
    pruefe(/(?:Alle \d+ Tests|Test) bestanden/.test(await ergebnis(id)), id + ': Lösung besteht', (await ergebnis(id)).slice(0, 300));
    if (id === 'd-1') {
      await aufgabe(id).getByRole('button', { name: 'Ausführen', exact: true }).click();
      await aufgabe(id).locator('.v3d__info').waitFor({ timeout: 60000 });
      pruefe(/50/.test(await aufgabe(id).locator('.v3d__info').innerText()), 'd-1: die Figur ist 50 mm hoch', await aufgabe(id).locator('.v3d__info').innerText());
    }
    if (id === 'w-maschinen') {
      pruefe(await aufgabe(id).locator('img[src^="data:image/png"]').count() === 0, 'w-maschinen: beim Prüfen entsteht kein Bild');
      await aufgabe(id).getByRole('button', { name: 'Ausführen', exact: true }).click();
      await aufgabe(id).locator('img[src^="data:image/png"]').first().waitFor({ timeout: 120000 });
      pruefe(await aufgabe(id).locator('img[src^="data:image/png"]').count() === 1, 'w-maschinen: beim Ausführen erscheint genau ein Diagramm');
    }
    if (id === 'rw-1') pruefe(/-18\.5/.test(await aufgabe(id).locator('.kr-grad').evaluateAll((l) => l.map((x) => x.textContent).join())), 'rw-1: die Temperaturen stehen im Lager');
  }

  /* Plan zeichnen: Musterplan über den Speicher der Seite einsetzen, wie ein früherer Stand */
  await p.goto(BASIS + '/lektionen/v15-labor.html#a-plan');
  const plan = aufgabe('w-plan'), pruefeKnopf = plan.getByRole('button', { name: 'Prüfen', exact: true });
  await plan.locator('.ped-task svg').first().waitFor({ timeout: 30000 });
  pruefe(await plan.locator('.a-hints').isHidden(), 'w-plan: der Zeichenbereich ist da, die Tipps sind zu');
  const warte = () => plan.locator('.a-banner').first().waitFor({ timeout: 60000 });
  await pruefeKnopf.click(); await warte();
  pruefe(!/bestanden\. Aufgabe gelöst/.test(await plan.locator('.a-results').innerText()), 'w-plan: der Anfang besteht nicht');
  await p.evaluate((stand) => window.KursSpeicher.speichern('inf-mb/v15/pap:w-plan', stand), JSON.parse(fs.readFileSync(path.join(QUELLE, 'w-plan.solution.json'), 'utf8')));
  await p.reload();
  await plan.getByText('Dein letzter Stand wurde geladen.').waitFor({ timeout: 30000 });
  await pruefeKnopf.click(); await warte();
  pruefe(/bestanden/.test(await plan.locator('.a-banner').first().innerText()), 'w-plan: der Musterplan besteht', await plan.locator('.a-results').innerText());

  pruefe(probleme.length === 0, 'keine Skriptfehler', probleme.slice(0, 3));
} finally { await browser.close(); server.close(); }
console.log(fehler.length ? `\n${fehler.length} von ${ok.length + fehler.length} Prüfungen fehlgeschlagen.` : `\n${ok.length} von ${ok.length} Prüfungen bestanden.`);
process.exit(fehler.length ? 1 : 0);
