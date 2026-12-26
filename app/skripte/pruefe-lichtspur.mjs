/* =============================================================
   pruefe-lichtspur.mjs – Seite „Lichtspur“ im Browser durchspielen: Üben, selbst fahren, testen, abschicken, Turnier, Finale.
   Aufruf:  node skripte/pruefe-lichtspur.mjs [http://localhost:4431] [--bilder <Ordner>]
   Voraussetzung: gebauter Stand läuft unter der Basis-URL. Eine API braucht es nicht, Teilen und Konto sind nachgestellt.
   Die Teile laufen gleichzeitig, jeder in einem eigenen Browserkontext.
   ============================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const BASIS = (args.find((a) => /^https?:\/\//.test(a)) || 'http://localhost:4431').replace(/\/+$/, '');
const BILDER = args.includes('--bilder') ? args[args.indexOf('--bilder') + 1] : null;
if (BILDER) fs.mkdirSync(BILDER, { recursive: true });

let fehler = 0, anzahl = 0;
function pruefe(name, ok, detail) { anzahl++; if (!ok) fehler++; console.log(`  ${ok ? 'OK    ' : 'FEHLER'} ${name}${detail && !ok ? ' – ' + detail : ''}`); }

const Z = 'def zug(vorn, links, rechts):\n';
const NACHSEHER = Z + '    if vorn > 0:\n        return "vor"\n    elif rechts > 0:\n        return "rechts"\n    else:\n        return "links"\n';
const WEIT = Z + '    if links > vorn and links > rechts:\n        return "links"\n    elif rechts > vorn:\n        return "rechts"\n    else:\n        return "vor"\n';
const ID = 'aB3_x-9ZkQ';

const browser = await chromium.launch();
async function seite(opt = {}, hash = '', vorher = null) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'], ...opt });
  const page = await ctx.newPage();
  page.konsole = []; page.gesendet = [];
  page.on('pageerror', (e) => page.konsole.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/\/api\/|\.auth|401|404/.test(m.text() + (m.location().url || ''))) page.konsole.push(m.text() + ' ' + m.location().url); });
  await page.route('**/api/geteilt**', async (r) => {
    if (r.request().method() === 'POST') { page.gesendet.push(r.request().postDataJSON()); await r.fulfill({ status: 201, json: { id: ID, erstellt: '2027-02-02T10:00:00Z' } }); return; }
    if (r.request().url().endsWith(ID)) await r.fulfill({ json: { id: ID, titel: 'Per Link', code: WEIT, autor: 'x' } });
    else await r.fulfill({ status: 404, json: { fehler: 'nicht-gefunden', meldung: 'Gibt es nicht.' } });
  });
  if (vorher) await vorher(page);
  await page.goto(BASIS + '/werkzeuge/lichtspur.html' + hash, { waitUntil: 'load' });
  await page.locator('.ls .cm-editor').waitFor({ state: 'attached', timeout: 60000 });
  page.setze = (c) => page.evaluate((x) => { const t = document.querySelector('#ls-code'); window.KursEditor.setValue(t, x); }, c);
  page.text = (id) => page.locator('#ls-' + id).innerText();
  page.bis = (id, muster, ms = 25000) => page.waitForFunction(([i, m]) => new RegExp(m).test(document.getElementById('ls-' + i).textContent), [id, muster], { timeout: ms });
  /* Lage der festen Teile: Nach Meldungen, Tests und Fahrten muss alles stehen, wo es stand */
  page.lage = () => page.evaluate(() => ['halle', 'meldung', 'fahren', 'h-test', 'werte', 'ausgabe', 'h-weiss', 'kopieren', 'linkfeld', 'finale', 'liste', 'turnier'].map((i) => { const r = document.getElementById('ls-' + i).getBoundingClientRect(); if (!r.height) return i; return i + ':' + Math.round(r.top + scrollY) + '/' + Math.round(r.height); }).join(' '));
  page.pixel = () => page.evaluate(() => document.getElementById('ls-halle').toDataURL());
  page.breit = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  return page;
}
const bild = async (page, name) => { if (BILDER) await page.screenshot({ path: path.join(BILDER, name + '.png'), fullPage: true }); };

async function ueben() {
  const p = await seite(), l0 = await p.lage();
  pruefe('Halle und Gegner stehen sofort da', await p.locator('#ls-gegner option').count() === 7);
  await p.locator('#ls-fahren').click();
  await p.bis('meldung', 'gewinnt nach|unentschieden');
  pruefe('Startprogramm fährt, Ergebnis steht da', /nach \d+ Schritt/.test(await p.text('meldung')), await p.text('meldung'));
  pruefe('Fahrt: nichts verrutscht', await p.lage() === l0, l0 + ' | ' + await p.lage());
  await p.locator('#ls-vorher').click();
  pruefe('Zurückspulen zeigt, was das Programm sah', /vorn \d+, links \d+, rechts \d+ → "/.test(await p.text('sicht')), await p.text('sicht'));
  await bild(p, '01-fahrt');
  await p.setze(Z + '    print(vorn, "frei")\n    if vorn > 0:\n        return "vor"\n');
  await p.locator('#ls-code + *, .ls .cm-content').last().click(); await p.keyboard.press('Control+Enter');
  await p.bis('meldung', 'gewinnt nach|unentschieden');
  pruefe('print steht beim Schritt', /Schritt 1: \d+ frei/.test(await p.text('ausgabe')), await p.text('ausgabe'));
  pruefe('fehlendes return wird erklärt', /kam gar nichts zurück.*return/.test(await p.text('hinweis')), await p.text('hinweis'));
  await p.setze(Z + '    if vorn > 0\n        return "vor"\n');
  await p.locator('#ls-fahren').click(); await p.bis('hinweis', 'Doppelpunkt');
  pruefe('Schreibfehler: Zeile und Erklärung', /^Zeile 2: /.test(await p.text('hinweis')) && /startet noch nicht/.test(await p.text('meldung')), await p.text('hinweis'));
  await p.setze(Z + '    while True:\n        vorn = 1\n');
  await p.locator('#ls-fahren').click(); await p.bis('hinweis', 'zu lange');
  await p.setze(Z + '    a = [vorn]\n    return "vor"\n');
  await p.locator('#ls-fahren').click(); await p.bis('hinweis', 'Liste');
  pruefe('späterer Stoff läuft beim Üben, mit Hinweis', /nur Stoff bis Termin 08/.test(await p.text('hinweis')));
  await p.bis('meldung', 'gewinnt nach|unentschieden');
  await p.setze(Z + '    x = 10 ** 10 ** 9\n    return "vor"\n');
  await p.locator('#ls-fahren').click(); await p.bis('hinweis', 'zu lange oder', 40000);
  await p.setze(NACHSEHER);
  const t0 = Date.now();
  await p.locator('#ls-test').click(); await p.bis('teststand', 'Du schlägst');
  console.log('         Test gegen alle: ' + (Date.now() - t0) + ' ms (mit Neustart von Python)');
  pruefe('Test gegen alle: acht Zeilen mit Werten', /Geradeaus\s+\d+ %/.test(await p.text('werte')) && /Im Mittel\s+\d+ %/.test(await p.text('werte')), await p.text('werte'));
  await p.setze(WEIT); const t1 = Date.now();
  await p.locator('#ls-test').click(); await p.bis('teststand', 'Test läuft'); await p.bis('teststand', 'Du schlägst');
  console.log('         Test gegen alle: ' + (Date.now() - t1) + ' ms');
  pruefe('zweiter Test zeigt den vorigen Wert daneben', /Geradeaus\s+\d+ %\s+\d+ %/.test(await p.text('werte')), await p.text('werte'));
  pruefe('Tests und Fehler: nichts verrutscht', await p.lage() === l0, l0 + ' | ' + await p.lage());
  await bild(p, '02-test');
  await p.waitForTimeout(900); await p.reload(); await p.locator('.ls .cm-editor').waitFor();
  pruefe('Programm bleibt nach dem Neuladen', await p.evaluate(() => KursEditor.getValue(document.getElementById('ls-code'))) === WEIT);
  await p.locator('#ls-start').click(); await p.getByRole('button', { name: 'Rückgängig' }).click();
  pruefe('Startprogramm laden lässt sich zurücknehmen', await p.evaluate(() => KursEditor.getValue(document.getElementById('ls-code'))) === WEIT);
  pruefe('Üben: keine Skriptfehler', p.konsole.length === 0, p.konsole.slice(0, 3).join(' | '));
}

async function selbst() {
  const p = await seite(), l0 = await p.lage();
  await p.locator('#ls-selbst').click();
  pruefe('Selbst fahren: Knöpfe statt Regler, nichts verrutscht', await p.locator('#ls-pfeile').isVisible() && await p.lage() === l0, l0 + ' | ' + await p.lage());
  await p.locator('#ls-fahren').click(); await p.bis('meldung', '^Los!');
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(1500); await p.keyboard.press('ArrowRight');
  await bild(p, '03-selbst');
  await p.bis('meldung', 'gewinnst nach|gewinnt nach|unentschieden');
  pruefe('Handfahrt endet mit einem Ergebnis', true);
  const ms = await p.evaluate(async () => { const t = performance.now(); for (let i = 0; i < 20; i++) await KursPy.rpcRaw({ type: 'rpc', fn: 'lichtspur', code: '{"art":"liste"}' }, 5000); return (performance.now() - t) / 20; });
  pruefe('ein Auftrag kommt schnell genug zurück', ms < 60, ms.toFixed(1) + ' ms');
  console.log('         Grundkosten je Auftrag: ' + ms.toFixed(1) + ' ms');
  pruefe('Selbst fahren: keine Skriptfehler', p.konsole.length === 0, p.konsole.slice(0, 3).join(' | '));
}

async function abschicken() {
  const p = await seite();
  await p.setze(NACHSEHER);
  await p.locator('#ls-kopieren').click();
  pruefe('ohne Gruppenname gibt es einen Hinweis', /Namen/.test(await p.text('teilstand')));
  await p.locator('#ls-gruppe').fill('Turbodiesel');
  await p.locator('#ls-kopieren').click(); await p.bis('teilstand', 'bereit fürs Turnier');
  pruefe('kopiert mit Gruppenname', (await p.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, '') === '# Gruppe: Turbodiesel\n' + NACHSEHER);
  await p.locator('#ls-link').click(); await p.bis('teilstand', 'Konto');
  pruefe('ohne Konto: Verweis statt Link', await p.locator('#ls-teilstand a').count() === 1);
  await p.evaluate(() => { KursApp.konto.status = () => Promise.resolve({ angemeldet: true, anzeigename: 'x' }); });
  await p.locator('#ls-link').click(); await p.bis('teilstand', 'Link kopiert');
  pruefe('mit Konto: Link mit Gruppenname als Titel', p.gesendet.length === 1 && p.gesendet[0].titel === 'Turbodiesel' && p.gesendet[0].code === NACHSEHER && (await p.locator('#ls-linkfeld').inputValue()).endsWith('geteilt.html?id=' + ID), JSON.stringify(p.gesendet));
  await p.setze('# Gruppe: Alt\n' + NACHSEHER); await p.locator('#ls-kopieren').click(); await p.bis('teilstand', 'bereit fürs Turnier');
  const kopie = await p.evaluate(async () => KursLichtspur.zerlege(await navigator.clipboard.readText()));
  pruefe('der eingetippte Name gilt, nicht eine mitkopierte Kopfzeile', kopie.length === 1 && kopie[0].name === 'Turbodiesel' && kopie[0].code === NACHSEHER, JSON.stringify(kopie));
  await p.setze(Z + '    return max(vorn, 1)\n');
  await p.locator('#ls-kopieren').click(); await p.bis('teilstand', 'nicht antreten');
  pruefe('späterer Stoff kommt nicht ins Turnier', /Zeile 2: .*max\(\)/.test(await p.text('teilstand')), await p.text('teilstand'));
  pruefe('Abschicken: keine Skriptfehler', p.konsole.length === 0, p.konsole.slice(0, 3).join(' | '));
}

async function turnier() {
  const p = await seite({}, '#turnier'), l0 = await p.lage();
  pruefe('Turnier: Start erst ab zwei Programmen', await p.locator('#ls-turnier').isDisabled());
  await p.locator('#ls-einwurf').fill('hallo'); await p.locator('#ls-aufnehmen').click();
  pruefe('Unsinn wird abgelehnt', /kein Link und kein Programm/.test(await p.text('aufstand')));
  const mal = (n, f) => '# Gruppe: ' + n + '\n' + f + '\n';
  await p.locator('#ls-einwurf').fill('Hier: https://example.org/geteilt.html?id=' + ID + '\n' + mal('Turbodiesel', NACHSEHER) + mal('Kaputt', Z + '    return vorne\n') + mal('Bolzen <b>8</b>', Z + '    return "vor"\n'));
  await p.locator('#ls-aufnehmen').click(); await p.bis('aufstand', 'Kaputt: Zeile 2');
  pruefe('Fehlermeldung beim Aufnehmen: nichts verrutscht', await p.lage() === l0, l0 + ' | ' + await p.lage());
  pruefe('nur das kaputte Programm bleibt im Feld', /^# Gruppe: Kaputt\n/.test(await p.locator('#ls-einwurf').inputValue()) && !/Turbodiesel|id=/.test(await p.locator('#ls-einwurf').inputValue()), await p.locator('#ls-einwurf').inputValue());
  const liste = await p.text('liste');
  pruefe('Link und Programme aufgenommen, kaputtes gemeldet', /Per Link/.test(liste) && /Turbodiesel/.test(liste) && /Bolzen <b>8<\/b>/.test(liste) && !/Kaputt/.test(liste), liste);
  const drehen = (n) => Z + `    if vorn > ${n}:\n        return "vor"\n    elif rechts > links:\n        return "rechts"\n    else:\n        return "links"\n`;
  await p.locator('#ls-einwurf').fill([0, 1, 2, 3, 4, 5].map((n) => mal('Langer Gruppenname Nr ' + n, drehen(n))).join(''));
  await p.locator('#ls-aufnehmen').click(); await p.bis('aufstand', 'schon acht');
  pruefe('höchstens acht', await p.locator('#ls-liste li:not(.is-frei)').count() === 8);
  await p.locator('#ls-einwurf').fill(mal('Turbodiesel', WEIT)); await p.locator('#ls-aufnehmen').click(); await p.bis('aufstand', 'Neue Fassung von Turbodiesel');
  await p.locator('#ls-liste button').nth(2).click(); await p.getByRole('button', { name: 'Rückgängig' }).click();
  pruefe('Entfernen lässt sich zurücknehmen', await p.locator('#ls-liste li:not(.is-frei)').count() === 8);
  await bild(p, '04-teilnehmer');
  await p.reload(); await p.locator('.ls .cm-editor').waitFor({ state: 'attached' });
  pruefe('Teilnehmer bleiben nach dem Neuladen', await p.locator('#ls-liste li:not(.is-frei)').count() === 8);
  await p.locator('#ls-turnier').click(); await p.bis('lauf', ' gegen '); await p.locator('#ls-turnier').click();
  pruefe('Turnier lässt sich abbrechen', /Abgebrochen/.test(await p.text('lauf')) && (await p.text('turnier')) === 'Turnier starten');
  const t0 = Date.now();
  await p.locator('#ls-turnier').click(); await p.bis('wie', 'Jeder gegen jeden', 120000);
  console.log('         Turnier mit acht Programmen: ' + (Date.now() - t0) + ' ms');
  const plaetze = await p.locator('#ls-podium li > span:first-child').allInnerTexts();
  pruefe('zuerst nur die ersten drei Plätze', plaetze.length >= 3 && plaetze.every((x) => parseInt(x, 10) <= 3) && !(await p.locator('#ls-rest').isVisible()), plaetze.join());
  pruefe('100 Fahrten je Paar', /, 100 Fahrten/.test(await p.text('wie')), await p.text('wie'));
  await bild(p, '05-ergebnis');
  await p.locator('#ls-alle').click();
  pruefe('alle Plätze auf Knopfdruck', await p.locator('.ls-podium li:visible').count() === 8);
  await p.locator('#ls-finale').click();
  for (let i = 1; i <= 5; i++) {
    await p.waitForFunction(() => !document.getElementById('ls-finale').disabled, null, { timeout: 60000 });
    if (/Neues/.test(await p.text('finale'))) break;
    await p.locator('#ls-finale').click();
  }
  const [a, b] = (await p.text('punkte')).split(' : ').map((x) => (/½/.test(x) ? 0.5 : 0) + (parseInt(x, 10) || 0));
  pruefe('Finale: drei Siege oder fünf Fahrten', (Math.max(a, b) >= 3 || a + b === 5) && /Finale/.test(await p.text('meldung')), a + ':' + b + ' ' + await p.text('meldung'));
  await bild(p, '06-finale');
  await p.locator('#ls-alle').click(); await p.locator('#ls-zurueck').click();
  pruefe('Turnier und Finale: nichts verrutscht', await p.lage() === l0, l0 + ' | ' + await p.lage());
  await p.getByRole('button', { name: 'Üben', exact: true }).click();
  pruefe('zurück zum Üben: Spielstand weg, Gegner wieder da', (await p.text('punkte')) === '' && await p.locator('#ls-gegner').isVisible());
  pruefe('Turnier: keine Skriptfehler', p.konsole.length === 0, p.konsole.slice(0, 3).join(' | '));
}

async function ansichten() {
  for (const [name, opt] of [['tablet', { viewport: { width: 1024, height: 768 } }], ['hochkant', { viewport: { width: 768, height: 1024 } }], ['dunkel', { colorScheme: 'dark' }], ['ruhig', { reducedMotion: 'reduce' }]]) {
    const p = await seite(opt);
    pruefe(name + ': nichts ragt seitlich heraus', await p.breit() <= 0, await p.breit() + ' px');
    await p.locator('#ls-selbst').click();
    pruefe(name + ': Anweisung ganz zu lesen', await p.evaluate(() => { const m = document.getElementById('ls-meldung'); return m.scrollWidth <= m.clientWidth && m.scrollHeight <= m.clientHeight + 1; }), await p.text('meldung'));
    await p.locator('#ls-selbst').click();
    await p.locator('#ls-fahren').click(); await p.bis('meldung', 'gewinnt nach|unentschieden');
    const klein = await p.evaluate(() => [...document.querySelectorAll('.ls button, .ls select, .ls input')].filter((n) => n.checkVisibility({ visibilityProperty: true }) && n.closest('.ke') === null && n.getBoundingClientRect().height < 43.5).map((n) => n.id || n.textContent));
    pruefe(name + ': Bedienelemente mindestens 44 px hoch', klein.length === 0, klein.join());
    await bild(p, '07-' + name);
    await p.getByRole('button', { name: 'Turnier', exact: true }).click();
    pruefe(name + ' (Turnier): nichts ragt seitlich heraus', await p.breit() <= 0);
    const vor = await p.lage(); await p.locator('#ls-einwurf').fill('# Gruppe: Kaputt\n' + Z + '    return vorne\n'); await p.locator('#ls-aufnehmen').click(); await p.bis('aufstand', 'Zeile 2');
    pruefe(name + ' (Turnier): Fehlermeldung verschiebt nichts', await p.lage() === vor, vor + ' | ' + await p.lage());
    await bild(p, '08-' + name + '-turnier');
    await p.context().close();
  }
}

/* Eingriffe zur falschen Zeit: spulen während der Fahrt, Liste ändern während der Aufnahme, Python hängt oder fehlt */
async function eingriffe() {
  const p = await seite();
  await p.locator('#ls-fahren').click(); await p.bis('sicht', '^Schritt [3-9]:'); await p.locator('#ls-nachher').click();
  pruefe('Spulen während der Fahrt zeigt das Ergebnis', /nach \d+ Schritt/.test(await p.text('meldung')), await p.text('meldung'));
  await p.locator('#ls-gegner').selectOption('Nachseher'); const leer = await p.pixel();
  await p.getByRole('button', { name: 'Turnier', exact: true }).click();
  const drei = ['A', 'B', 'C'].map((n) => '# Gruppe: ' + n + '\n' + NACHSEHER).join('');
  await p.locator('#ls-einwurf').fill(drei); await p.locator('#ls-aufnehmen').click();
  const zu = await p.evaluate(() => [document.getElementById('ls-aufnehmen').disabled, document.getElementById('ls-turnier').disabled]);
  await p.bis('aufstand', '3 Programme aufgenommen');
  await p.locator('#ls-einwurf').fill(['D', 'E'].map((n) => '# Gruppe: ' + n + '\n' + WEIT).join(''));
  zu.push(...await p.evaluate(() => { document.getElementById('ls-aufnehmen').click(); return [...document.querySelectorAll('#ls-liste button, #ls-turnier')].map((b) => b.disabled); }));
  pruefe('während der Aufnahme ist die Liste gesperrt', zu.length === 6 && zu.every(Boolean), zu.join());
  await p.bis('aufstand', '2 Programme aufgenommen');
  const wer = async () => (await p.locator('#ls-liste li:not(.is-frei) > span:nth-child(2)').allInnerTexts()).join('');
  await p.getByRole('button', { name: 'A entfernen' }).click(); await p.getByRole('button', { name: 'B entfernen' }).click();
  await p.getByRole('button', { name: 'Rückgängig' }).first().click(); await p.getByRole('button', { name: 'Rückgängig' }).first().click();
  pruefe('zweimal Rückgängig holt beide zurück', (await wer()).split('').sort().join('') === 'ABCDE', await wer());
  await p.getByRole('button', { name: 'C entfernen' }).click(); await p.locator('#ls-turnier').click();
  await p.getByRole('button', { name: 'Rückgängig' }).first().click(); const waehrend = await wer();
  await p.locator('#ls-turnier').click(); await p.getByRole('button', { name: 'Rückgängig' }).first().click();
  pruefe('Rückgängig während des Turniers geht danach noch', waehrend.length === 4 && (await wer()).length === 5, waehrend + ' ' + await wer());
  await p.locator('#ls-fb').selectOption({ label: 'D' });
  await p.locator('#ls-finale').click(); await p.bis('meldung', 'Fahrt 1 läuft'); await p.waitForTimeout(700);
  pruefe('im Finale lässt sich während der Fahrt nicht spulen', await p.locator('#ls-regler').isDisabled() && await p.locator('#ls-vorher').isDisabled());
  await p.waitForFunction(() => !document.getElementById('ls-finale').disabled, null, { timeout: 60000 });
  pruefe('danach schon', await p.locator('#ls-vorher').isEnabled() && (await p.text('punkte')) !== '0 : 0', await p.text('punkte'));
  await p.getByRole('button', { name: 'Üben', exact: true }).click();
  pruefe('zurück beim Üben steht wieder die Übungshalle', await p.pixel() === leer);
  await p.setze(Z + '    x = 10 ** 10 ** 9\n    return "vor"\n'); for (let i = 0; i < 4; i++) await p.locator('#ls-fahren').click();
  await p.waitForTimeout(1500); await p.evaluate(() => { KursPy.run('1', { timeout: 20000, onOut() {}, onErr() {} }); });
  await p.setze(NACHSEHER); await p.locator('#ls-fahren').click(); await p.bis('meldung', 'gewinnt nach|unentschieden', 60000);
  pruefe('nach einem hängenden Programm fährt das nächste, trotz vier Klicks und eines wartenden Laufs', (await p.text('hinweis')) === '', await p.text('hinweis'));
  await p.locator('#ls-fahren').click(); await p.evaluate(() => KursPy.reset()); await p.bis('meldung', 'gewinnt nach|unentschieden', 60000);
  pruefe('startet Python nebenher neu, läuft die Fahrt trotzdem', (await p.text('hinweis')) === '', await p.text('hinweis'));
  pruefe('Eingriffe: keine Skriptfehler', p.konsole.length === 0, p.konsole.slice(0, 3).join(' | '));
}

async function ohnePython() {
  const p = await seite({}, '', (page) => page.route(/lichtspur\.py|pyodide/, (r) => r.abort()));
  await p.locator('#ls-test').click(); await p.bis('teststand', 'nicht laden', 60000);
  await p.locator('#ls-gruppe').fill('Turbo'); await p.locator('#ls-kopieren').click(); await p.bis('teilstand', 'nicht laden', 60000);
  pruefe('ohne Verbindung bekommt nicht das Programm die Schuld', !/bricht ab/.test(await p.text('teststand')) && !/nicht antreten/.test(await p.text('teilstand')), await p.text('teststand') + ' ' + await p.text('teilstand'));
}

for (const r of await Promise.allSettled([ueben(), selbst(), abschicken(), turnier(), ansichten(), eingriffe(), ohnePython()])) {
  if (r.status === 'rejected') pruefe('Lauf ohne Ausnahme', false, String((r.reason && r.reason.stack) || r.reason).split('\n').slice(0, 6).join(' | '));
}
await browser.close();
console.log(`\n${anzahl - fehler} von ${anzahl} Prüfungen bestanden.`);
process.exit(fehler ? 1 : 0);
