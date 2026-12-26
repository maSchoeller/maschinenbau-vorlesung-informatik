/* =============================================================
   pruefe-v14.mjs – Bedienung der Bausteine daten, zaehlliste und listefunktion im Browser (Termin 14)
   Aufruf:  node skripte/pruefe-v14.mjs [Ausgabeordner, Standard: dist]   (erst bauen)
   Startet einen kleinen statischen Server, kein Emulator nötig. Chromium, 1440×900.
   Die Lerneinheit wird im Ordner lektionen/ gesucht (Datei beginnt mit v14-, ist nicht das Labor).
   Geprüft: Daten und Ergebnis (Ausgangszustand ohne Datensatz, ohne Vorschläge und ohne Treffer, Meldung ohne Datensatz,
   Beispiele je Datensatz, Treffer 8, 5 und 7 von 8, Wechsel des Datensatzes verbirgt das Ergebnis), Zählliste (sechs Nullen und keine
   Zeile im Ausgangszustand, 4, 4, 1 ergibt [1, 0, 0, 2, 0, 0], Platz hervorgehoben, Von vorn, Ende nach 12 Würfen), Dieselbe Liste
   (nichts aufgerufen und keine Ausgabe im Ausgangszustand, Zahl bleibt 5, Liste wird [10, 2, 8], Wechsel der Variante, Tastatur),
   kein Gedankenstrich, keine Skriptfehler. Danach je ein Lauf der Würfelstatistik, der Welle in 3D und des Glättens.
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
const seite = fs.existsSync(SEITEN) ? fs.readdirSync(SEITEN).find((n) => /^v14-.*\.html$/.test(n) && !/labor/.test(n)) : null;
if (!seite) { console.error('Lerneinheit von Termin 14 nicht gefunden in ' + SEITEN); process.exit(2); }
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
  await p.locator('[data-explorable="daten"] .v14-daten').first().waitFor({ timeout: 30000 });
  const text = async (l) => (await l.innerText()).trim();

  console.log('\n== daten');
  const d = p.locator('[data-explorable="daten"]');
  const radios = d.locator('.v14-wahl__zeile');
  const pruef = d.getByRole('button', { name: 'Testlieder prüfen' });
  const treffer = d.locator('.v14-treffer');
  const vorschlaege = d.locator('.v14-vorschlag');
  const zeilen = d.locator('.v14-tabelle tbody tr');
  pruefe(await radios.count() === 3, 'drei Datensätze zur Auswahl');
  pruefe((await d.locator('.v14-wahl__zeile').allInnerTexts()).map((x) => x.trim()).join('|') === 'Datensatz 1: 10 Lieder|Datensatz 2: 18 Lieder|Datensatz 3: 10 Lieder', 'die Beschriftungen nennen nur Namen und Zahl der Lieder');
  pruefe((await radios.evaluateAll((l) => l.map((r) => r.getAttribute('aria-pressed')))).every((x) => x === 'false'), 'im Ausgangszustand ist kein Datensatz gewählt');
  pruefe(await zeilen.count() === 8, 'die Tabelle zeigt acht Testlieder');
  pruefe((await vorschlaege.allInnerTexts()).every((x) => x.trim() === ''), 'im Ausgangszustand steht kein Vorschlag da');
  pruefe(await treffer.isHidden() && !/Treffer|✓|✗/.test(await d.innerText()), 'im Ausgangszustand steht keine Trefferzahl und kein Haken da');
  pruefe(await d.locator('.v14-bsp').count() === 0, 'im Ausgangszustand liegt kein Beispiel im Feld');
  pruefe(await d.locator('.v14-test').count() === 8, 'die acht Testlieder liegen im Feld');
  await pruef.click();
  pruefe(/Wähle zuerst einen Datensatz\./.test(await d.innerText()) && await treffer.isHidden(), 'ohne Datensatz: Meldung statt Ergebnis');
  const wahl = (i) => d.locator('.v14-wahl__zeile').nth(i).click();
  /* Datensatz 2 */
  await wahl(1);
  pruefe(await d.locator('.v14-bsp--lernen').count() === 16 && await d.locator('.v14-bsp--sport').count() === 2, 'Datensatz 2: 16 Kreise (Lernen) und 2 Quadrate (Sport)');
  pruefe(await treffer.isHidden() && (await vorschlaege.allInnerTexts()).every((x) => x.trim() === ''), 'nach der Wahl steht noch kein Ergebnis da');
  pruefe(!/Wähle zuerst/.test(await d.innerText()), 'die Meldung ist nach der Wahl weg');
  await pruef.click();
  pruefe(/^Treffer: 5 von 8$/.test(await text(treffer)), 'Datensatz 2: Treffer 5 von 8', await text(treffer));
  const v2 = (await vorschlaege.allInnerTexts()).map((x) => x.trim());
  pruefe(v2.filter((x) => /✓ richtig/.test(x)).length === 5 && v2.filter((x) => /✗ falsch/.test(x)).length === 3, 'fünf Haken und drei Kreuze, jeweils mit Wort', v2);
  pruefe(/^Lernen ✗ falsch$/.test(v2[0]) && /^Lernen ✓ richtig$/.test(v2[1]) && /^Sport ✓ richtig$/.test(v2[3]), 'Testlied a: Lernen falsch, b: Lernen richtig, d: Sport richtig', v2.slice(0, 4));
  pruefe(await d.locator('.v14-test.is-falsch').count() === 3 && await d.locator('.v14-test.is-ok').count() === 5, 'im Feld sind drei Testlieder gestrichelt und fünf ausgezogen');
  /* Datensatz 1 */
  await wahl(0);
  pruefe(await treffer.isHidden() && (await vorschlaege.allInnerTexts()).every((x) => x.trim() === ''), 'ein neuer Datensatz verbirgt das alte Ergebnis');
  pruefe(await d.locator('.v14-bsp').count() === 10, 'Datensatz 1: 10 Beispiele');
  await pruef.click();
  pruefe(/^Treffer: 8 von 8$/.test(await text(treffer)), 'Datensatz 1: Treffer 8 von 8', await text(treffer));
  /* Datensatz 3, mit Tastatur */
  await radios.nth(2).focus();
  await p.keyboard.press('Space');
  pruefe(await radios.nth(2).getAttribute('aria-pressed') === 'true' && await treffer.isHidden(), 'Tastatur: Datensatz 3 gewählt, Ergebnis verborgen');
  await pruef.focus();
  await p.keyboard.press('Enter');
  pruefe(/^Treffer: 7 von 8$/.test(await text(treffer)), 'Datensatz 3: Treffer 7 von 8', await text(treffer));
  const v3 = (await vorschlaege.allInnerTexts()).map((x) => x.trim());
  pruefe(/^Sport ✗ falsch$/.test(v3[7]), 'Testlied h: Sport falsch', v3[7]);
  pruefe((await d.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');
  pruefe(!/[–—]/.test(await d.innerText()), 'kein Gedankenstrich im Baustein');

  console.log('\n== zaehlliste');
  const z = p.locator('[data-explorable="zaehlliste"]');
  const inhalte = z.locator('.v14-zelle__inhalt');
  const indizes = z.locator('.v14-zelle__index');
  const wurf = (w) => z.getByRole('button', { name: 'Wurf ' + w + ' eingeben' });
  const codes = z.locator('.v14-code');
  const liste = async () => (await inhalte.allInnerTexts()).map((x) => x.trim()).join(',');
  pruefe((await indizes.allInnerTexts()).map((x) => x.trim()).join(',') === '0,1,2,3,4,5', 'die Plätze heißen 0 bis 5');
  pruefe(await liste() === '0,0,0,0,0,0', 'im Ausgangszustand stehen sechs Nullen');
  pruefe(await codes.evaluateAll((l) => l.every((e) => e.hidden || getComputedStyle(e).display === 'none')), 'im Ausgangszustand steht keine Zeile da');
  pruefe(!/w - 1/.test(await z.innerText()) && /Noch kein Wurf\./.test(await z.innerText()), 'im Ausgangszustand steht weder w - 1 noch ein Wurf da');
  pruefe(await z.locator('.v14-zelle.is-aktiv').count() === 0, 'im Ausgangszustand ist kein Platz hervorgehoben');
  pruefe((await z.locator('.v14-wurf').allInnerTexts()).map((x) => x.trim()).join('') === '123456', 'sechs Knöpfe 1 bis 6');
  await wurf(4).click(); await wurf(4).click(); await wurf(1).click();
  pruefe(await liste() === '1,0,0,2,0,0', 'nach 4, 4, 1 ist die Liste [1, 0, 0, 2, 0, 0]', await liste());
  pruefe(await z.locator('.v14-zelle.is-aktiv').count() === 1 && /^0/.test(await text(z.locator('.v14-zelle.is-aktiv .v14-zelle__index'))), 'der Platz des letzten Wurfs (0) ist hervorgehoben');
  pruefe(/Würfe: 4, 4, 1/.test(await z.innerText()), 'die Wurfliste zeigt 4, 4, 1');
  const zeilenText = (await codes.allInnerTexts()).map((x) => x.trim());
  pruefe(zeilenText.join('|') === 'haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1|haeufigkeit[1 - 1] = haeufigkeit[1 - 1] + 1|haeufigkeit[0] = 0 + 1', 'die Zeile steht allgemein, eingesetzt und gerechnet da', zeilenText);
  await wurf(4).focus(); await p.keyboard.press('Enter');
  pruefe(await liste() === '1,0,0,3,0,0' && /haeufigkeit\[3\] = 2 \+ 1/.test(await z.innerText()), 'Tastatur: ein vierter Wurf erhöht Platz 3 von 2 auf 3');
  await z.getByRole('button', { name: 'Von vorn' }).click();
  pruefe(await liste() === '0,0,0,0,0,0' && await z.locator('.v14-zelle.is-aktiv').count() === 0 && /Noch kein Wurf\./.test(await z.innerText()), '„Von vorn“ setzt alles zurück');
  for (let i = 0; i < 12; i++) await wurf((i % 6) + 1).click();
  pruefe(await liste() === '2,2,2,2,2,2', 'nach 12 Würfen steht in jedem Platz eine 2');
  await wurf(3).click({ force: true });
  pruefe(await liste() === '2,2,2,2,2,2' && /Höchstens 12 Würfe\. Drück „Von vorn“/.test(await z.innerText()), 'ein 13. Wurf zählt nicht, die Meldung sagt es');
  pruefe((await z.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');
  pruefe(!/[–—]/.test(await z.innerText()), 'kein Gedankenstrich im Baustein');

  console.log('\n== listefunktion');
  const l = p.locator('[data-explorable="listefunktion"]');
  const aufruf = l.getByRole('button', { name: 'Aufrufen' });
  const ausgabe = l.locator('.v14-ausgabe');
  const ohneAusgabe = async () => await text(ausgabe) === 'Hier erscheint die Ausgabe.' && await ausgabe.evaluate((e) => e.classList.contains('is-leer'));
  const lradios = l.locator('.v14-wahl__zeile');
  pruefe(await lradios.nth(0).getAttribute('aria-pressed') === 'true' && await lradios.nth(1).getAttribute('aria-pressed') === 'false', 'im Ausgangszustand ist die Zahl-Variante gewählt');
  pruefe(await ohneAusgabe() && !/Ausgabe:/.test(await l.innerText()), 'im Ausgangszustand steht keine Ausgabe da');
  pruefe(await l.locator('.v14-zeile.is-jetzt').count() === 0 && (await l.locator('.v14-name').allInnerTexts()).every((x) => x.trim() === ''), 'im Ausgangszustand ist nichts aufgerufen und kein Wert zu sehen');
  pruefe((await l.locator('.v14-zeile').allInnerTexts()).join('|') === 'zahl = 5|erhoehe(zahl)|print(zahl)|def erhoehe(x):|    x = x + 1', 'die Programme der Zahl-Variante stehen da');
  await aufruf.click();
  pruefe(await aufruf.getAttribute('aria-disabled') === 'true', 'während des Laufs ist „Aufrufen“ gesperrt');
  pruefe(await l.locator('.v14-zeile.is-jetzt').count() === 1, 'eine Zeile ist hervorgehoben');
  await p.waitForFunction(() => /Ausgabe: 5/.test(document.querySelector('[data-explorable="listefunktion"]').innerText), null, { timeout: 8000 });
  pruefe(/Ausgabe: 5/.test(await text(ausgabe)) && /gleich geblieben/.test(await l.innerText()), 'Zahl: die Ausgabe ist 5, die Zahl draußen bleibt gleich');
  pruefe(await aufruf.getAttribute('aria-disabled') === 'true', 'nach dem Lauf ist „Aufrufen“ gesperrt, bis „Von vorn“ oder ein Wechsel kommt');
  /* Wechsel zur Liste */
  await l.locator('.v14-wahl__zeile').nth(1).click();
  pruefe(await ohneAusgabe() && await aufruf.getAttribute('aria-disabled') === 'false', 'nach dem Wechsel steht keine Ausgabe da und „Aufrufen“ ist frei');
  pruefe((await l.locator('.v14-zeile').allInnerTexts()).join('|') === 'punkte = [5, 1, 4]|verdopple(punkte)|print(punkte)|def verdopple(werte):|    for i in range(len(werte)):|        werte[i] = werte[i] * 2', 'die Programme der Listen-Variante stehen da');
  pruefe(!/\[10/.test(await l.innerText()), 'vor dem Aufruf steht kein Ergebnis der Liste da');
  await aufruf.focus();
  await p.keyboard.press('Enter');
  await p.waitForFunction(() => /Ausgabe: \[10, 2, 8\]/.test(document.querySelector('[data-explorable="listefunktion"]').innerText), null, { timeout: 10000 });
  pruefe(/Ausgabe: \[10, 2, 8\]/.test(await text(ausgabe)) && /dieselbe Liste geändert, keine Kopie/.test(await l.innerText()), 'Liste: die Ausgabe ist [10, 2, 8], dieselbe Liste');
  await l.getByRole('button', { name: 'Von vorn' }).click();
  pruefe(await ohneAusgabe() && await aufruf.getAttribute('aria-disabled') === 'false' && /Noch nicht aufgerufen\./.test(await l.innerText()), '„Von vorn“ setzt zurück');
  pruefe((await l.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');
  pruefe(!/[–—]/.test(await l.innerText()), 'kein Gedankenstrich im Baustein');

  console.log('\n== Aufgaben');
  const QUELLE = path.join(HIER, '..', 'inhalte', 'v14', 'labor');
  const aufgabe = (id) => p.locator(`.a-task[data-id="${id}"]`);
  const setze = (id, code) => p.evaluate(([i, c]) => window.KursEditor.setValue(document.querySelector(`.a-task[data-id="${i}"] textarea`), c), [id, code]);
  const fertig = (id) => p.waitForFunction((i) => { const b = [...document.querySelectorAll(`.a-task[data-id="${i}"] button`)].find((x) => x.textContent === 'Prüfen'); return b && !b.disabled; }, id, { timeout: 120000 });
  const ergebnis = (id) => aufgabe(id).locator('.a-results, .a-banner').first().innerText();
  for (const [id, station] of [['w-wuerfeln', 'a-wuerfel'], ['d-1', 'a-welle'], ['w-glaetten', 'a-glaetten']]) {
    await p.goto(BASIS + '/lektionen/v14-labor.html#' + station);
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
      await fertig(id);
      await aufgabe(id).locator('.v3d__info').waitFor({ timeout: 30000 });
      pruefe(/205/.test(await aufgabe(id).locator('.v3d__info').innerText()), 'd-1: die Welle ist 205 mm hoch', await aufgabe(id).locator('.v3d__info').innerText());
    }
  }

  pruefe(probleme.length === 0, 'keine Skriptfehler', probleme.slice(0, 3));
} finally { await browser.close(); server.close(); }
console.log(fehler.length ? `\n${fehler.length} von ${ok.length + fehler.length} Prüfungen fehlgeschlagen.` : `\n${ok.length} von ${ok.length} Prüfungen bestanden.`);
process.exit(fehler.length ? 1 : 0);
