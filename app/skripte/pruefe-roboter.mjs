/* =============================================================
   pruefe-roboter.mjs – „Roboter im Lager“ im Browser: Demoseite werkzeuge/roboter.html durchspielen.
   Aufruf:  node skripte/pruefe-roboter.mjs [http://localhost:4431] [--bilder <Ordner>]
   Voraussetzung: gebauter Stand läuft unter der Basis-URL. Die Lösung kommt aus docs/ROBOTER.md.
   ============================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { APP } from '../src/lib/pfade.mjs';

const args = process.argv.slice(2);
const BASIS = (args.find((a) => /^https?:\/\//.test(a)) || 'http://localhost:4431').replace(/\/+$/, '');
const BILDER = args.includes('--bilder') ? args[args.indexOf('--bilder') + 1] : null;
if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
const doku = fs.readFileSync(path.join(APP, '..', 'docs', 'ROBOTER.md'), 'utf8').replace(/\r\n/g, '\n');
const datei = (name) => new RegExp('`' + name.replace(/\./g, '\\.') + '`\\n\\n```\\w+\\n([\\s\\S]*?)\\n```').exec(doku)[1];

let fehler = 0, anzahl = 0;
function pruefe(name, ok, detail) {
  anzahl++; if (!ok) fehler++;
  console.log(`  ${ok ? 'OK    ' : 'FEHLER'} ${name}${detail ? ' – ' + detail : ''}`);
}

const browser = await chromium.launch();
async function seite(opt = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, serviceWorkers: 'block', ...opt });
  const page = await ctx.newPage();
  page.konsole = [];
  page.on('pageerror', (e) => page.konsole.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/\/api\/|\.auth|401|404/.test(m.text() + (m.location().url || ''))) page.konsole.push(m.text() + ' ' + m.location().url); });
  await page.goto(BASIS + '/werkzeuge/roboter.html', { waitUntil: 'load' });
  await page.locator('.a-task .cm-editor').waitFor({ timeout: 30000 });
  return page;
}
const bild = async (page, name, ziel = '.a-task') => { if (BILDER) await page.locator(ziel).first().screenshot({ path: path.join(BILDER, name + '.png') }); };

try {
  const page = await seite();
  const aufgabe = page.locator('.a-task'), lager = aufgabe.locator('.k-roboter');
  const status = lager.locator('.kr-status');
  const knopf = (name) => aufgabe.getByRole('button', { name, exact: true });
  const setze = (code) => page.evaluate((c) => window.KursEditor.setValue(document.querySelector('.a-task textarea'), c), code);
  const fertig = () => page.waitForFunction(() => { const b = [...document.querySelectorAll('.a-task button')].find((x) => x.textContent === 'Prüfen'); return b && !b.disabled; }, null, { timeout: 90000 });
  /* Die Fahrt zu Ende ansehen */
  const zumEnde = async () => { const b = lager.getByRole('button', { name: 'Zum Ende', exact: true }); if (await b.isEnabled()) await b.click(); };
  const hoehe = () => lager.evaluate((n) => n.getBoundingClientRect().height);
  const lage = () => page.evaluate(() => Math.round(document.querySelector('.a-task .a-editor').getBoundingClientRect().top + window.scrollY));

  pruefe('Lager ist vor dem ersten Lauf gezeichnet', await lager.locator('svg.kr-bild .kr-figur').count() === 1 && await lager.locator('.kr-regal').count() > 0);
  pruefe('zwei Lager zum Umschalten', await lager.locator('.kr-wahl__knopf').count() === 2);
  pruefe('kein „Schritt für Schritt“ bei der Roboteraufgabe', await knopf('Schritt für Schritt').count() === 0);
  const h0 = await hoehe(), y0 = await lage();
  await bild(page, '01-vor-dem-lauf');
  await lager.getByRole('button', { name: 'Lager 2' }).click();
  pruefe('Lagerwechsel: Ansicht bleibt gleich groß', Math.abs(await hoehe() - h0) < 1);
  await lager.getByRole('button', { name: 'Lager 1' }).click();

  console.log('\n== richtig');
  await setze(datei('labor/r-1.solution.py'));
  await knopf('Ausführen').click();
  await fertig();
  await page.waitForFunction(() => document.querySelector('.a-task .kr-status').textContent.includes('Schritt '), null, { timeout: 15000 });
  pruefe('„Ausführen“ fährt in derselben Ansicht', await aufgabe.locator('.k-roboter').count() === 1 && await aufgabe.locator('.k-rich__roboter').count() === 0);
  await page.waitForTimeout(500);
  pruefe('während der Fahrt ist eine Zeile markiert', await aufgabe.locator('.cm-line.kr-zeile').count() === 1);
  await lager.getByRole('button', { name: 'Pause', exact: true }).click();
  const halt = await status.textContent();
  await page.waitForTimeout(900);
  pruefe('Pause hält an', await status.textContent() === halt, halt);
  await lager.getByRole('button', { name: 'Schritt vor', exact: true }).click();
  await lager.getByRole('button', { name: 'Schritt zurück', exact: true }).click();
  pruefe('Schritt vor und zurück', await status.textContent() === halt);
  await bild(page, '02-unterwegs');
  await zumEnde();
  pruefe('am Ziel: Paket steht auf dem Ziel', await lager.locator('.kr-ziel.is-belegt').count() === 1, await status.textContent());
  await knopf('Prüfen').click();
  await fertig();
  await zumEnde();
  pruefe('Prüfen: alle Tests bestanden', /Alle 3 Tests bestanden/.test(await aufgabe.locator('.a-results, .a-banner').first().textContent()));
  pruefe('beide Lager als bestanden markiert', await lager.locator('.kr-wahl__knopf .k-ic').count() === 2);
  pruefe('nichts springt: Ansicht gleich hoch, Editor an seinem Platz', Math.abs(await hoehe() - h0) < 1 && await lage() === y0, `${h0} -> ${await hoehe()}, ${y0} -> ${await lage()}`);
  await bild(page, '03-geloest');

  console.log('\n== falsch (abgezählt)');
  await setze(datei('labor/r-1.falsch-1.py'));
  pruefe('Codeänderung löscht die Zeilenmarke', await aufgabe.locator('.cm-line.kr-zeile').count() === 0);
  await knopf('Prüfen').click();
  await fertig();
  await zumEnde();
  pruefe('zeigt das Lager, an dem es scheitert', await lager.getByRole('button', { name: /Lager 2/ }).getAttribute('aria-pressed') === 'true');
  pruefe('Meldung nennt Zeile und Ursache', /Zeile 7: Hier liegt kein Paket/.test(await status.textContent()), await status.textContent());
  pruefe('Fehlerzeile ist markiert', await aufgabe.locator('.cm-line.kr-zeile--fehler').count() === 1);
  await bild(page, '04-falsch');

  console.log('\n== Wand, ohne Klammern, Endlosschleife');
  await setze('from roboter import *\n\nwhile True:\n    vor()\n');
  await knopf('Ausführen').click(); await fertig(); await zumEnde();
  pruefe('Wand oder Regal: Fahrt hält mit Satz', /(Wand|Regal)/.test(await status.textContent()), await status.textContent());
  pruefe('Hindernis ist angezeichnet', (await lager.locator('.kr-stoss').getAttribute('d')) !== '');
  await bild(page, '05-wand');
  await setze('from roboter import *\n\nvor\n');
  await knopf('Ausführen').click(); await fertig();
  await page.waitForFunction(() => /Klammern/.test(document.querySelector('.a-task .kr-status').textContent), null, { timeout: 15000 }).catch(() => {});
  pruefe('„vor“ ohne Klammern gibt einen Hinweis', /Fehlen die Klammern\? In Zeile 3/.test(await status.textContent()), await status.textContent());
  await setze('from roboter import *\n\nwhile True:\n    links()\n');
  await knopf('Ausführen').click(); await fertig(); await zumEnde();
  pruefe('endlos drehen endet mit Erklärung', /1000 Schritten/.test(await status.textContent()), await status.textContent());
  await setze('from roboter import *\n\nwhile True:\n    pass\n');
  await knopf('Prüfen').click(); await fertig();
  pruefe('Schleife ohne Befehl: Prüfen meldet sie', /läuft nicht zu Ende/.test(await aufgabe.textContent()));
  pruefe('nichts springt nach allen Läufen', Math.abs(await hoehe() - h0) < 1 && await lage() === y0, `${h0} -> ${await hoehe()}, ${y0} -> ${await lage()}`);

  await knopf('Zurücksetzen').click();
  pruefe('Zurücksetzen: Lager wieder am Start', await status.textContent() === '' && await lager.locator('.kr-wahl__knopf .k-ic').count() === 0);

  console.log('\n== frei spielen');
  const runner = page.locator('.k-runner').last();
  await runner.getByRole('button', { name: 'Ausführen' }).click();
  await runner.locator('.kr-bild').waitFor({ timeout: 60000 });
  await runner.getByRole('button', { name: 'Zum Ende', exact: true }).click();
  pruefe('halle(): Fahrt erscheint unter der Ausgabe, mit Farben und Sprechblase', await runner.locator('.kr-farbe').count() > 3 && (await runner.locator('.kr-blase text').textContent()) === 'fertig');
  pruefe('keine „keine Ausgabe“-Meldung', !/keine Ausgabe/.test(await runner.locator('.k-runner__out').textContent()));
  await runner.getByRole('button', { name: 'Ausführen' }).click();
  await page.waitForTimeout(1500);
  pruefe('zweiter Lauf beginnt wieder am Start (eine Ansicht)', await runner.locator('.k-roboter').count() === 1);
  await runner.getByRole('button', { name: 'Zum Ende', exact: true }).click();
  await bild(page, '06-halle', '.k-runner >> nth=-1');
  pruefe('keine Skriptfehler', page.konsole.length === 0, page.konsole.slice(0, 3).join(' | '));
  await page.context().close();

  console.log('\n== ohne Bewegung, schmal, breit, dunkel');
  const still = await seite({ reducedMotion: 'reduce' });
  const sl = still.locator('.a-task .k-roboter');
  await still.evaluate((c) => window.KursEditor.setValue(document.querySelector('.a-task textarea'), c), datei('labor/r-1.solution.py'));
  await still.locator('.a-task').getByRole('button', { name: 'Ausführen', exact: true }).click();
  await still.waitForFunction(() => /Schritt vor/.test(document.querySelector('.a-task .kr-status').textContent), null, { timeout: 60000 });
  pruefe('reduzierte Bewegung: kein Abspielen, nur Einzelschritte', await sl.getByRole('button', { name: 'Abspielen' }).isHidden());
  await sl.locator('.kr-buehne').focus();
  await still.keyboard.press('ArrowRight');
  pruefe('Tastatur: Pfeil rechts geht einen Schritt', /Schritt 1 von/.test(await sl.locator('.kr-status').textContent()));
  await still.context().close();
  for (const [name, breite, extra] of [['07-schmal', 340, {}], ['08-breit', 1440, {}], ['09-dunkel', 900, { colorScheme: 'dark' }]]) {
    const p = await seite({ viewport: { width: breite, height: 900 }, ...extra });
    await p.evaluate(() => {
      const w = 'v#.#.......Z\n.#.#.P..##..\n..........#.\n.##.##.##...\n.#...#......\n...P...#..#.\n.##.....*.#.\n....##......\n.#.......##.\n...........Z\n\n3,1 = Tor 3\n4,9 = Versand';
      const d = document.createElement('div');
      d.className = 'k-rich__roboter';
      d.id = 'gross';
      document.querySelector('.demo-wrap').insertBefore(d, document.querySelector('.a-task'));
      window.KursRoboter.ansicht(d).fahre({ welt: w, klammern: [], schritte: [{ a: 'male', z: 1, s: 1, y: 1, r: 2, f: 'rot' }, { a: 'vor', z: 1, s: 1, y: 2, r: 2 }, { a: 'male', z: 1, s: 1, y: 2, r: 2, f: 'gruen' }, { a: 'vor', z: 1, s: 1, y: 3, r: 2 }, { a: 'sage', z: 1, s: 1, y: 3, r: 2, t: 'Ich suche das Paket' }] });
    });
    await p.locator('#gross').getByRole('button', { name: 'Zum Ende' }).click();
    await p.waitForTimeout(500);
    /* nur die Ansicht selbst: Die App-Kopfzeile ist nicht für Handybreiten gemacht */
    pruefe(`${breite} px: nichts ragt aus der Ansicht`, await p.evaluate(() => [...document.querySelectorAll('.k-roboter')].every((n) => {
      const r = n.getBoundingClientRect().right + 1;
      return [...n.querySelectorAll('.kr-knopf, .kr-buehne, .kr-status')].every((e) => e.getBoundingClientRect().right <= r);
    })));
    await bild(p, name, '#gross');
    await bild(p, name + '-aufgabe');
    await p.context().close();
  }
} catch (e) {
  pruefe('Lauf ohne Ausnahme', false, String((e && e.stack) || e).split('\n').slice(0, 6).join(' | '));
} finally {
  await browser.close();
}
console.log(`\n${anzahl - fehler} von ${anzahl} Prüfungen bestanden.`);
process.exit(fehler ? 1 : 0);
