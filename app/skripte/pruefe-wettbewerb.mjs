/* =============================================================
   pruefe-wettbewerb.mjs – Wettbewerbsseite im Browser mit mehreren Personen durchspielen, bis zum Ergebnis des Turniers.
   Aufruf:  node skripte/pruefe-wettbewerb.mjs [http://localhost:4431] [--bilder <Ordner>]
   Voraussetzung: gebauter Stand läuft unter der Basis-URL. Eine laufende API braucht es nicht: Alle Anfragen an /api/
   beantwortet die echte API (api/tests/hilfe.js) in diesem Prozess, mit Ablage im Arbeitsspeicher.
   Jede Person ist ein eigener Browserkontext; alle spielen gegen denselben Stand.
   ============================================================= */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const BASIS = (args.find((a) => /^https?:\/\//.test(a)) || 'http://localhost:4431').replace(/\/+$/, '');
const BILDER = args.includes('--bilder') ? args[args.indexOf('--bilder') + 1] : null;
if (BILDER) fs.mkdirSync(BILDER, { recursive: true });

const SALZ = 'pruef-wettbewerb-salz';
const kennung = (u) => crypto.createHmac('sha256', SALZ).update('github:' + u, 'utf8').digest('hex').slice(0, 32);
Object.assign(process.env, { ABLAGE: 'speicher', BENUTZER_SALT: SALZ, KURS_CODE: 'pruefkurs', DOZENT_IDS: kennung('pw-dozent') });
const h = createRequire(import.meta.url)('../../api/tests/hilfe.js');
h.lade(['abgleich', 'dozent', 'eintraege', 'geteilt', 'ich', 'konto', 'kurs', 'lager', 'startcheck', 'status', 'tutor', 'wettbewerb']);
h.neueAblage();

let fehler = 0, anzahl = 0;
function pruefe(name, ok, detail) { anzahl++; if (!ok) fehler++; console.log(`  ${ok ? 'OK    ' : 'FEHLER'} ${name}${detail && !ok ? ' – ' + detail : ''}`); }

const Z = 'def zug(vorn, links, rechts):\n';
const START = Z + '    if vorn > 0:\n        return "vor"\n    else:\n        return "rechts"\n';
const NACHSEHER = Z + '    if vorn > 0:\n        return "vor"\n    elif rechts > 0:\n        return "rechts"\n    else:\n        return "links"\n';
const WEIT = Z + '    if links > vorn and links > rechts:\n        return "links"\n    elif rechts > vorn:\n        return "rechts"\n    else:\n        return "vor"\n';
const drehen = (n) => Z + `    if vorn > ${n}:\n        return "vor"\n    elif rechts > links:\n        return "rechts"\n    else:\n        return "links"\n`;

const browser = await chromium.launch();
const alle = [];
/** Eine Person in eigenem Browserkontext; user null = Gast */
async function person(user, opt = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', ...opt });
  ctx.setDefaultTimeout(60000);
  await ctx.route((u) => u.pathname.startsWith('/api/'), async (route) => {
    const req = route.request(), u = new URL(req.url()), kopf = req.headers();
    const r = await h.aufruf(req.method(), u.pathname + u.search, {
      benutzer: user || undefined, body: req.postData() ?? undefined, ohneAppKopf: true,
      headers: { 'content-type': kopf['content-type'] || '', 'x-kurs-app': kopf['x-kurs-app'] || '' },
    });
    await route.fulfill({ status: r.status, contentType: 'application/json', body: JSON.stringify(r.daten) });
  });
  if (user) await h.aufruf('PUT', '/api/ich/zustimmung', { benutzer: user, body: { ablehnen: true } });
  const page = await ctx.newPage();
  page.konsole = [];
  page.on('pageerror', (e) => page.konsole.push(String(e)));
  /* abgelehnte Anfragen (400, 403, 409, 429) meldet der Browser selbst als Fehler; die gehören zum Ablauf */
  page.on('console', (m) => { if (m.type() === 'error' && !/\/api\/|\.auth|status of 4\d\d/.test(m.text() + (m.location().url || ''))) page.konsole.push(m.text() + ' ' + m.location().url); });
  page.on('dialog', (d) => d.accept());
  page.user = user;
  page.gehe = async (warte = '#w-ich') => {
    await page.goto(BASIS + '/werkzeuge/wettbewerb.html', { waitUntil: 'load' });
    await page.locator(warte).waitFor();
  };
  page.text = (id) => page.locator('#w-' + id).innerText();
  page.bis = (id, muster, ms = 40000) => page.waitForFunction(([i, m]) => new RegExp(m).test(document.getElementById('w-' + i).textContent), [id, muster], { timeout: ms })
    .catch(async (e) => { throw new Error(`#w-${id} wurde nicht zu /${muster}/, sondern: ${await page.locator('#w-' + id).textContent()} (${e.message.split('\n')[0]})`); });
  /* Eigenes Programm setzen wie auf der Lichtspur-Seite gespeichert */
  page.programm = async (code) => {
    await page.evaluate((c) => { const s = window.KursSpeicher.stand('demo', 'code:lichtspur'); s.aendern(() => ({ code: c })); s.sichern(); }, code);
    await page.gehe();
  };
  /* Lage der festen Teile, bezogen auf die Seite: darf sich beim Bedienen nicht ändern */
  page.lage = () => page.evaluate(() => {
    const o = document.querySelector('.w').getBoundingClientRect().top;
    return ['code', 'seit', 'satz', 'abgeben', 'meldung', 'verwalten', 'h-vgl', 'vergleichen', 'vstand', 'werte', 'holen', 'h-fass', 'fassliste'].map((i) => {
      const n = document.getElementById('w-' + i), r = n.getBoundingClientRect();
      return r.height ? `${i}:${Math.round(r.left)}/${Math.round(r.top - o)}/${Math.round(r.height)}` : i;
    }).join(' ');
  });
  page.breit = () => page.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('.w, .w .ls-karte')].map((n) => n.scrollWidth - n.clientWidth)));
  alle.push(page);
  return page;
}
const bild = async (page, name) => { if (BILDER) await page.screenshot({ path: path.join(BILDER, name + '.png'), fullPage: true }); };
const api = (user, methode, pfad, body) => h.aufruf(methode, pfad, { benutzer: user, body });
const gleich = (p, name, vorher) => p.lage().then((l) => pruefe(name, l === vorher, vorher + ' | ' + l));
const voll = () => [...document.querySelectorAll('#w-werte tr')].every((tr) => tr.cells[1].textContent !== '' && tr.cells[2].textContent !== '');
const tabelle = (p) => p.evaluate(() => [...document.querySelectorAll('#w-werte tr')].map((tr) => [...tr.cells].map((c) => c.textContent)));

const zurueck = (p) => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));   // auf den Tab zurückkommen
/* Nach zwei Bildern: Vorher gilt ein eben gesperrter Knopf noch als aktiv */
const fokusId = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(document.activeElement.id || document.activeElement.tagName)))));

/* Ein Teil darf scheitern, ohne die übrigen mitzureißen */
async function teil(name, fn) {
  console.log('\n' + name);
  try { await fn(); } catch (e) { pruefe(name + ': lief durch', false, String(e.message || e).split('\n')[0]); }
}

const a = await person('pw-anna'), b = await person('pw-bert'), d = await person('pw-dozent');

await teil('Gast', async () => {
  const g = await person(null);
  await g.gehe();
  pruefe('Gast: Anmeldekarte statt Abgabe', await g.locator('#w-gast').isVisible() && !(await g.locator('#w-abgabe').isVisible()) && !(await g.locator('#w-fassungen').isVisible()));
  pruefe('Gast: kein Umschalter für Dozenten', !(await g.locator('#w-schalter').isVisible()));
  pruefe('Gast: das Startprogramm steht da', (await g.locator('#w-code').textContent()) === START);
  const l = await g.lage();
  await g.locator('#w-vergleichen').click();
  await g.waitForFunction(voll, null, { timeout: 90000 });
  pruefe('Gast: Vergleich mit dem Startprogramm rechnet', (await g.text('th-alt')) === 'Start' && (await tabelle(g)).every((z) => z[3] === 'kaum verändert'));
  await gleich(g, 'Gast: nichts verrutscht', l);
  await bild(g, '01-gast');
});

await teil('Erste Abgabe', async () => {
  await a.gehe();
  pruefe('Zustand steht im Kopf', /Abgabe offen/.test(await a.text('zustand')));
  pruefe('erste Abgabe fragt Name, Kurscode und Einverständnis', await a.locator('#w-name').isVisible() && await a.locator('#w-kurscode').isVisible() && await a.locator('#w-ok').isVisible());
  const l = await a.lage();
  await a.locator('#w-abgeben').click(); await a.bis('meldung', 'Fantasienamen');
  await a.locator('#w-name').fill('Blechbüchse');
  await a.locator('#w-abgeben').click(); await a.bis('meldung', 'Kurscode');
  await a.locator('#w-kurscode').fill('falsch');
  await a.locator('#w-abgeben').click(); await a.bis('meldung', 'Haken');
  await a.locator('#w-ok').check();
  await a.locator('#w-abgeben').click(); await a.bis('meldung', 'stimmt nicht', 60000);
  await gleich(a, 'Fehlermeldungen verschieben nichts', l);
  await bild(a, '02-erste');
  await a.locator('#w-kurscode').fill('pruefkurs');
  await a.locator('#w-satz').fill('Vor der Wand nachsehen');
  await a.locator('#w-abgeben').click(); await a.bis('meldung', 'Fassung 1 ist abgegeben');
  pruefe('danach: Name genannt, Verwalten sichtbar', /als „Blechbüchse“/.test(await a.text('als')) && await a.locator('#w-umbenennen').isVisible());
  await gleich(a, 'erste Abgabe verschiebt nichts', l);
  pruefe('Fassung steht in der Liste', /Fassung 1[\s\S]*tritt im Turnier an/.test(await a.text('fassliste')) && (await a.text('seit')) === 'Wie Fassung 1.');
  await bild(a, '03-abgegeben');
});

await teil('Doppelter Name und Programmfehler', async () => {
  await b.gehe();
  await b.locator('#w-name').fill('blech büchse'); await b.locator('#w-kurscode').fill('pruefkurs'); await b.locator('#w-ok').check();
  const l = await b.lage();
  await b.locator('#w-abgeben').click(); await b.bis('meldung', 'hat schon jemand', 90000);
  await gleich(b, 'doppelter Name: nichts verrutscht', l);
  await b.programm(Z + '    return vorne\n');
  await b.locator('#w-name').fill('Kurvenkratzer'); await b.locator('#w-ok').check();
  await b.locator('#w-abgeben').click(); await b.bis('meldung', 'nicht antreten', 90000);
  pruefe('Fehler im Programm nennt die Zeile', /Zeile 2: /.test(await b.text('meldung')), await b.text('meldung'));
  await b.programm(NACHSEHER);
  await b.locator('#w-name').fill('Kurvenkratzer'); await b.locator('#w-ok').check();
  await b.locator('#w-abgeben').click(); await b.bis('meldung', 'Fassung 1 ist abgegeben', 90000);
  pruefe('Name ist nach Fehlversuchen noch frei', /als „Kurvenkratzer“/.test(await b.text('als')));
});

await teil('Zweite Fassung und Vergleich', async () => {
  await a.programm(WEIT);
  pruefe('„Seit Fassung 1 geändert“', (await a.text('seit')) === 'Seit Fassung 1 geändert.');
  const l = await a.lage();
  await a.locator('#w-satz').fill('Die längste Richtung nehmen');
  await a.locator('#w-abgeben').click(); await a.bis('meldung', 'Fassung 2 ist abgegeben', 90000);
  pruefe('zwei Fassungen, die neue tritt an', await a.locator('#w-fassliste li').count() === 2 && /Fassung 2[\s\S]*tritt im Turnier an[\s\S]*Fassung 1/.test(await a.text('fassliste')));
  await a.locator('#w-abgeben').click(); await a.bis('meldung', 'schon abgegeben');
  await gleich(a, 'zweite Abgabe: nichts verrutscht', l);
  await a.gehe();
  const l2 = await a.lage();
  /* überholter Klick: Fassung 1 anstoßen, sofort Fassung 2 */
  await a.getByRole('button', { name: 'Fassung 1 vergleichen' }).click();
  await a.getByRole('button', { name: 'Fassung 2 vergleichen' }).click();
  await a.bis('vstand', 'genau Fassung 2', 90000);
  pruefe('der zweite Klick gilt', (await a.text('th-alt')) === 'Fassung 2' && (await tabelle(a)).every((z) => z[3] === 'kaum verändert'), JSON.stringify(await tabelle(a)));
  await a.getByRole('button', { name: 'Fassung 1 vergleichen' }).click();
  await a.bis('vstand', 'Fertig verglichen', 90000);
  const t = await tabelle(a);
  pruefe('Vergleich: sieben Zeilen mit Zahlen und Unterschied', t.length === 7 && t.every((z) => /^\d+$/.test(z[1]) && /^\d+$/.test(z[2])
    && z[3] === (z[2] - z[1] >= 10 ? (z[2] - z[1]) + ' mehr' : z[2] - z[1] <= -10 ? (z[1] - z[2]) + ' weniger' : 'kaum verändert')), JSON.stringify(t));
  await gleich(a, 'Vergleich: nichts verrutscht', l2);
  await bild(a, '04-vergleich');
});

await teil('Zurückholen und antreten lassen', async () => {
  const l = await a.lage();
  await a.locator('#w-holen').focus(); await a.keyboard.press('Enter');
  pruefe('zurückgeholt mit der Tastatur: Fokus geht nicht verloren', (await fokusId(a)) !== 'BODY', await fokusId(a));
  pruefe('zurückgeholt: Programm ist Fassung 1', (await a.locator('#w-code').textContent()) === START && (await a.text('seit')) === 'Wie Fassung 1.', await a.text('seit'));
  await a.getByRole('button', { name: 'Rückgängig' }).click();
  pruefe('Rückgängig bringt das Programm zurück', (await a.locator('#w-code').textContent()) === WEIT);
  await a.locator('#w-antreten').click(); await a.bis('meldung', 'tritt Fassung 1 an');
  pruefe('Fassung 1 tritt an', /Fassung 1[^\n]*\s+tritt im Turnier an/.test(await a.text('fassliste')), await a.text('fassliste'));
  await gleich(a, 'Zurückholen und Wechseln: nichts verrutscht', l);
});

await teil('Tageslimit', async () => {
  for (let n = 1; n <= 3; n++) await api(a.user, 'POST', '/api/wettbewerb', { code: drehen(n), satz: '' });
  const l = await a.lage();
  await a.locator('#w-abgeben').click(); await a.bis('meldung', 'verbraucht|Morgen', 90000);
  pruefe('Tageslimit: Abgeben ist aus', await a.locator('#w-abgeben').isDisabled());
  await gleich(a, 'Tageslimit: Meldung verschiebt nichts am Abgeben', l.replace(/ fassliste.*/, '') + l.slice(l.indexOf(' fassliste')));
});

await teil('Dozentenansicht', async () => {
  await d.gehe();
  await d.getByRole('button', { name: 'Turnier (Dozent)' }).click();
  await d.bis('zahlwort', 'abgegeben');
  pruefe('Zahl und Namen stehen da', (await d.text('zahl')) === '2' && /Blechbüchse/.test(await d.text('abgaben')) && /Kurvenkratzer/.test(await d.text('abgaben')), await d.text('abgaben'));
  await api('pw-bert', 'PUT', '/api/ich/zustimmung', { kursname: 'Bert Beispiel' });
  await d.bis('abgaben', 'Fassung', 30000);
  pruefe('Kursnamen erst auf Knopfdruck', !/Bert Beispiel/.test(await d.text('abgaben')));
  await api('pw-carla', 'PUT', '/api/ich/zustimmung', { ablehnen: true });
  await api('pw-carla', 'POST', '/api/ich/freischalten', { code: 'pruefkurs' });
  await api('pw-carla', 'POST', '/api/wettbewerb', { code: drehen(2), satz: '', name: 'Hallenhai', zustimmung: true });
  await d.bis('zahl', '^3$', 30000);
  pruefe('neue Abgabe erscheint von selbst', /Hallenhai/.test(await d.text('abgaben')));
  await d.locator('#w-kursnamen').click();
  pruefe('Kursnamen gezeigt', /Bert Beispiel/.test(await d.text('abgaben')), await d.text('abgaben'));
  await d.locator('#w-kursnamen').click();
  await d.getByRole('button', { name: 'Kurvenkratzer sperren' }).click();
  await d.bis('abgaben', 'Name gesperrt');
  pruefe('gesperrter Name steht nicht offen da', !/Kurvenkratzer/.test(await d.text('abgaben')), await d.text('abgaben'));
  await bild(d, '05-dozent');
});

await teil('Gesperrter Name', async () => {
  const l = await b.lage();
  await zurueck(b); await b.bis('meldung', 'wurde gesperrt');
  await gleich(b, 'Sperre bei offener Seite: nichts verrutscht', l);
  await b.locator('#w-abgeben').click();
  pruefe('Abgeben mit gesperrtem Namen führt zu „Namen ändern“', (await fokusId(b)) === 'w-umbenennen', await fokusId(b));
  await bild(b, '06-gesperrt');
  const nenne = async (name) => { await b.locator('#w-umbenennen').click(); pruefe('gesperrter Name steht nicht im Feld', (await b.locator('dialog[open] input').inputValue()) === ''); await b.locator('dialog[open] input').fill(name); await b.locator('dialog[open] button', { hasText: 'Speichern' }).click(); };
  await nenne('Kurvenkratzer'); await b.bis('meldung', 'ist gesperrt');
  await nenne('Funkenflug'); await b.bis('meldung', 'als „Funkenflug“');
  pruefe('neuer Name gilt', /Funkenflug/.test(await b.text('als')));
  await gleich(b, 'neuer Name: nichts verrutscht', l);
});

await teil('Zwei Tabs und zurückkommen', async () => {
  const x = await person('pw-xaver'), y = await person('pw-xaver');
  await x.gehe(); await y.gehe();
  pruefe('ohne Dozentenrolle kein leerer Platz für den Umschalter', await x.locator('#w-schalter').evaluate((n) => n.getBoundingClientRect().height) === 0);
  await api('pw-xaver', 'POST', '/api/ich/freischalten', { code: 'pruefkurs' });
  await api('pw-xaver', 'POST', '/api/wettbewerb', { code: drehen(3), satz: '', name: 'Zweitab', zustimmung: true });
  await zurueck(y); await y.bis('fassliste', 'Fassung 1');
  pruefe('anderer Tab: Abgabe ist da, Vergleichstext passt dazu', /Fassung 1 neben/.test(await y.text('vstand')) && /Zweitab/.test(await y.text('als')), await y.text('vstand'));
  const schreibe = (code) => y.evaluate((c) => { const s = window.KursSpeicher.stand('demo', 'code:lichtspur'); s.aendern(() => ({ code: c })); s.sichern(); }, code);   // ohne Neuladen
  await api('pw-xaver', 'DELETE', '/api/wettbewerb');
  await schreibe(drehen(1));
  await y.locator('#w-abgeben').click(); await y.bis('meldung', 'Haken beim Einverständnis', 90000);
  pruefe('verlangter Haken ist auch zu sehen', await y.locator('#w-ok').isVisible() && /Noch keine Fassung/.test(await y.text('fassliste')));
  await schreibe(drehen(1) + '\n' + drehen(2));
  await y.locator('#w-name').fill('Zweitab'); await y.locator('#w-ok').check();
  await y.locator('#w-abgeben').click(); await y.bis('meldung', 'steht zweimal da', 90000);
  pruefe('doppelte Funktion: Rat passt zur Seite, Fokus bleibt', /Lösche eine davon/.test(await y.text('meldung')) && !/Gruppe/.test(await y.text('meldung')) && (await fokusId(y)) === 'w-abgeben', await y.text('meldung') + ' | ' + await fokusId(y));
});

await teil('Namen ändern und aufhören', async () => {
  const c = await person('pw-carla');
  await c.gehe();
  await c.locator('#w-umbenennen').click();
  if (await c.locator('dialog[open]').count()) { await c.locator('dialog[open] input').fill('Hallenhai zwei'); await c.locator('dialog[open] button', { hasText: 'Speichern' }).click(); await c.bis('als', 'Hallenhai zwei'); pruefe('Namen ändern wirkt', true); }
  await c.locator('#w-aufhoeren').click();
  const knopf = c.getByRole('button', { name: 'Aufhören und löschen' });
  if (await knopf.count()) await knopf.click();
  await c.bis('meldung', 'Gelöscht');
  pruefe('aufgehört: Fokus geht nicht verloren', (await fokusId(c)) !== 'BODY', await fokusId(c));
  pruefe('aufgehört: keine Fassungen, Felder wie am Anfang', /Noch keine Fassung/.test(await c.text('fassliste')) && await c.locator('#w-name').isVisible() && !(await c.locator('#w-umbenennen').isVisible()));
  const s = await api('pw-carla', 'GET', '/api/wettbewerb');
  pruefe('aufgehört: Server ist leer', s.daten.fassungen.length === 0 && s.daten.name === '' && !s.daten.zustimmung);
});

await teil('Geschlossen', async () => {
  await b.programm(drehen(1));
  await d.locator('#w-offen').click(); await d.bis('offen', 'Wieder öffnen'); await d.bis('zustand', 'geschlossen');
  const l = await b.lage();
  await b.locator('#w-abgeben').click(); await b.bis('meldung', 'Abgabe ist geschlossen', 90000);
  pruefe('offene Seite erfährt vom Schließen', await b.locator('#w-abgeben').isDisabled() && /geschlossen/.test(await b.text('zustand')));
  await gleich(b, 'Schließen: nichts verrutscht', l);
  await api('pw-dozent', 'PUT', '/api/dozent/wettbewerb', { offen: true });
  await zurueck(b); await b.bis('zustand', 'offen');
  pruefe('wieder geöffnet: kein Satz über die geschlossene Abgabe mehr', !/geschlossen/.test(await b.text('meldung')), await b.text('meldung'));
  pruefe('wieder geöffnet: Abgeben geht ohne Neuladen', await b.locator('#w-abgeben').isEnabled());
  await api('pw-dozent', 'PUT', '/api/dozent/wettbewerb', { offen: false });
  await a.gehe();
  pruefe('geschlossen: Abgeben und Wechseln aus', await a.locator('#w-abgeben').isDisabled() && await a.locator('#w-antreten').isDisabled() && /Die Abgabe ist geschlossen\. Es tritt Fassung \d+ an\./.test(await a.text('meldung')), await a.text('meldung'));
  await a.locator('#w-vergleichen').click(); await a.waitForFunction(voll, null, { timeout: 90000 });
  pruefe('geschlossen: Vergleichen geht weiter', true);
  await bild(a, '07-geschlossen');
});

await teil('Turnier bis zum Ergebnis', async () => {
  await d.goto(BASIS + '/werkzeuge/lichtspur.html?abgaben#turnier', { waitUntil: 'load' });
  await d.waitForFunction(() => document.querySelectorAll('#ls-liste li:not(.is-frei)').length >= 2 && !document.getElementById('ls-turnier').disabled, null, { timeout: 120000 });
  await d.locator('#ls-turnier').click();
  await d.waitForFunction(() => /Ergebnis gespeichert/.test(document.querySelector('.ls').textContent), null, { timeout: 300000 });
  pruefe('Ergebnis ist gespeichert', true);
  await bild(d, '08-turnier');
  for (const [p, fremd] of [[a, /Funkenflug/], [b, /Blechbüchse/]]) {
    await p.gehe();
    await p.locator('#w-ergebnis').waitFor();
    pruefe(p.user + ': eigenes Ergebnis', /Platz \d+ von \d+|Nicht angetreten/.test(await p.text('platz')) && /Fassung \d+/.test(await p.text('anteil')), await p.text('ergebnis'));
    pruefe(p.user + ': keine fremden Namen', !fremd.test(await p.locator('.w').textContent()));
  }
  await bild(a, '09-ergebnis');
  await d.gehe(); await d.getByRole('button', { name: 'Turnier (Dozent)' }).click(); await d.bis('letztes', 'Letztes gespeichertes Ergebnis');
  await d.locator('#w-offen').click(); await d.bis('offen', 'Abgabe schließen');
  pruefe('wieder öffnen geht', true);
});

await teil('Ansichten', async () => {
  for (const [name, opt] of [['1440', {}], ['tablet-quer', { viewport: { width: 1024, height: 768 } }], ['tablet-hoch', { viewport: { width: 768, height: 1024 } }], ['dunkel', { colorScheme: 'dark' }]]) {
    for (const user of ['pw-anna', 'pw-dozent', null]) {
      const p = await person(user, opt);
      await p.gehe();
      const wer = `${name}, ${user || 'Gast'}`;
      pruefe(wer + ': kein seitliches Rollen', await p.breit() <= 0, await p.breit() + ' px');
      const klein = await p.evaluate(() => [...document.querySelectorAll('.w button, .w a.k-btn, .w input:not([type=checkbox])')].filter((n) => n.checkVisibility({ visibilityProperty: true }) && !n.closest('.k-copy__bar') && n.getBoundingClientRect().height < 43.5).map((n) => n.id || n.textContent));
      pruefe(wer + ': Bedienelemente mindestens 44 px hoch', klein.length === 0, klein.join());
      await bild(p, `10-${name}-${user || 'gast'}`);
      if (user === 'pw-dozent') {
        await p.getByRole('button', { name: 'Turnier (Dozent)' }).click(); await p.bis('zahlwort', 'abgegeben');
        pruefe(wer + ' (Turnier): kein seitliches Rollen', await p.breit() <= 0, await p.breit() + ' px');
        await bild(p, `11-${name}-turnier`);
      }
      await p.context().close();
      alle.splice(alle.indexOf(p), 1);
      pruefe(wer + ': keine Konsolenfehler', p.konsole.length === 0, p.konsole.slice(0, 3).join(' | '));
    }
  }
});

await teil('Ohne Server', async () => {
  const p = await person('pw-anna');
  await p.route((u) => u.pathname.startsWith('/api/'), (r) => r.abort());
  await p.gehe('#w-fehler');
  pruefe('Meldung und „Erneut versuchen“', await p.locator('#w-nochmal').isVisible() && /Keine Verbindung|nicht geklappt/.test(await p.text('fehlertext')), await p.text('fehlertext'));
  await p.unroute((u) => u.pathname.startsWith('/api/'));
  p.konsole.length = 0;
});

for (const p of alle) if (p.konsole.length) pruefe((p.user || 'Gast') + ': keine Konsolenfehler', false, p.konsole.slice(0, 3).join(' | '));
pruefe('API: keine unerwarteten Fehler im Protokoll', h.kontext.fehler.length === 0, h.kontext.fehler.slice(0, 3).join(' | '));
await browser.close();
console.log(`\n${anzahl - fehler} von ${anzahl} Prüfungen bestanden.`);
process.exit(fehler ? 1 : 0);
