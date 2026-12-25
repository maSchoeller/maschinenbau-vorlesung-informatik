/* =============================================================
   pruefe-v12.mjs – Bausteine bytewerk, bestwert und fach, die Aufgabenliste und die 3D-Aufgabe im Browser (Termin 12)
   Aufruf:  node skripte/pruefe-v12.mjs [Ausgabeordner, Standard: dist]   (erst bauen)
   Startet einen kleinen statischen Server, kein Emulator nötig. Chromium, 1440×900.
   Die Lerneinheit wird im Ordner lektionen/ gesucht (Datei beginnt mit v12-, ist nicht das Labor).
   Geprüft: Byte-Werkstatt (Ausgangszustand mit „?“ und ohne Ergebnis, Startbytes, Kippen, UND 14 und 20, ODER 7E, XOR 6A, B wie A und
   XOR gleich 0000 0000, Ergebnis folgt den Schaltern), Bestwert merken (Ausgangszustand mit Startwert 1000, leere Tabelle, ohne Verlauf;
   Startwert 1000 gibt 6, 4, 4; Startwert 0 gibt 0, 0, 0; Versuche einstellbar, gespielte Runden gesperrt, nach drei Runden gesperrt;
   Von vorn), Liste mit Fächern (Ausgangszustand ohne Nummern und ohne Länge, Lesen von Fach 1 gibt 3, danach die Nummern 0 bis 3,
   Ändern, len, IndexError wörtlich, negative Nummern und Text abgelehnt, Von vorn), die Buchse in 3D, die Kette „Meinen Code laden“
   von Termin 10 bis „Noch einmal und Bestwert“, kein Gedankenstrich, keine Skriptfehler.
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
const seite = fs.existsSync(SEITEN) ? fs.readdirSync(SEITEN).find((n) => /^v12-.*\.html$/.test(n) && !/labor/.test(n)) : null;
if (!seite) { console.error('Lerneinheit von Termin 12 nicht gefunden in ' + SEITEN); process.exit(2); }
const TYPEN = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.py': 'text/plain; charset=utf-8' };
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
  await p.locator('[data-explorable="bytewerk"] .v12-bit').first().waitFor({ timeout: 30000 });
  const text = async (l) => (await l.innerText()).trim();
  const liste = async (l) => (await l.allInnerTexts()).map((x) => x.trim());

  console.log('\n== bytewerk');
  const b = p.locator('[data-explorable="bytewerk"]');
  const reihen = b.locator('.v12-reihe');
  const bitsA = reihen.nth(0).locator('.v12-bit'), bitsB = reihen.nth(1).locator('.v12-bit');
  const zellen = b.locator('.v12-erg__bit');
  const zahlen = b.locator('.v12-reihe--erg .v12-zahlen');
  const lesenBits = async (l) => (await l.locator('.v12-bit__zahl').allInnerTexts()).join('');
  const op = (n) => b.getByRole('button', { name: n, exact: true });
  pruefe(await bitsA.count() === 8 && await bitsB.count() === 8, 'zwei Bytes mit je acht Schaltern');
  pruefe(await lesenBits(reihen.nth(0)) === '01011100' && await lesenBits(reihen.nth(1)) === '00110110', 'Vorbelegung: A ist 0101 1100, B ist 0011 0110');
  pruefe((await liste(bitsA.locator('.v12-bit__wert'))).join(',') === '128,64,32,16,8,4,2,1', 'die Stellenwerte stehen an den Schaltern: 128 bis 1');
  pruefe((await liste(zellen)).join('') === '????????' && /dezimal \?, hex \?/.test(await text(zahlen)), 'im Ausgangszustand zeigt das Ergebnis nur „?“');
  const anfang = await text(b);
  pruefe(!/0001 0100|0111 1110|0110 1010|\b20\b|\b126\b|\b106\b|\b7E\b|\b6A\b|\b14\b/.test(anfang), 'im Ausgangszustand steht kein Ergebnis und kein Hexwert einer Verknüpfung da');
  pruefe((await b.locator('.v12-aktion[aria-pressed="true"]').count()) === 0, 'keine Verknüpfung ist gewählt');
  await op('UND').click();
  pruefe((await liste(zellen)).join('') === '00010100' && /dezimal 20, hex 14/.test(await text(zahlen)), 'A UND B: 0001 0100, dezimal 20, hex 14', await liste(zellen));
  pruefe(await op('UND').getAttribute('aria-pressed') === 'true', 'die gewählte Verknüpfung ist markiert');
  await op('ODER').click();
  pruefe((await liste(zellen)).join('') === '01111110' && /dezimal 126, hex 7E/.test(await text(zahlen)), 'A ODER B: 0111 1110, dezimal 126, hex 7E');
  await op('XOR').click();
  pruefe((await liste(zellen)).join('') === '01101010' && /dezimal 106, hex 6A/.test(await text(zahlen)), 'A XOR B: 0110 1010, dezimal 106, hex 6A');
  /* Bit kippen: A stellenwert 128 an (A wird 1101 1100 gleich 220, XOR mit 54 gleich 234) */
  await bitsA.nth(0).click();
  pruefe(await lesenBits(reihen.nth(0)) === '11011100' && await bitsA.nth(0).getAttribute('aria-pressed') === 'true', 'ein Klick kippt das Bit');
  pruefe((await liste(zellen)).join('') === '11101010' && /dezimal 234, hex EA/.test(await text(zahlen)), 'das Ergebnis folgt den Schaltern (220 XOR 54 gleich 234, EA)', await liste(zellen));
  await bitsA.nth(0).click();
  /* B wie A */
  await b.getByRole('button', { name: 'B wie A' }).click();
  pruefe(await lesenBits(reihen.nth(1)) === '01011100', 'B wie A: B hat die Bits von A');
  pruefe((await liste(zellen)).join('') === '00000000' && /dezimal 0, hex 00/.test(await text(zahlen)), 'A XOR A ist 0000 0000');
  await op('UND').click();
  pruefe((await liste(zellen)).join('') === '01011100', 'A UND A ist A');
  await bitsB.nth(7).click();
  await op('XOR').click();
  await bitsB.nth(7).click();
  pruefe((await liste(zellen)).join('') === '00000000', 'zweimal dasselbe Bit kippen bringt B zurück');
  pruefe((await b.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');
  pruefe(!/[–—]/.test(await text(b)), 'kein Gedankenstrich im Baustein');

  console.log('\n== bestwert');
  const w = p.locator('[data-explorable="bestwert"]');
  const startK = (n) => w.getByRole('button', { name: 'bestwert = ' + n, exact: true });
  const eine = w.getByRole('button', { name: 'Eine Runde' });
  const vonVorn = w.getByRole('button', { name: 'Von vorn' });
  const tab = w.locator('.v12-tabelle tbody tr');
  const code = w.locator('.v12-code__zeile');
  const zahlWert = w.locator('.v12-versuche__zahl');
  const ausgabe = w.locator('.v12-ausgabe');
  const bw = async () => (await liste(w.locator('.v12-tabelle tbody tr td:nth-child(3)'))).map((x) => x.replace(' (neu)', '')).join(',');
  pruefe(await startK(1000).getAttribute('aria-pressed') === 'true' && /bestwert = 1000/.test(await text(code.first())), 'im Ausgangszustand steht der Startwert auf 1000');
  pruefe((await liste(code.locator('.v12-code__text'))).join('|') === 'bestwert = 1000|weiter = "ja"|while weiter == "ja":|anzahl = spiel()|if anzahl < bestwert:|bestwert = anzahl|print("Bestwert:", bestwert)', 'das Hauptprogramm steht da');
  pruefe(await tab.count() === 0 && await ausgabe.evaluate((e) => e.classList.contains('is-leer')), 'im Ausgangszustand ist die Tabelle leer und nichts ausgegeben');
  pruefe((await liste(zahlWert)).join(',') === '6,4,7', 'Vorbelegung der Versuche: 6, 4, 7');
  pruefe(!/lief|übersprungen/.test(await text(w.locator('.v12-code'))), 'im Ausgangszustand ist keine Zeile als gelaufen markiert');
  await eine.click(); await eine.click(); await eine.click();
  pruefe(await tab.count() === 3 && await bw() === '6,4,4', 'Startwert 1000: bestwert danach 6, 4, 4', await bw());
  pruefe(/Bestwert: 6\nBestwert: 4\nBestwert: 4/.test(await text(ausgabe)), 'die Ausgabe zeigt je Runde Bestwert');
  pruefe(/übersprungen/.test(await text(code.nth(5))), 'in der dritten Runde ist „bestwert = anzahl“ übersprungen');
  pruefe(await eine.getAttribute('aria-disabled') === 'true', 'nach drei Runden ist „Eine Runde“ gesperrt');
  await eine.click({ force: true });
  pruefe(await tab.count() === 3, 'ein Klick auf den gesperrten Knopf ändert nichts');
  /* Startwert 0 */
  await startK(0).click();
  pruefe(await tab.count() === 0 && /bestwert = 0/.test(await text(code.first())) && await startK(0).getAttribute('aria-pressed') === 'true', 'der Wechsel des Startwerts setzt den Lauf zurück und ändert die Zeile');
  pruefe(await bw() === '', 'nach dem Wechsel zeigt die Tabelle nichts, auch nicht den Ausgang für Startwert 0');
  await eine.click(); await eine.click(); await eine.click();
  pruefe(await bw() === '0,0,0', 'Startwert 0: bestwert bleibt 0, 0, 0', await bw());
  pruefe(/Bestwert: 0\nBestwert: 0\nBestwert: 0/.test(await text(ausgabe)), 'die Ausgabe ist dreimal Bestwert: 0');
  /* Versuche einstellen und von vorn */
  await vonVorn.click();
  pruefe(await tab.count() === 0 && await eine.getAttribute('aria-disabled') === 'false', '„Von vorn“ leert die Tabelle und gibt „Eine Runde“ frei');
  await startK(1000).click();
  await w.getByRole('button', { name: 'Runde 1: ein Versuch mehr' }).click();
  await w.getByRole('button', { name: 'Runde 1: ein Versuch mehr' }).click({ force: true });
  pruefe((await liste(zahlWert)).join(',') === '7,4,7' && await w.getByRole('button', { name: 'Runde 1: ein Versuch mehr' }).getAttribute('aria-disabled') === 'true', 'Versuche gehen bis 7, dann ist Plus gesperrt');
  for (let i = 0; i < 8; i++) await w.getByRole('button', { name: 'Runde 3: ein Versuch weniger' }).click({ force: true });
  pruefe((await liste(zahlWert)).join(',') === '7,4,1' && await w.getByRole('button', { name: 'Runde 3: ein Versuch weniger' }).getAttribute('aria-disabled') === 'true', 'Versuche gehen bis 1, dann ist Minus gesperrt');
  await eine.click();
  await w.getByRole('button', { name: 'Runde 1: ein Versuch weniger' }).click({ force: true });
  pruefe((await liste(zahlWert))[0] === '7', 'eine gespielte Runde lässt sich nicht mehr ändern');
  await eine.click(); await eine.click();
  pruefe(await bw() === '7,4,1', 'Versuche 7, 4, 1 geben bestwert 7, 4, 1', await bw());
  pruefe((await w.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');
  pruefe(!/[–—]/.test(await text(w)), 'kein Gedankenstrich im Baustein');

  console.log('\n== fach');
  const f = p.locator('[data-explorable="fach"]');
  const felder = f.locator('input[type="text"]');
  const nrFeld = felder.nth(0), wertFeld = felder.nth(1);
  const faecher = f.locator('.v12-fach');
  const nummern = async () => (await liste(f.locator('.v12-fach__nr'))).join('');
  const lesenK = f.getByRole('button', { name: 'Lesen' }), aendernK = f.getByRole('button', { name: 'Ändern' }), lenK = f.getByRole('button', { name: 'len', exact: true });
  const meld = f.locator('.v12-meldung');
  const aus = f.locator('.v12-ausgabe');
  pruefe(await faecher.count() === 4 && (await liste(f.locator('.v12-fach__wert'))).join(',') === '7,3,9,4', 'vier Fächer mit 7, 3, 9, 4');
  pruefe(await nummern() === '', 'im Ausgangszustand tragen die Fächer keine Nummern');
  pruefe(!/len\(punkte\)/.test(await text(f)), 'im Ausgangszustand steht keine Länge da');
  pruefe(await aus.evaluate((e) => e.classList.contains('is-leer')) && await meld.isHidden(), 'im Ausgangszustand steht keine Ausgabe und keine Meldung da');
  await nrFeld.fill('1');
  await lesenK.click();
  pruefe(/>>> punkte\[1\]\n3/.test(await text(aus)), 'punkte[1] liefert 3', await text(aus));
  pruefe(await nummern() === '0123', 'nach dem ersten Lesen erscheinen die Nummern 0 bis 3', await nummern());
  pruefe(/gelesen/.test(await text(faecher.nth(1))), 'das gelesene Fach ist markiert, auch mit Wort');
  await nrFeld.fill('0');
  await p.keyboard.press('Enter');
  pruefe(/punkte\[0\]\n7/.test(await text(aus)), 'mit Enter im Nummernfeld liest der Baustein: punkte[0] ist 7');
  await lenK.click();
  pruefe(/>>> len\(punkte\)\n4/.test(await text(aus)), 'len zeigt 4');
  await nrFeld.fill('4');
  await lesenK.click();
  pruefe(/IndexError: list index out of range/.test(await text(aus)), 'Nummer 4 gibt IndexError: list index out of range', await text(aus));
  await nrFeld.fill('2'); await wertFeld.fill('11');
  await aendernK.click();
  pruefe((await liste(f.locator('.v12-fach__wert'))).join(',') === '7,3,11,4' && /punkte = \[7, 3, 11, 4\]/.test(await text(f)), 'Ändern: punkte[2] = 11 ergibt [7, 3, 11, 4]');
  pruefe(/geändert/.test(await text(faecher.nth(2))), 'das geänderte Fach ist markiert, auch mit Wort');
  await nrFeld.fill('6'); await wertFeld.fill('1');
  await aendernK.click();
  pruefe(/IndexError: list assignment index out of range/.test(await text(aus)) && /punkte = \[7, 3, 11, 4\]/.test(await text(f)), 'Ändern bei Nummer 6: IndexError wie Python, die Liste bleibt');
  await nrFeld.fill('-1');
  await lesenK.click();
  pruefe(await nrFeld.getAttribute('aria-invalid') === 'true' && /Hier zählt der Baustein von 0 an\./.test(await text(meld)), 'eine negative Nummer wird abgelehnt', await text(meld));
  await nrFeld.fill('x');
  await lesenK.click();
  pruefe(/Schreib eine Nummer von 0 bis 9\./.test(await text(meld)), 'Text als Nummer wird abgelehnt');
  await nrFeld.fill('1'); await wertFeld.fill('abc');
  await aendernK.click();
  pruefe(await wertFeld.getAttribute('aria-invalid') === 'true' && /ganze Zahl von 0 bis 999/.test(await text(meld)), 'Text als neue Zahl wird abgelehnt');
  await nrFeld.fill('2');
  pruefe(await meld.isHidden(), 'beim Tippen verschwindet die Meldung');
  pruefe((await f.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');
  await f.getByRole('button', { name: 'Von vorn' }).click();
  pruefe(await nummern() === '' && (await liste(f.locator('.v12-fach__wert'))).join(',') === '7,3,9,4' && !/len\(punkte\)/.test(await text(f)) && await aus.evaluate((e) => e.classList.contains('is-leer')), '„Von vorn“ stellt den Ausgangszustand wieder her');
  pruefe(!/[–—]/.test(await text(f)), 'kein Gedankenstrich im Baustein');

  console.log('\n== Aufgabenliste');
  const LABOR = BASIS + '/lektionen/v12-labor.html#';
  const INHALT = path.resolve(HIER, '..', 'inhalte', 'v12', 'labor');
  for (const id of ['a-grenze', 't-3', 'a-liste', 't-4', 'a-buchse', 'a-plan', 'a-haupt', 'roboter-1', 'roboter-2']) {
    await p.goto(LABOR + id);
    await p.locator('#' + id).waitFor({ state: 'visible', timeout: 30000 });
    pruefe(await p.locator('#' + id + ' .a-task').count() === 1, id + ': Station mit genau einer Aufgabe');
  }

  console.log('\n== 3D: Buchse');
  /* eigene Seite, damit nichts vom Durchblättern stehen bleibt */
  const q = await ctx.newPage();
  q.on('pageerror', (e) => probleme.push(String(e.message || e)));
  await q.goto(LABOR + 'a-buchse');
  const d1 = q.locator('.a-task[data-id="d-1"]');
  await d1.locator('.cm-editor').waitFor({ timeout: 30000 });
  await q.evaluate((c) => window.KursEditor.setValue(document.querySelector('.a-task[data-id="d-1"] textarea'), c), fs.readFileSync(path.join(INHALT, 'd-1.solution.py'), 'utf8'));
  await d1.getByRole('button', { name: 'Ausführen', exact: true }).click();
  await d1.locator('input:visible').first().waitFor({ timeout: 120000 });
  await q.waitForTimeout(300);
  await q.keyboard.type('45'); await q.keyboard.press('Enter');
  await d1.locator('.v3d__info').waitFor({ timeout: 120000 });
  pruefe(/60/.test(await text(d1.locator('.v3d__info'))), 'd-1: die Buchse mit 45 mm Bohrung wird gezeigt', await text(d1.locator('.v3d__info')));
  const pruefen = d1.getByRole('button', { name: 'Prüfen', exact: true });
  await pruefen.click();
  await q.waitForFunction(() => /bestanden|gelöst|geschafft/i.test(document.querySelector('.a-task[data-id="d-1"] .a-results, .a-task[data-id="d-1"] .a-banner')?.innerText || ''), null, { timeout: 120000 }).catch(() => {});
  const erg = await d1.locator('.a-results, .a-banner').first().innerText();
  pruefe(/bestanden|gelöst|geschafft/i.test(erg) && !/Fehler/.test(erg), 'd-1: die Musterlösung besteht im Browser', erg.slice(0, 200));

  console.log('\n== Kette „Meinen Code laden“');
  /* Code aus Termin 10 landet in „Begrenzte Versuche“, der von dort in „Noch einmal und Bestwert“ */
  const setze = (id, c) => q.evaluate(([i, x]) => window.KursEditor.setValue(document.querySelector(`.a-task[data-id="${i}"] textarea`), x), [id, c]);
  const lies = (id) => q.evaluate((i) => window.KursEditor.getValue(document.querySelector(`.a-task[data-id="${i}"] textarea`)), id);
  await q.goto(BASIS + '/lektionen/v10-labor.html#a-stufe4');
  await q.locator('.a-task[data-id="w-stufe4"] .cm-editor').first().waitFor({ state: 'attached', timeout: 30000 });
  await setze('w-stufe4', '# Spiel aus Termin 10\n');
  await q.waitForTimeout(1500);
  for (const [station, id, davor] of [['a-grenze', 'w-grenze', '# Spiel aus Termin 10'], ['a-haupt', 'w-haupt', '# Spiel mit Grenze']]) {
    await q.goto(BASIS + '/lektionen/v12-labor.html?s=' + station + '#' + station);
    const a = q.locator(`.a-task[data-id="${id}"]`);
    await a.locator('.cm-editor').waitFor({ timeout: 30000 });
    await a.getByRole('button', { name: 'Meinen Code laden', exact: true }).click();
    pruefe((await lies(id)).trim() === davor, id + ': der Code der Vorstufe wird geladen', (await lies(id)).slice(0, 60));
    await setze(id, '# Spiel mit Grenze\n');
    await q.waitForTimeout(1500);
  }

  pruefe(probleme.length === 0, 'keine Skriptfehler', probleme.slice(0, 3));
} finally { await browser.close(); server.close(); }
console.log(fehler.length ? `\n${fehler.length} von ${ok.length + fehler.length} Prüfungen fehlgeschlagen.` : `\n${ok.length} von ${ok.length} Prüfungen bestanden.`);
process.exit(fehler.length ? 1 : 0);
