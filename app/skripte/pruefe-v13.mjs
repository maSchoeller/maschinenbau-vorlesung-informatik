/* =============================================================
   pruefe-v13.mjs – Termin 13 im Browser: Bausteine nachbar, merker und wort, Bolzen in 3D und die Roboteraufgaben
   Aufruf:  node skripte/pruefe-v13.mjs [Ausgabeordner, Standard: dist]   (erst bauen)
   Startet einen kleinen statischen Server, kein Emulator nötig. Chromium, 1440×900.
   Die Lerneinheit wird im Ordner lektionen/ gesucht (Datei beginnt mit v13-, ist nicht das Labor).
   Der Zufall der Seite folgt einer festen Folge (Math.random): Beim Startwort Rom kommt der Satz
   „Rom ist die Hauptstadt von Deutschland .“, danach „Rom ist eine große Stadt .“.
   Geprüft: nächster Nachbar (Ausgangszustand ohne Punkt, Vorschlag und Linien; Regler und Klick ins Feld; 3, 6 gibt Sport bei einem und
   Lernen bei drei Nachbarn; Abstand 0,41; Beschriftung; Tastatur), Merker (Ausgangszustand leer, Zähler 0, kein Ergebnis; gemischt 2-mal,
   aufsteigend 0-mal, absteigend 5-mal, mit Doppeltem 2-mal; von vorn), nächstes Wort (Ausgangszustand ohne Startwort, Balken, Zähler und
   Urteil; Prozente nach von; Satzzähler; von vorn), kein Gedankenstrich, keine Skriptfehler.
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
const seite = fs.existsSync(SEITEN) ? fs.readdirSync(SEITEN).find((n) => /^v13-.*\.html$/.test(n) && !/labor/.test(n)) : null;
if (!seite) { console.error('Lerneinheit von Termin 13 nicht gefunden in ' + SEITEN); process.exit(2); }
const TYPEN = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.zip': 'application/zip', '.whl': 'application/zip', '.py': 'text/plain; charset=utf-8' };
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
const QUELLE = path.join(HIER, '..', 'inhalte', 'v13', 'labor');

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
  await p.addInitScript(() => {
    const folge = [0.9, 0.1, 0.9, 0.9, 0.5, 0.9, 0.9, 0.7, 0.9, 0.9, 0.9];
    window.__zi = 0;
    Math.random = () => folge[window.__zi++ % folge.length];
  });
  await p.goto(BASIS + '/lektionen/' + seite);
  await p.locator('[data-explorable="nachbar"] svg').first().waitFor({ timeout: 30000 });
  const text = async (l) => (await l.innerText()).trim();

  console.log('\n== nachbar');
  const n = p.locator('[data-explorable="nachbar"]');
  const regler = n.locator('input[type="range"]');
  const ergebnis = n.locator('.v13-ergebnis');
  const feld = n.locator('svg.v13-feld');
  const ein = n.getByRole('button', { name: '1 Nachbar', exact: true });
  const drei = n.getByRole('button', { name: '3 Nachbarn', exact: true });
  pruefe(await feld.locator('circle.v13-m--lernen').count() === 5 && await feld.locator('rect.v13-m--sport').count() === 5, 'im Ausgangszustand stehen zehn Beispiele da: fünf Kreise, fünf Quadrate');
  pruefe(await feld.locator('polygon').count() === 0 && await feld.locator('.v13-linie').count() === 0, 'im Ausgangszustand gibt es keinen neuen Punkt und keine Linien');
  pruefe(await ergebnis.isHidden() && !/Vorschlag/.test(await n.innerText()), 'im Ausgangszustand gibt es keinen Vorschlag');
  pruefe(await ein.getAttribute('aria-pressed') === 'true' && await drei.getAttribute('aria-pressed') === 'false', '„1 Nachbar“ ist eingestellt');
  pruefe((await n.locator('output').allInnerTexts()).join('|') === '–|–', 'die Regler zeigen noch keine Zahl', await n.locator('output').allInnerTexts());
  pruefe(/ausgedacht/i.test(await n.innerText()), 'der Hinweis auf ausgedachte Lieder steht da');
  await regler.nth(0).fill('3');
  pruefe(await feld.locator('polygon').count() === 1, 'nach dem Einstellen steht der neue Punkt als Raute da');
  await regler.nth(1).fill('6');
  pruefe(await text(ergebnis) === 'Vorschlag: Sport', 'Tempo 3, Lautstärke 6, 1 Nachbar: Vorschlag Sport', await text(ergebnis));
  pruefe(await feld.locator('.v13-linie').count() === 1 && /0,41/.test(await text(n.locator('.v13-nachbarn'))), 'eine Linie zum nächsten Beispiel, Abstand 0,41', await text(n.locator('.v13-nachbarn')));
  await drei.click();
  pruefe(await text(ergebnis) === 'Vorschlag: Lernen' && await feld.locator('.v13-linie').count() === 3, 'mit 3 Nachbarn: Vorschlag Lernen, drei Linien');
  pruefe(await drei.getAttribute('aria-pressed') === 'true', '„3 Nachbarn“ ist markiert');
  /* Klick ins Feld: Tempo 7, Lautstärke 6 */
  await feld.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  let box = await feld.boundingBox();
  const sk = box.width / 380, R = 36, F = 380;
  const px = (x) => box.x + (R + (x / 10) * (F - 2 * R)) * sk, py = (y) => box.y + (F - R - (y / 10) * (F - 2 * R)) * sk;
  await p.mouse.click(px(7), py(6));
  pruefe(await regler.nth(0).inputValue() === '7' && await regler.nth(1).inputValue() === '6', 'ein Klick ins Feld setzt beide Regler', [await regler.nth(0).inputValue(), await regler.nth(1).inputValue()]);
  pruefe(await text(ergebnis) === 'Vorschlag: Sport', '7, 6 mit 3 Nachbarn: Sport');
  await ein.click();
  await feld.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  box = await feld.boundingBox();
  await p.mouse.click(px(10), py(0));
  pruefe(await text(ergebnis) === 'Vorschlag: Lernen', '10, 0 mit 1 Nachbar: Lernen (Abstand 5,63)', await text(n.locator('.v13-nachbarn')));
  await regler.nth(0).focus();
  await p.keyboard.press('ArrowLeft');
  pruefe(await regler.nth(0).inputValue() === '9', 'die Regler gehen mit der Tastatur');
  pruefe((await n.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');

  console.log('\n== merker');
  const m = p.locator('[data-explorable="merker"]');
  const weiter = m.getByRole('button', { name: 'Nächstes Element' });
  const vonVorn = m.getByRole('button', { name: 'Von vorn' });
  const wahl = m.locator('select');
  const zaehler = m.locator('.v13-zaehler');
  const merkerWert = m.locator('.v13-merker__wert');
  pruefe(await text(merkerWert) === 'leer' && /0-mal neu gesetzt/.test(await text(zaehler)), 'im Ausgangszustand: Merker leer, Zähler 0');
  pruefe(await m.locator('.v13-ergebnis').isHidden() && !/kleinste Zahl/.test(await m.innerText()), 'im Ausgangszustand fehlt das Ergebnis');
  pruefe(await m.locator('.v13-kasten.is-jetzt').count() === 0, 'im Ausgangszustand ist kein Element hervorgehoben');
  pruefe((await m.locator('.v13-kasten__wert').allInnerTexts()).join(',') === '5,3,8,1,9,2', 'die gemischte Liste ist eingestellt');
  const lauf = async (schluessel) => {
    await wahl.selectOption(schluessel);
    for (let i = 0; i < 6; i++) await weiter.click();
    return { z: await text(zaehler), erg: await text(m.locator('.v13-ergebnis')) };
  };
  await weiter.click();
  pruefe(await text(merkerWert) === '5' && /0-mal/.test(await text(zaehler)), 'das erste Element wird der Merker und zählt nicht');
  pruefe(await m.locator('.v13-kasten.is-jetzt .v13-kasten__wert').innerText() === '5', 'das aktuelle Element ist hervorgehoben');
  await weiter.click();
  pruefe(await text(merkerWert) === '3' && /1-mal/.test(await text(zaehler)), 'die 3 ist kleiner: Merker 3, 1-mal');
  for (let i = 0; i < 4; i++) await weiter.click();
  pruefe(/2-mal neu gesetzt/.test(await text(zaehler)) && /kleinste Zahl ist 1/.test(await text(m.locator('.v13-ergebnis'))), 'gemischt: 2-mal, kleinste Zahl 1', await text(zaehler));
  pruefe(await weiter.getAttribute('aria-disabled') === 'true', 'am Ende ist „Nächstes Element“ gesperrt');
  await vonVorn.click();
  pruefe(await text(merkerWert) === 'leer' && /0-mal/.test(await text(zaehler)) && await m.locator('.v13-ergebnis').isHidden(), '„Von vorn“ setzt alles zurück');
  let r = await lauf('aufsteigend');
  pruefe(/0-mal/.test(r.z) && /kleinste Zahl ist 1/.test(r.erg), 'aufsteigend: 0-mal', r.z);
  r = await lauf('absteigend');
  pruefe(/5-mal/.test(r.z) && /kleinste Zahl ist 1/.test(r.erg), 'absteigend: 5-mal', r.z);
  r = await lauf('doppelt');
  pruefe(/2-mal/.test(r.z) && /kleinste Zahl ist 1/.test(r.erg), 'mit Doppeltem: 2-mal', r.z);
  await wahl.selectOption('doppelt');
  await weiter.click(); await weiter.click(); await weiter.click(); await weiter.click();
  pruefe(/Der Merker bleibt/.test(await text(m.locator('.v13-jetzt'))) && /1-mal/.test(await text(zaehler)) && await text(merkerWert) === '3', 'die zweite 3 setzt den Merker nicht neu', await text(m.locator('.v13-jetzt')));
  pruefe((await m.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');

  console.log('\n== wort');
  await p.evaluate(() => { window.__zi = 0; }); /* feste Folge ab hier, egal wie viel Zufall die Bausteine davor verbraucht haben */
  const w = p.locator('[data-explorable="wort"]');
  const ziehWort = w.getByRole('button', { name: 'Nächstes Wort ziehen' });
  const ziehGanz = w.getByRole('button', { name: 'Ganzen Satz ziehen' });
  const wVonVorn = w.getByRole('button', { name: 'Von vorn' });
  const satz = w.locator('.v13-satz');
  const balken = w.locator('.v13-balken__zeile');
  pruefe(await w.locator('.v13-trainingstext li').count() === 6, 'der Trainingstext mit sechs Sätzen steht immer da');
  pruefe(await balken.count() === 0 && await w.locator('.v13-zaehler').isHidden(), 'im Ausgangszustand gibt es keine Balken und keinen Zähler');
  pruefe(/Noch kein Startwort/.test(await text(satz)), 'im Ausgangszustand ist kein Startwort gewählt');
  pruefe(await w.locator('button.v13-wahl[aria-pressed="true"]').count() === 0, 'kein Startwort ist markiert');
  pruefe(await ziehWort.getAttribute('aria-disabled') === 'true' && await ziehGanz.getAttribute('aria-disabled') === 'true', 'ohne Startwort ist das Ziehen gesperrt');
  pruefe(!/genauso oft|gleich oft|gleich wahrscheinlich/.test(await w.innerText()), 'die Antwort auf die Vermutung steht nicht da');
  await w.getByRole('button', { name: 'Rom', exact: true }).click();
  pruefe(await text(satz) === 'Rom' && await balken.count() === 1 && /Wie geht es nach Rom weiter\?/.test(await w.innerText()), 'Startwort Rom: ein Balken zu „ist“', await text(satz));
  pruefe(/2 von 2 \(100 %\)/.test(await text(balken.first())), 'nach Rom folgt ist (2 von 2, 100 %)');
  await ziehWort.click();
  await ziehWort.click();
  pruefe(await text(satz) === 'Rom ist die', 'zweites Wort: die (Zufall 0,1)', await text(satz));
  pruefe((await balken.allInnerTexts()).join('|').replace(/\s+/g, ' ') === 'Hauptstadt 3 von 3 (100 %)', 'nach die folgt Hauptstadt', await balken.allInnerTexts());
  await ziehWort.click(); await ziehWort.click();
  pruefe(await text(satz) === 'Rom ist die Hauptstadt von', 'der Satz ist bei von angekommen');
  const nachVon = (await balken.allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim());
  pruefe(nachVon.length === 3 && nachVon.every((x) => /1 von 3 \(33 %\)/.test(x)), 'nach von: Frankreich, Deutschland, Italien je 1 von 3 (33 %)', nachVon);
  pruefe(await w.locator('.v13-zaehler').isHidden() && !/stimmt/.test(await text(w.locator('.v13-gezogen'))), 'vor dem Ende des Satzes steht noch kein Urteil und kein Zähler');
  await ziehWort.click(); await ziehWort.click();
  pruefe(await text(satz) === 'Rom ist die Hauptstadt von Deutschland .', 'der Satz ist zu Ende: Deutschland (Zufall 0,5)', await text(satz));
  pruefe(/stimmt nicht/.test(await text(w.locator('.v13-gezogen'))) && /Sätze: 1, davon falsch: 1/.test(await text(w.locator('.v13-zaehler'))), 'der Satz stimmt nicht, Zähler „Sätze: 1, davon falsch: 1“');
  pruefe(await ziehWort.getAttribute('aria-disabled') === 'false', 'nach dem Satz geht das Ziehen weiter (neuer Satz ab Rom)');
  await ziehGanz.click();
  pruefe(/Sätze: 2, davon falsch: 1/.test(await text(w.locator('.v13-zaehler'))) && await text(satz) === 'Rom ist eine große Stadt .', 'ganzer Satz: Rom ist eine große Stadt, Sätze 2, falsch 1', await text(satz));
  pruefe(await w.locator('.v13-gezogen li').count() === 2 && !/stimmt/.test(await text(w.locator('.v13-gezogen li').first())), 'ein Satz über eine große Stadt bekommt kein Urteil');
  await w.getByRole('button', { name: 'Paris', exact: true }).click();
  pruefe(await text(satz) === 'Paris' && /Sätze: 2/.test(await text(w.locator('.v13-zaehler'))), 'ein anderes Startwort beginnt einen neuen Satz, der Zähler bleibt');
  await wVonVorn.click();
  pruefe(/Noch kein Startwort/.test(await text(satz)) && await balken.count() === 0 && await w.locator('.v13-zaehler').isHidden() && await w.locator('.v13-gezogen li').count() === 0, '„Von vorn“ setzt alles zurück');
  pruefe((await w.locator('[role="status"]').innerText()).length > 0, 'die Live-Ansage hat einen Text');

  console.log('\n== alle');
  for (const [name, l] of [['nachbar', n], ['merker', m], ['wort', w]]) {
    const t = (await l.innerText()).replace(/^–$/gm, '');
    pruefe(!/[—]|\s–\s/.test(t), 'kein Gedankenstrich im Baustein ' + name);
  }
  console.log('\n== Programmieren: Roboter und 3D');
  const aufgabe = (id) => p.locator(`.a-task[data-id="${id}"]`);
  const setze = (id, code) => p.evaluate(([i, c]) => window.KursEditor.setValue(document.querySelector(`.a-task[data-id="${i}"] textarea`), c), [id, code]);
  const fertig = (id) => p.waitForFunction((i) => { const b = [...document.querySelectorAll(`.a-task[data-id="${i}"] button`)].find((x) => x.textContent === 'Prüfen'); return b && !b.disabled; }, id, { timeout: 120000 });
  const ergebnisText = (id) => aufgabe(id).locator('.a-results, .a-banner').first().innerText();
  const BESTANDEN = /(?:Alle \d+ Tests|Test) bestanden/;
  for (const [id, station, lager] of [['d-1', 'a-bolzen', 0], ['rw-1', 'roboter-1', 4], ['rw-2', 'roboter-2', 3]]) {
    await p.goto(BASIS + '/lektionen/v13-labor.html#' + station);
    await aufgabe(id).locator('.cm-editor').waitFor({ timeout: 30000 });
    if (lager) pruefe(await aufgabe(id).locator('svg.kr-bild .kr-figur').count() === 1, id + ': Lager ist vor dem ersten Lauf gezeichnet');
    else {
      await aufgabe(id).getByRole('button', { name: 'Ausführen', exact: true }).click();
      await fertig(id);
      await aufgabe(id).locator('.v3d__info').waitFor({ timeout: 60000 });
      await aufgabe(id).locator('canvas:visible').first().waitFor({ timeout: 60000 }).catch(() => {});
      pruefe(await aufgabe(id).locator('canvas:visible').count() === 1, id + ': die Vorlage zeigt die Bolzen', await aufgabe(id).locator('.v3d__info').innerText());
      pruefe(await aufgabe(id).locator('img[src*="v13-d-1"]').evaluate((i) => i.naturalWidth > 0), id + ': Zielbild ist geladen');
    }
    await aufgabe(id).getByRole('button', { name: 'Prüfen', exact: true }).click();
    await fertig(id);
    pruefe(!BESTANDEN.test(await ergebnisText(id)), id + ': Vorlage besteht nicht');
    await setze(id, fs.readFileSync(path.join(QUELLE, id + '.solution.py'), 'utf8'));
    await aufgabe(id).getByRole('button', { name: 'Prüfen', exact: true }).click();
    await fertig(id);
    await p.waitForFunction((i) => /(?:Alle \d+ Tests|Test) bestanden/.test((document.querySelector(`.a-task[data-id="${i}"] .a-results, .a-task[data-id="${i}"] .a-banner`) || {}).textContent || ''), id, { timeout: 60000 }).catch(() => {});
    pruefe(BESTANDEN.test(await ergebnisText(id)), id + ': Lösung besteht', (await ergebnisText(id)).slice(0, 300));
  }

  pruefe(probleme.length === 0, 'keine Skriptfehler', probleme.slice(0, 3));
} finally { await browser.close(); server.close(); }
console.log(fehler.length ? `\n${fehler.length} von ${ok.length + fehler.length} Prüfungen fehlgeschlagen.` : `\n${ok.length} von ${ok.length} Prüfungen bestanden.`);
process.exit(fehler.length ? 1 : 0);
