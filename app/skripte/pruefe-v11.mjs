/* =============================================================
   pruefe-v11.mjs – Termin 11 im Browser: Bausteine zeichen, scheibe, durchgehen, ordchr, die zwei Übungen der Theorie
   und jede Code-Aufgabe (Vorlage besteht nicht, Lösung besteht). Optional Fotos beider Seiten.
   Aufruf:  node skripte/pruefe-v11.mjs [Ausgabeordner, Standard: dist] [--port 4511] [--bilder <Ordner>]   (erst bauen)
   Startet einen kleinen statischen Server, kein Emulator nötig. Chromium.
   ============================================================= */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const option = (n) => (args.includes(n) ? args.splice(args.indexOf(n), 2)[1] : null);
const PORT = Number(option('--port') || 0);
const BILDER = option('--bilder');
const WURZEL = path.resolve(HIER, '..', args[0] || 'dist');
const QUELLE = path.join(HIER, '..', 'inhalte', 'v11');
if (!fs.existsSync(WURZEL)) { console.error('Ausgabeordner fehlt: ' + WURZEL); process.exit(2); }
const TYPEN = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.zip': 'application/zip', '.whl': 'application/zip', '.py': 'text/plain; charset=utf-8', '.mp4': 'video/mp4', '.vtt': 'text/vtt' };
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
const THEORIE = BASIS + '/lektionen/v11-geheimbotschaften.html', PROG = BASIS + '/lektionen/v11-labor.html';

const ok = [], fehler = [];
function pruefe(b, text, info) {
  const z = text + (info !== undefined ? ' – ' + JSON.stringify(info) : '');
  (b ? ok : fehler).push(z);
  console.log((b ? '  ok      ' : '  FEHLER  ') + z);
}
const lies = (p) => fs.readFileSync(path.join(QUELLE, p), 'utf8').replace(/\r\n/g, '\n');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
try {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 748 }, hasTouch: true, locale: 'de-DE', serviceWorkers: 'block' });
  const p = await ctx.newPage();
  const probleme = [];
  p.on('pageerror', (e) => probleme.push(String(e.message || e)));

  console.log('\n== Theorie: Bausteine');
  await p.goto(THEORIE);
  await p.locator('.v11-karte').first().waitFor({ timeout: 30000 });
  const z = p.locator('[data-explorable="zeichen"]');
  await z.locator('input').fill('5A');
  pruefe((await z.locator('.v11-karte__code').allInnerTexts()).join() === '53,65', 'zeichen: 5 ist 53, A ist 65');

  const s = p.locator('[data-explorable="scheibe"]');
  const rad = s.locator('.v11-rad'), erg = s.locator('.v11-ergebnis');
  pruefe(await erg.innerText() === 'KDOOR', 'scheibe: HALLO mit 3 ist KDOOR', await erg.innerText());
  const vorher = await s.boundingBox();
  await s.getByRole('button', { name: 'Schlüssel vergrößern' }).click();
  pruefe(await rad.getAttribute('aria-valuenow') === '4', 'scheibe: Plus-Knopf');
  await rad.focus(); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft');
  pruefe(await rad.getAttribute('aria-valuenow') === '2' && await erg.innerText() === 'JCNNQ', 'scheibe: Pfeiltasten');
  await s.getByRole('button', { name: 'Entschlüsseln' }).click();
  await s.locator('input').fill('jcnnq!1');
  pruefe(await erg.innerText() === 'HALLO', 'scheibe: eigener Text, klein getippt, zurück', await erg.innerText());
  await rad.scrollIntoViewIfNeeded();
  const r = await rad.boundingBox(), mx = r.x + r.width / 2, my = r.y + r.height / 2, rr = r.width * 0.3;
  await p.mouse.move(mx + rr, my); await p.mouse.down();
  for (let w = 0; w <= 90; w += 10) await p.mouse.move(mx + rr * Math.cos(w * Math.PI / 180), my + rr * Math.sin(w * Math.PI / 180));
  await p.mouse.up();
  const nachZug = Number(await rad.getAttribute('aria-valuenow'));
  pruefe(nachZug !== 2, 'scheibe: Ziehen dreht', nachZug);
  const nachher = await s.boundingBox();
  pruefe(Math.abs(vorher.height - nachher.height) < 1, 'scheibe: nichts springt', [vorher.height, nachher.height]);
  for (const b of await s.locator('button').all()) { const k = await b.boundingBox(); if (k.height < 44 || k.width < 44) pruefe(false, 'Knopf kleiner als 44 px', k); }

  console.log('\n== Theorie: Übungen');
  const aufgabe = (id) => p.locator(`.a-task[data-id="${id}"]`);
  const pruefKnopf = (id) => aufgabe(id).getByRole('button', { name: 'Prüfen', exact: true });
  const fertig = (id) => p.waitForFunction((i) => { const b = [...document.querySelectorAll(`.a-task[data-id="${i}"] button`)].find((x) => x.textContent === 'Prüfen'); return b && !b.disabled; }, id, { timeout: 120000 });
  const bestanden = (id) => p.waitForFunction((i) => /(?:Alle \d+ Tests|Test) bestanden/.test(document.querySelector(`.a-task[data-id="${i}"]`).textContent), id, { timeout: 90000 }).then(() => true, () => false);
  const luecken = aufgabe('g-codes').locator('input');
  for (const [i, w] of ['67', '90', 'H', 'B', 'D'].entries()) await luecken.nth(i).fill(w);
  /* in der Theorie liegen die Knöpfe im Fuß der Übungskarte, nicht in der Aufgabe selbst */
  const karte = p.locator('#u-g-codes');
  await karte.getByRole('button', { name: 'Prüfen', exact: true }).click();
  pruefe(await p.waitForFunction(() => /(?:Alle \d+ Tests|Test) bestanden/.test(document.querySelector('#u-g-codes').textContent), null, { timeout: 90000 }).then(() => true, () => false), 'g-codes: richtig ausgefüllt besteht');
  pruefe(await aufgabe('g-scheibe').count() === 1 && /HAUS verschlüsseln/.test(await aufgabe('g-scheibe').innerText()), 'g-scheibe: Tabelle steht da');
  pruefe(await p.locator('#video-theorie video, video').count() >= 1, 'Video in der Theorie');

  console.log('\n== Programmieren: Bausteine');
  await p.goto(PROG + '#g-text');
  const d = p.locator('[data-explorable="durchgehen"]');
  await d.locator('button').first().waitFor({ timeout: 30000 });
  await d.getByRole('button', { name: 'Nächste Runde' }).click();
  await d.getByRole('button', { name: 'Nächste Runde' }).click();
  pruefe(/AABB/.test(await d.locator('tbody').innerText()), 'durchgehen: nach zwei Runden AABB');
  await p.goto(PROG + '#g-ord');
  const o = p.locator('[data-explorable="ordchr"]');
  await o.getByRole('button', { name: 'Buchstabe davor' }).click();
  pruefe(/ord\("Z"\)\s+→ 90/.test(await o.innerText()) && /→ 25/.test(await o.innerText()), 'ordchr: vor A kommt Z, 90 und 25');

  console.log('\n== Code-Aufgaben');
  const setze = (id, code) => p.evaluate(([i, c]) => window.KursEditor.setValue(document.querySelector(`.a-task[data-id="${i}"] textarea`), c), [id, code]);
  await p.goto(PROG + '#g-weiter');
  const g1 = aufgabe('g-1').locator('input');
  await g1.first().waitFor({ timeout: 30000 });
  for (const [i, w] of ['65', '%', '26', 'chr'].entries()) await g1.nth(i).fill(w);
  await pruefKnopf('g-1').click();
  pruefe(await bestanden('g-1'), 'g-1: richtig ausgefüllt besteht');
  for (const [id, station, lager] of [['g-r1', 'g-botschaft', 2], ['g-2', 'g-verschluesseln', 0], ['g-3', 'g-geknackt', 0], ['g-4', 'g-deine', 0], ['g-6', 'g-loeffel', 0], ['g-r2', 'g-x-schilder', 2], ['g-7', 'g-x-bits', 0], ['g-8', 'g-x-finden', 0], ['g-9', 'g-x-wort', 0]]) {
    await p.goto(PROG + '#' + station);
    await aufgabe(id).locator('.cm-editor').waitFor({ timeout: 30000 });
    if (lager) pruefe(await aufgabe(id).locator('svg.kr-bild .kr-figur').count() === 1, id + ': Lager ist vor dem ersten Lauf gezeichnet');
    await pruefKnopf(id).click(); await fertig(id);
    pruefe(!/(?:Alle \d+ Tests|Test) bestanden/.test(await aufgabe(id).innerText()), id + ': Vorlage besteht nicht');
    await setze(id, lies(`labor/${id}.solution.py`));
    await pruefKnopf(id).click(); await fertig(id);
    pruefe(await bestanden(id), id + ': Lösung besteht');
  }
  await p.goto(PROG + '#g-zaehlen');
  await aufgabe('g-5').locator('textarea, .cm-content').first().waitFor({ state: 'attached', timeout: 30000 });
  pruefe(/Buchstaben zählen/.test(await p.locator('#g-zaehlen').innerText()), 'g-5: Plan und Klausurfeld');
  await p.goto(PROG + '#g-deine');
  pruefe(await p.locator('#g-deine video').count() === 1, 'Video „Zum Nachschauen“ steht bei Deine Botschaft');
  pruefe(probleme.length === 0, 'keine Skriptfehler', probleme.slice(0, 3));

  if (BILDER) {
    fs.mkdirSync(BILDER, { recursive: true });
    for (const [breite, hoehe] of [[1180, 748], [820, 1106], [1440, 900]]) {
      const c = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: breite < 1440, locale: 'de-DE', serviceWorkers: 'block' });
      const q = await c.newPage();
      await q.goto(THEORIE); await q.locator('.v11-karte').first().waitFor({ timeout: 30000 });
      await q.screenshot({ path: path.join(BILDER, `theorie-${breite}-kopf.png`) });
      for (const id of ['g-zeichen', 'g-caesar', 'g-schluessel', 'g-selbstcheck']) {
        await q.locator('#' + id).screenshot({ path: path.join(BILDER, `theorie-${breite}-${id}.png`) });
      }
      for (const st of ['g-auftakt', 'g-text', 'g-botschaft', 'g-ord', 'g-weiter', 'g-verschluesseln', 'g-geknackt', 'g-deine', 'g-check', 'g-zaehlen', 'g-loeffel', 'g-x-schilder', 'g-x-wort']) {
        await q.goto(PROG + '#' + st); await q.waitForTimeout(900);
        await q.screenshot({ path: path.join(BILDER, `prog-${breite}-${st}.png`) });
        if (st === 'g-text' || st === 'g-ord') await q.locator('#' + st).screenshot({ path: path.join(BILDER, `prog-${breite}-${st}-ganz.png`) });
      }
      await q.goto(PROG + '#g-auftakt'); await q.waitForTimeout(500);
      await q.locator('.k-wahl, #lab-list-toggle, button:has-text("/9")').first().click().catch(() => {});
      await q.waitForTimeout(500);
      await q.screenshot({ path: path.join(BILDER, `prog-${breite}-liste.png`) });
      await c.close();
    }
  }
} finally { await browser.close(); server.close(); }
console.log(fehler.length ? `\n${fehler.length} von ${ok.length + fehler.length} Prüfungen fehlgeschlagen.` : `\n${ok.length} von ${ok.length} Prüfungen bestanden.`);
process.exit(fehler.length ? 1 : 0);
