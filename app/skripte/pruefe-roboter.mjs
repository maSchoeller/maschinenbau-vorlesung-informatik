/* =============================================================
   pruefe-roboter.mjs – „Roboter im Lager“ im Browser: Demoseite werkzeuge/roboter.html und die Seite „Roboterwelt“ durchspielen.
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

const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
async function seite(opt = {}, pfad = '/werkzeuge/roboter.html') {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, serviceWorkers: 'block', ...opt });
  const page = await ctx.newPage();
  page.konsole = [];
  page.on('pageerror', (e) => page.konsole.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/\/api\/|\.auth|401|404/.test(m.text() + (m.location().url || ''))) page.konsole.push(m.text() + ' ' + m.location().url); });
  await page.goto(BASIS + pfad, { waitUntil: 'load' });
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
  pruefe('„Schritt für Schritt“ ist da', await knopf('Schritt für Schritt').count() === 1);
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

  console.log('\n== Roboterwelt');
  for (const [name, breite, hoch, extra] of [['10-welt-quer', 1180, 820, {}], ['11-welt-hoch', 820, 1180, {}], ['12-welt-dunkel', 1440, 900, { colorScheme: 'dark' }]]) {
    const p = await seite({ viewport: { width: breite, height: hoch }, ...extra }, '/werkzeuge/roboterwelt.html');
    p.setDefaultTimeout(8000);
    const st = p.locator('.kr-status'), code = () => p.evaluate(() => document.querySelector('.rw-task textarea.py-editor').value);
    const fahr = (n) => p.locator(`[data-befehl="${n}"]`).click(), frage = (n) => p.locator('.rw-antworten div', { hasText: n + '()' }).locator('dd').first().textContent();
    /* Abstand von Bühne, Bedienfeld und Knopfleiste zum Lager: unabhängig vom Rollen der Seite */
    const masse = () => p.evaluate(() => { const o = document.querySelector('.rw-lager').getBoundingClientRect().top; return ['.kr-buehne', '.rw-felder', '.a-bar'].map((q) => { const b = document.querySelector(q).getBoundingClientRect(); return `${Math.round(b.top - o)}+${Math.round(b.height)}`; }).join(' '); });
    const punkt = (s, y) => p.evaluate(([a, b]) => { const g = document.querySelector('.kr-buehne svg.kr-bild'), q = g.createSVGPoint(); q.x = (a - 0.5) * 100; q.y = (b - 0.5) * 100; const z = q.matrixTransform(g.getScreenCTM()); return [z.x, z.y]; }, [s, y]);
    const m0 = await masse();
    for (let k = 0; k < 5; k++) await fahr('vor');
    pruefe(`${breite}: Fernsteuerung fährt, die Fragen antworten mit`, /Schritt 5 von 5/.test(await st.textContent()) && await frage('paket_da') === 'True');
    await fahr('nimm'); await fahr('links'); await fahr('vor');
    pruefe(`${breite}: Wand wird erklärt, danach geht es weiter`, /Wand/.test(await st.textContent()));
    await fahr('rechts');
    pruefe(`${breite}: der gescheiterte Versuch zählt nicht`, /Schritt 8 von 8/.test(await st.textContent()), await st.textContent());
    await p.locator('#rw-nimm').click();
    pruefe(`${breite}: gefahrene Befehle werden zum Programm`, (await code()).trim().split('\n').length === 10, JSON.stringify(await code()));
    if (breite === 1180) {
      await p.locator('.a-bar').getByRole('button', { name: 'Ausführen', exact: true }).click();
      await p.waitForFunction(() => /Zeile/.test(document.querySelector('.kr-status').textContent), null, { timeout: 60000 });
      await fahr('rechts');
      pruefe('nach dem Programm fährt die Fernsteuerung am Ende weiter', /Schritt 9 von 9/.test(await st.textContent()), await st.textContent());
      await p.locator('#rw-nimm').click();
      pruefe('und hängt ihre Befehle an', (await code()).endsWith('rechts()\nrechts()\n'));
      await fahr('links');
      pruefe('„Code zurück“ übersteht weitere Fahrbefehle', await p.locator('#rw-alt').isVisible());
      await p.locator('#rw-nimm').click();
      pruefe('zweites „Ins Programm“ hängt nichts doppelt an', (await code()).endsWith('rechts()\nrechts()\nlinks()\n') && !(await code()).includes('rechts()\nrechts()\nrechts()'), JSON.stringify(await code()));
      await p.locator('#rw-alt').click();
      pruefe('„Code zurück“ nimmt es zurück', !(await code()).endsWith('links()\n') && await p.locator('#rw-alt').isHidden());
      await p.locator('.a-bar').getByRole('button', { name: 'Schritt für Schritt' }).click();
      await p.locator('.kv__panel .kr-figur').waitFor({ timeout: 60000 });
      pruefe('„Schritt für Schritt“ zeigt das Lager', true);
      await p.keyboard.press('Escape');
    }
    await p.locator('[data-modus="umbauen"]').click();
    pruefe(`${breite}: nichts springt beim Fahren und beim Wechsel zu „Umbauen“`, await masse() === m0, `${m0} | ${await masse()}`);
    const regale = p.locator('.kr-buehne .kr-regal'), n0 = await regale.count();
    await p.locator('.kr-buehne').scrollIntoViewIfNeeded();
    await p.mouse.move(...await punkt(1, 3)); await p.mouse.down(); await p.mouse.move(...await punkt(3, 3), { steps: 12 }); await p.mouse.up();
    pruefe(`${breite}: Ziehen setzt drei Regale`, await regale.count() === n0 + 3, `${n0} -> ${await regale.count()}`);
    await p.locator('#rw-zurueck').click();
    pruefe(`${breite}: Rückgängig nimmt den ganzen Strich zurück`, await regale.count() === n0);
    await p.locator('.kr-buehne').focus();
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
    pruefe(`${breite}: Umbauen mit der Tastatur`, await regale.count() === n0 + 1);
    await p.locator('[data-mass="spalten"][data-d="1"]').click();
    if (BILDER) await p.screenshot({ path: path.join(BILDER, name + '.png') });
    await p.reload(); await p.locator('.cm-editor').waitFor();
    pruefe(`${breite}: das eigene Lager ist gemerkt`, await p.locator('#rw-lager').inputValue() === 'eigen' && await regale.count() === n0 + 1);
    pruefe(`${breite}: kein Querrollen, keine Skriptfehler`, p.konsole.length === 0 && await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), p.konsole.slice(0, 2).join(' | '));
    await p.context().close();
  }
  const geteilt = await seite({}, '/werkzeuge/roboterwelt.html#lager=' + encodeURIComponent('>..C\n...Z\n\n2,2 = Tor'));
  pruefe('geteilter Link öffnet das Lager', await geteilt.locator('.kr-buehne .kr-container').count() === 1);
  await geteilt.context().close();
  const kaputt = await seite({}, '/werkzeuge/roboterwelt.html#lager=quatsch');
  pruefe('kaputter Link: Seite bleibt benutzbar', await kaputt.locator('.kr-buehne .kr-figur').count() === 1 && kaputt.konsole.length === 0);
  pruefe('kaputter Link: Meldung steht unter dem Lager', await kaputt.locator('.kr-status').isVisible() && /kein gültiges Lager/.test(await kaputt.locator('.kr-status').textContent()));
  await kaputt.context().close();

  console.log('\n== Roboterwelt: Gast, Ins Programm, Befehlsleiste, zwei Finger');
  {
    const p = await seite({}, '/werkzeuge/roboterwelt.html');
    p.setDefaultTimeout(8000);
    const code = () => p.evaluate(() => document.querySelector('.rw-task textarea.py-editor').value);
    const tippe = (c) => p.evaluate((x) => window.KursEditor.setValue(document.querySelector('.rw-task textarea.py-editor'), x), c);
    const wahl = p.locator('#rw-lager'), regale = p.locator('.kr-buehne .kr-regal'), st = p.locator('.kr-status');
    const oeffne = async (hash) => { await p.goto('about:blank'); await p.goto(BASIS + '/werkzeuge/roboterwelt.html' + hash); await p.locator('.cm-editor').waitFor(); await p.locator('.k-kurs__b').first().waitFor(); };
    const lauf = async () => {
      await p.locator('.a-bar').getByRole('button', { name: 'Ausführen', exact: true }).click();
      await p.waitForFunction(() => { const b = [...document.querySelectorAll('.a-bar button')].find((x) => x.textContent === 'Ausführen'); return b && !b.disabled; }, null, { timeout: 60000 });
      await p.waitForTimeout(300);
    };

    /* Befehlsleiste, ohne vorher im Editor gewesen zu sein */
    await p.locator('.k-kurs__b', { hasText: 'frei()' }).first().click();
    pruefe('Frage ohne Schreibmarke bekommt eine eigene Zeile', (await code()).endsWith('\n    vor()\n    frei()'), JSON.stringify(await code()));

    /* eigenes Lager und Programm, dann ein geteilter Link mit anderem Lager */
    await p.locator('[data-modus="umbauen"]').click();
    await p.locator('.kr-buehne').focus(); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
    const mein = 'from roboter import *\n\n# meins\nvor()\n';
    await tippe(mein);
    const n = await regale.count();
    await oeffne('#lager=' + encodeURIComponent('>..C\n...Z'));
    pruefe('Link ohne Code: Gast gewählt, eigenes Programm bleibt stehen', await wahl.inputValue() === 'gast' && /Aus dem Link/.test(await wahl.textContent()) && await code() === mein);
    await tippe(mein + 'links()\n');
    await wahl.selectOption('eigen');
    pruefe('eigenes Lager und Programm sind unberührt', await regale.count() === n && await code() === mein, JSON.stringify(await code()));
    await wahl.selectOption('gast');
    pruefe('zurück zum Gast bringt dessen Code', await code() === mein + 'links()\n' && await p.locator('.kr-buehne .kr-container').count() === 1);

    /* aus einer Aufgabe */
    await p.evaluate(() => localStorage.setItem(window.KursRoboter.MIT_KEY, JSON.stringify({ welt: '>.#.\n....', code: 'from roboter import *\n\n# Aufgabe\n' })));
    await oeffne('#mit');
    pruefe('#mit: „Aus der Aufgabe“ mit deren Code', await wahl.inputValue() === 'gast' && /Aus der Aufgabe/.test(await wahl.textContent()) && /# Aufgabe/.test(await code()));
    await p.locator('[data-mass="spalten"][data-d="1"]').evaluate((b) => b.click());
    await oeffne('');
    pruefe('nach dem Neuladen: Gast noch da, samt Umbau', await wahl.inputValue() === 'gast' && /# Aufgabe/.test(await code()) && await p.locator('#rw-sp').textContent() === '5');
    await wahl.selectOption('eigen');
    pruefe('nach dem Neuladen: eigenes Lager und Programm noch da', await regale.count() === n && await code() === mein, JSON.stringify(await code()));
    await p.locator('[data-modus="umbauen"]').click(); await p.locator('#rw-zurueck').click();
    pruefe('Rückgängig führt zum Gast samt Code zurück', await wahl.inputValue() === 'gast' && /# Aufgabe/.test(await code()));
    await p.locator('[data-modus="fahren"]').click();
    await wahl.selectOption('1');

    /* Ins Programm */
    const fahr = (b) => p.locator(`[data-befehl="${b}"]`).click();
    await tippe('import roboter as r\n\nr.vor()\n'); await lauf(); await fahr('vor'); await p.locator('#rw-nimm').click();
    pruefe('import roboter as r: angehängt wird r.vor()', await code() === 'import roboter as r\n\nr.vor()\nr.vor()\n', JSON.stringify(await code()));
    for (const [was, prog, grund] of [['gescheiterte Fahrt', 'from roboter import *\n\nvor()\nqwertz()\n', 'Programm gescheitert'], ['Wand', 'from roboter import *\n\nwhile True:\n    vor()\n', 'Programm gescheitert']]) {
      await p.locator('#rw-start').evaluate((b) => b.click());
      await tippe(prog); await lauf(); await fahr('rechts'); await p.locator('#rw-nimm').click();
      const c = await code();
      pruefe(`${was}: ganze Strecke ab Start ersetzt, ohne Anstoß`, /^from roboter import \*\n\n(vor\(\)\n)+rechts\(\)\n$/.test(c) && (await st.textContent()).startsWith(grund), JSON.stringify(c) + ' ' + await st.textContent());
      await p.locator('#rw-alt').click();
      pruefe(`${was}: „Code zurück“ holt das Programm`, await code() === prog);
    }
    await tippe('from roboter import *\n\nvor()\n'); await lauf();
    await tippe('from roboter import *\n\nlinks()\n'); await fahr('vor'); await p.locator('#rw-nimm').click();
    pruefe('geänderter Code: ganze Strecke statt anhängen', await code() === 'from roboter import *\n\nvor()\nvor()\n' && /^Code geändert/.test(await st.textContent()), JSON.stringify(await code()) + await st.textContent());
    await p.locator('.cm-content').click(); await p.keyboard.type('#');
    pruefe('Tippen im Editor nimmt „Code zurück“ weg', await p.locator('#rw-alt').isHidden());

    /* zwei Finger beim Umbauen: nur der erste zählt */
    await wahl.selectOption('1');
    await p.locator('[data-modus="umbauen"]').click();
    await p.locator('.kr-buehne').scrollIntoViewIfNeeded();
    await p.evaluate(() => {
      const b = document.querySelector('.kr-buehne'), g = b.querySelector('svg.kr-bild');
      const zeiger = (typ, id, s, y) => { const q = g.createSVGPoint(); q.x = (s - 0.5) * 100; q.y = (y - 0.5) * 100; const z = q.matrixTransform(g.getScreenCTM());
        b.dispatchEvent(new PointerEvent(typ, { pointerId: id, pointerType: 'touch', button: 0, clientX: z.x, clientY: z.y, bubbles: true })); };
      zeiger('pointerdown', 11, 2, 2); zeiger('pointermove', 11, 3, 2);
      zeiger('pointerdown', 12, 2, 4); zeiger('pointermove', 12, 3, 4); zeiger('pointerup', 12, 3, 4);
      zeiger('pointermove', 11, 4, 2); zeiger('pointerup', 11, 4, 2);
    });
    pruefe('zweiter Finger stört den Strich nicht', await regale.count() === 3, String(await regale.count()));
    pruefe('Gast und Ins Programm: keine Skriptfehler', p.konsole.length === 0, p.konsole.slice(0, 3).join(' | '));
    await p.context().close();
  }

  console.log('\n== Roboterwelt: Beim Wechseln und Rückgängig geht kein Lager und kein Programm verloren');
  {
    const p = await seite({}, '/werkzeuge/roboterwelt.html');
    p.setDefaultTimeout(8000);
    const gemerkt = () => p.evaluate(() => JSON.parse(localStorage.getItem('kurs-roboterwelt')));
    const code = () => p.evaluate(() => document.querySelector('.rw-task textarea.py-editor').value);
    const tippe = (c) => p.evaluate((x) => window.KursEditor.setValue(document.querySelector('.rw-task textarea.py-editor'), x), c);
    const mass = (d) => p.locator(`[data-mass="spalten"][data-d="${d}"]`).evaluate((b) => b.click());
    const zurueck = () => p.locator('#rw-zurueck').evaluate((b) => b.click());
    const link = async (w) => { await p.evaluate((x) => { location.hash = '#lager=' + encodeURIComponent(x); }, w); await p.waitForFunction(() => !location.hash); };
    const wahl = p.locator('#rw-lager'), sp = p.locator('#rw-sp');
    const eigene = (g) => g.vorige.filter((x) => x.art === 'eigen').map((x) => x.welt.split('\n')[0].length);

    for (const [n, w] of [['A', '>.'], ['B', '>..'], ['C', '>...'], ['D', '>....']]) { await link(w + '\n' + '.'.repeat(w.length)); await tippe('# ' + n + '\n'); }
    await wahl.selectOption({ label: 'Voriger Link' });
    let g = await gemerkt();
    pruefe('voriger Link gewählt: alle vier sind noch da', [g.gast, ...g.vorige].map((x) => x.code.trim()).sort().join() === '# A,# B,# C,# D', JSON.stringify(g.vorige));
    await tippe('# C neu\n');
    await zurueck(); await zurueck();
    pruefe('Rückgängig über Links hinweg behält das neueste Programm', await code() === '# C neu\n', JSON.stringify(await code()));

    /* eigene Lager: Ein Paket (9 Felder breit) und Leeres Lager umgebaut */
    await wahl.selectOption('1'); await mass(1); const a = +await sp.textContent();
    await wahl.selectOption('0'); await mass(1); await mass(1);
    const meins = (await gemerkt()).eigenes;
    await wahl.selectOption({ label: 'Voriges Lager' });
    pruefe('voriges Lager ist gewählt', +await sp.textContent() === a);
    await mass(1); await zurueck();
    g = await gemerkt();
    pruefe('Umbau am vorigen Lager zurückgenommen: beide Lager sind noch da', g.eigenes === meins && eigene(g).join() === String(a) && /^v/.test(await wahl.inputValue()), JSON.stringify(g));
    await wahl.selectOption('eigen');
    pruefe('„Eigenes Lager“ lässt sich direkt wählen', (await gemerkt()).welt === meins);

    /* auf einer Vorlage probieren: hin und zurück legt nichts ab */
    await wahl.selectOption('0');
    for (let i = 0; i < 4; i++) { await mass(1); await mass(-1); }
    g = await gemerkt();
    pruefe('Ausprobieren verdrängt keine gebauten Lager', eigene(g).includes(a) && g.vorige.some((x) => x.welt === meins) && eigene(g).length === 2, JSON.stringify(eigene(g)));
    pruefe('Wechseln und Rückgängig: keine Skriptfehler', p.konsole.length === 0, p.konsole.slice(0, 3).join(' | '));
    await p.context().close();
  }

  console.log('\n== Roboterwelt: zwei Tabs, voriges Lager, Strg+Z, Link in offene Seite');
  {
    const p = await seite({}, '/werkzeuge/roboterwelt.html');
    p.setDefaultTimeout(8000);
    const link = (w) => BASIS + '/werkzeuge/roboterwelt.html#lager=' + encodeURIComponent(w);
    const tab2 = await p.context().newPage();
    tab2.on('pageerror', (e) => p.konsole.push(String(e)));
    await tab2.goto(link('>..C\n...Z')); await tab2.locator('.cm-editor').waitFor();
    const gemerkt = () => p.evaluate(() => JSON.parse(localStorage.getItem('kurs-roboterwelt')));
    const tippe = (s, c) => s.evaluate((x) => window.KursEditor.setValue(document.querySelector('.rw-task textarea.py-editor'), x), c);
    const code = () => p.evaluate(() => document.querySelector('.rw-task textarea.py-editor').value);
    const breiter = () => p.locator('[data-mass="spalten"][data-d="1"]').click();
    const wahl = p.locator('#rw-lager'), sp = p.locator('#rw-sp');

    await p.locator('[data-modus="umbauen"]').click();
    await breiter();
    await tippe(tab2, '# gast\n');
    await breiter();
    let g = await gemerkt();
    pruefe('zwei Tabs: eigenes Lager und Gast samt Programm bleiben beide', g.eigenes.startsWith('>....P....') && g.gast && g.gast.code === '# gast\n', JSON.stringify(g));
    pruefe('zwei Tabs: das sichtbare Lager wird nicht ausgetauscht', await sp.textContent() === '10' && await wahl.inputValue() === 'eigen');

    const eigenes = g.eigenes;
    await wahl.selectOption('1'); await breiter();
    pruefe('Umbau einer Vorlage: bisheriges Lager ist „Voriges Lager“', /Voriges Lager/.test(await wahl.textContent()));
    await p.locator('#rw-zurueck').click();
    pruefe('Rückgängig stellt auch „Eigenes Lager“ wieder her', (await gemerkt()).eigenes === eigenes && !/Voriges Lager/.test(await wahl.textContent()));
    await breiter(); await p.reload(); await p.locator('.cm-editor').waitFor();
    await wahl.selectOption({ label: 'Voriges Lager' });
    pruefe('„Voriges Lager“ übersteht das Neuladen', await sp.textContent() === '10');

    /* zweiter Link in die schon offene Seite */
    await tippe(p, '# meins\n');
    await p.goto(link('>..C\n....\n...Z'));
    await p.locator('.kr-buehne .kr-container').first().waitFor();
    pruefe('Link in die offene Seite öffnet das Lager', await wahl.inputValue() === 'gast' && await p.evaluate(() => location.hash) === '');
    pruefe('voriger Gast bleibt wählbar', /Voriger Link/.test(await wahl.textContent()));
    await p.locator('[data-modus="umbauen"]').click(); await p.locator('#rw-zurueck').click();
    await wahl.selectOption({ label: 'Voriger Link' });
    pruefe('„Voriger Link“ bringt Lager und Programm zurück', await code() === '# gast\n' && await p.locator('#rw-ze').textContent() === '2', JSON.stringify(await code()));

    /* Strg+Z nach dem Platzwechsel */
    await p.locator('.cm-content').click(); await p.keyboard.press('Control+End'); await p.keyboard.type('#x');
    await p.waitForTimeout(700);
    await wahl.selectOption('0');
    const vorher = await code();
    await p.locator('.cm-content').click(); await p.keyboard.press('Control+z');
    pruefe('Strg+Z holt nicht das Programm des anderen Platzes', await code() === vorher && vorher === '# meins\n', JSON.stringify(await code()));
    pruefe('zwei Tabs und Links: keine Skriptfehler', p.konsole.length === 0, p.konsole.slice(0, 3).join(' | '));
    await p.context().close();
  }
} catch (e) {
  pruefe('Lauf ohne Ausnahme', false, String((e && e.stack) || e).split('\n').slice(0, 6).join(' | '));
} finally {
  await browser.close();
}
console.log(`\n${anzahl - fehler} von ${anzahl} Prüfungen bestanden.`);
process.exit(fehler ? 1 : 0);
