/* =============================================================
   pruefe-v10.mjs – Termin 10 im Browser: Bausteine treppe und halbieren, Übung „Größen umrechnen“ und Programmieraufgaben
   Aufruf:  node skripte/pruefe-v10.mjs [Ausgabeordner, Standard: dist] [--port 4510]   (erst bauen)
   Startet einen kleinen statischen Server, kein Emulator nötig. Chromium, 1440×900.
   Der Zufall der Seite ist festgelegt (Math.random gibt 0.63): Die geheime Zahl ist dann 64.
   Geprüft: Speicher-Treppe, Immer die Mitte, für jede Programmieraufgabe „Vorlage besteht nicht, Lösung besteht“,
   die Lager der Roboteraufgaben, die 3D-Aufgabe, keine Skriptfehler.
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
const QUELLE = path.join(HIER, '..', 'inhalte', 'v10', 'labor');
if (!fs.existsSync(WURZEL)) { console.error('Ausgabeordner fehlt: ' + WURZEL); process.exit(2); }
const SEITEN = path.join(WURZEL, 'lektionen');
const seite = fs.existsSync(SEITEN) ? fs.readdirSync(SEITEN).find((n) => /^v10-.*\.html$/.test(n) && !/labor/.test(n)) : null;
if (!seite) { console.error('Lerneinheit von Termin 10 nicht gefunden in ' + SEITEN); process.exit(2); }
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
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE', serviceWorkers: 'block', reducedMotion: 'no-preference' });
  const p = await ctx.newPage();
  const probleme = [];
  p.on('pageerror', (e) => probleme.push(String(e.message || e)));
  await p.addInitScript(() => { Math.random = () => 0.63; });
  await p.goto(BASIS + '/lektionen/' + seite);
  await p.locator('[data-explorable="treppe"] .v10-reihe').first().waitFor({ timeout: 30000 });
  const text = async (l) => (await l.innerText()).trim();

  console.log('\n== treppe');
  const t = p.locator('[data-explorable="treppe"]');
  const zeiten = t.locator('.v10-zeit');
  pruefe((await zeiten.allInnerTexts()).map((x) => x.trim()).join('|') === '?|?|?|?', 'im Ausgangszustand zeigt jede Zeit „?“', await zeiten.allInnerTexts());
  pruefe(!/Sekunde|Minuten|Stunden|Zeitlupe/.test(await t.innerText()), 'im Ausgangszustand steht keine Zeit und keine Zeitlupe da');
  pruefe(/ungefähr 8 bis 32 GB/.test(await t.innerText()) && /ungefähr 1 bis 4 TB/.test(await t.innerText()), 'die Größen stehen da, als „ungefähr“');
  const stufen = t.locator('button.v10-stufe');
  pruefe(await stufen.count() === 4, 'vier Stufen zum Anklicken');
  pruefe((await stufen.evaluateAll((l) => l.map((b) => b.getAttribute('aria-pressed')))).every((x) => x === 'false'), 'keine Stufe ist gewählt');
  const fuell = (i) => t.locator('.v10-warte__fuell').nth(i);
  const breite = async (i) => fuell(i).evaluate((e) => e.getBoundingClientRect().width);
  pruefe(await breite(0) === 0 && await breite(1) === 0 && await breite(2) === 0 && await breite(3) === 0, 'im Ausgangszustand läuft kein Wartebalken');
  /* Arbeitsspeicher: 1 Sekunde */
  await stufen.nth(1).click();
  pruefe(await stufen.nth(1).getAttribute('aria-pressed') === 'true', 'die gewählte Stufe ist markiert');
  pruefe(/läuft/.test(await text(zeiten.nth(1))), 'während der Balken läuft, steht „läuft“ statt der Zeit', await text(zeiten.nth(1)));
  await p.waitForTimeout(400);
  pruefe(await breite(1) > 0, 'der Wartebalken füllt sich');
  await p.waitForTimeout(1200);
  pruefe(await text(zeiten.nth(1)) === '1 Sekunde', 'Arbeitsspeicher: 1 Sekunde', await text(zeiten.nth(1)));
  pruefe(/In Zeitlupe: 1 Sekunde/.test(await t.innerText()), 'ein Satz sagt „In Zeitlupe“');
  pruefe(await text(zeiten.nth(2)) === '?' && await text(zeiten.nth(3)) === '?', 'die anderen Zeiten bleiben „?“');
  /* Prozessor: 0,01 Sekunden */
  await stufen.nth(0).click();
  await p.waitForTimeout(300);
  pruefe(await text(zeiten.nth(0)) === '0,01 Sekunden', 'Speicher im Prozessor: 0,01 Sekunden', await text(zeiten.nth(0)));
  /* SSD: Tastatur, gerafft */
  await stufen.nth(2).focus();
  await p.keyboard.press('Enter');
  pruefe(/läuft/.test(await text(zeiten.nth(2))) && /schneller als die Zeitlupe/.test(await t.innerText()), 'SSD: der Balken läuft schneller als die Zeitlupe, das steht dabei');
  await p.waitForFunction(() => /17 Minuten/.test(document.querySelector('[data-explorable="treppe"]').innerText), null, { timeout: 8000 });
  pruefe(await text(zeiten.nth(2)) === 'rund 17 Minuten', 'SSD: rund 17 Minuten', await text(zeiten.nth(2)));
  /* Festplatte */
  await stufen.nth(3).focus();
  await p.keyboard.press('Space');
  await p.waitForFunction(() => /28 Stunden/.test(document.querySelector('[data-explorable="treppe"]').innerText), null, { timeout: 10000 });
  pruefe(await text(zeiten.nth(3)) === 'rund 28 Stunden', 'Festplatte: rund 28 Stunden', await text(zeiten.nth(3)));
  pruefe(!/Nanosekunde|Mikrosekunde|Millisekunde|\bns\b|µs|\bms\b/.test(await t.innerText()), 'echte Zugriffszeiten stehen nirgends');
  pruefe(!/[–—]/.test(await t.innerText()), 'kein Gedankenstrich im Baustein');

  console.log('\n== Größen umrechnen');
  const u = p.locator('.a-task[data-id="u-groessen"]');
  await u.scrollIntoViewIfNeeded();
  pruefe(await u.locator('input').count() >= 1 && /Wie viele KB sind 3 MB/.test(await u.innerText()), 'die erste Frage steht da');
  const antworten = ['3000', '2000', '800', '2000'];
  pruefe(await u.locator('input').count() === antworten.length, 'alle vier Felder sind sofort da', await u.locator('input').count());
  for (const i of [3, 1, 0, 2]) await u.locator('input').nth(i).fill(antworten[i]);
  const karte = p.locator('.k-karte', { has: u });   // Rückmeldung und Knöpfe stehen im Fuß der Karte
  await karte.getByRole('button', { name: 'Prüfen', exact: true }).click();
  pruefe(/^Alle 4 richtig/.test(await karte.locator('.a-trace__msg').innerText()), 'alle vier Antworten werden angenommen', await karte.locator('.a-trace__msg').innerText());

  await p.goto(BASIS + '/lektionen/v10-labor.html#a-raet');
  await p.locator('#a-raet .k-kurz > summary').click();
  await p.locator('[data-explorable="halbieren"] .v10-zaehler').waitFor({ timeout: 30000 });

  console.log('\n== halbieren');
  const h = p.locator('[data-explorable="halbieren"]');
  const tippFeld = h.locator('input[type="text"]');
  const tipp = h.getByRole('button', { name: 'Tipp', exact: true });
  const mitte = h.getByRole('button', { name: 'Die Mitte tippen' });
  const zaehler = h.locator('.v10-zaehler');
  const treffer = h.locator('.v10-treffer');
  pruefe(/Versuche: 0/.test(await text(zaehler)), 'der Zähler beginnt bei 0');
  pruefe(await h.locator('.v10-tipps li').count() === 0, 'im Ausgangszustand gibt es keine Tipps');
  pruefe(await treffer.isHidden(), 'die geheime Zahl steht im Ausgangszustand nicht da');
  pruefe(!/\b64\b/.test(await h.innerText()) && !/Höchstens|höchstens|\b7\b/.test(await h.innerText()), 'weder die geheime Zahl noch eine Höchstzahl stehen da');
  pruefe(/zwischen 1 und 100/.test(await h.innerText()), 'der Bereich ist 1 bis 100');
  await tippFeld.fill('abc');
  await tipp.click();
  pruefe(await tippFeld.getAttribute('aria-invalid') === 'true' && /Schreib eine ganze Zahl von 1 bis 100\./.test(await h.innerText()), 'ein Text als Tipp wird abgelehnt');
  await tippFeld.fill('101');
  await p.keyboard.press('Enter');
  pruefe(/Schreib eine ganze Zahl von 1 bis 100\./.test(await h.innerText()) && /Versuche: 0/.test(await text(zaehler)), '101 wird abgelehnt und zählt nicht');
  await tippFeld.fill('80');
  await p.keyboard.press('Enter');
  pruefe(/Versuche: 1/.test(await text(zaehler)) && /Zu groß/.test(await text(h.locator('.v10-tipps'))), 'Tipp 80: Zu groß, ein Versuch');
  pruefe(/zwischen 1 und 79/.test(await h.innerText()), 'der Bereich schrumpft auf 1 bis 79');
  await tippFeld.fill('10');
  await tipp.click();
  pruefe(/zwischen 11 und 79/.test(await h.innerText()) && /Zu klein/.test(await text(h.locator('.v10-tipps'))), 'Tipp 10: Zu klein, der Bereich ist 11 bis 79');
  /* neues Spiel, dann nur mit der Mitte */
  await h.getByRole('button', { name: 'Neue Zahl' }).click();
  pruefe(/Versuche: 0/.test(await text(zaehler)) && await h.locator('.v10-tipps li').count() === 0, '„Neue Zahl“ setzt alles zurück');
  const folge = [];
  for (let i = 0; i < 7; i++) {
    await mitte.click();
    folge.push((await h.locator('.v10-tipps__zahl').first().innerText()).trim());
    if (i < 6) pruefe(await treffer.isHidden(), 'vor dem Treffer steht die geheime Zahl nicht da (Tipp ' + (i + 1) + ')');
  }
  pruefe(folge.join(',') === '50,75,62,68,65,63,64', 'die Mitten für 64: 50, 75, 62, 68, 65, 63, 64', folge);
  pruefe(/Versuche: 7/.test(await text(zaehler)) && await treffer.isVisible() && /Die Zahl war 64\./.test(await text(treffer)), 'nach dem Treffer: 7 Versuche, die Zahl war 64', await text(treffer));
  pruefe(/Richtig!/.test(await text(h.locator('.v10-tipps'))), 'der letzte Hinweis ist „Richtig!“');
  pruefe(await mitte.getAttribute('aria-disabled') === 'true' && await tippFeld.isDisabled(), 'nach dem Treffer sind Tippen und Mitte gesperrt');
  await mitte.click({ force: true });
  pruefe(/Versuche: 7/.test(await text(zaehler)), 'ein Klick auf den gesperrten Knopf ändert nichts');
  await h.getByRole('button', { name: 'Neue Zahl' }).click();
  pruefe(await treffer.isHidden() && await tippFeld.isEnabled(), 'nach „Neue Zahl“ ist wieder alles frei, der Treffer ist verborgen');
  pruefe((await h.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');
  pruefe(!/[–—]/.test(await h.innerText()), 'kein Gedankenstrich im Baustein');

  console.log('\n== Programmieraufgaben');
  const aufgabe = (id) => p.locator(`.a-task[data-id="${id}"]`);
  const setze = (id, code) => p.evaluate(([i, c]) => window.KursEditor.setValue(document.querySelector(`.a-task[data-id="${i}"] textarea`), c), [id, code]);
  const fertig = (id) => p.waitForFunction((i) => { const b = [...document.querySelectorAll(`.a-task[data-id="${i}"] button`)].find((x) => x.textContent === 'Prüfen'); return b && !b.disabled; }, id, { timeout: 120000 });
  const ergebnis = async (id) => (await aufgabe(id).locator('.a-results, .a-banner').allInnerTexts()).join(' ');
  const datei = (name) => fs.readFileSync(path.join(QUELLE, name), 'utf8');
  /* „Dein Spiel“ hat einen eigenen Erfolgssatz (data-erfolg) */
  const BESTANDEN = /(?:Alle \d+ Tests|Test) bestanden|Dein Spiel läuft\./;
  const laeufe = [['w-stufe2', 'a-stufe2'], ['w-stufe3', 'a-stufe3'], ['r-1', 'a-waermer'], ['d-1', 'a-palette'], ['w-stufe4', 'a-stufe4'],
    ['tr-5', 't-5'], ['w-raet', 'a-raet'], ['rw-1', 'roboter-1'], ['rw-2', 'roboter-2']];
  for (const [id, station] of laeufe) {
    await p.goto(BASIS + '/lektionen/v10-labor.html#' + station);
    await aufgabe(id).locator('.cm-editor').waitFor({ timeout: 30000 });
    if (id === 'r-1' || id.startsWith('rw-')) pruefe(await aufgabe(id).locator('svg.kr-bild .kr-figur').count() === 1, id + ': Lager ist vor dem ersten Lauf gezeichnet');
    await aufgabe(id).getByRole('button', { name: 'Prüfen', exact: true }).click();
    await fertig(id);
    pruefe(!BESTANDEN.test(await ergebnis(id)), id + ': Vorlage besteht nicht');
    for (const name of id === 'w-stufe4' ? [id + '.variante-2.py', id + '.solution.py'] : [id + '.solution.py']) {
      await setze(id, datei(name));
      await aufgabe(id).getByRole('button', { name: 'Prüfen', exact: true }).click();
      await fertig(id);
      await p.waitForFunction((i) => /(?:Alle \d+ Tests|Test) bestanden|Dein Spiel läuft\./.test([...document.querySelectorAll(`.a-task[data-id="${i}"] .a-results, .a-task[data-id="${i}"] .a-banner`)].map((e) => e.textContent).join(' ')), id, { timeout: 60000 }).catch(() => {});
      pruefe(BESTANDEN.test(await ergebnis(id)), name + ' besteht', (await ergebnis(id)).slice(0, 250));
    }
  }

  pruefe(probleme.length === 0, 'keine Skriptfehler', probleme.slice(0, 3));
} finally { await browser.close(); server.close(); }
console.log(fehler.length ? `\n${fehler.length} von ${ok.length + fehler.length} Prüfungen fehlgeschlagen.` : `\n${ok.length} von ${ok.length} Prüfungen bestanden.`);
process.exit(fehler.length ? 1 : 0);
