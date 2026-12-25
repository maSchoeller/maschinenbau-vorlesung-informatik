/* =============================================================
   pruefe-dozent.mjs – Dozentenansicht, Startdialog und Lager-Ansicht im Browser (Vertrag Abschnitt 14)
   Aufruf:  node skripte/pruefe-dozent.mjs [http://localhost:4340]
   Voraussetzung: gebauter Stand läuft mit lokaler API, und die Testidentität DOZENT ist eingetragen:
     DOZENT_IDS=<Kennung> BENUTZER_SALT=lokal-test ABLAGE=datei … swa start app/<ausgabe> --api-location api …
     Kennung für den Salt „lokal-test“:  node skripte/pruefe-dozent.mjs --kennung
   pruefe-alles.mjs setzt das selbst. Jedes Konto ist ein eigener Browser-Kontext mit Testidentität des Emulators.
   Alle Zahlen gelten für die Konten dieses Laufs; schon vorhandene Konten in der Ablage stören nicht.
   Tests:
     t1  Gast: Hinweis und Anmelde-Knopf, keine Anfrage an /api/dozent, kein Startdialog, nur Gäste sehen die Leiste
     t2  fremdes Konto: eigene Kennung zum Eintragen, API 403, kein Eintrag „Dozent“, kein Verweis auf der Kontoseite
     t3  Startdialog: vorbelegt, Ablehnen merkt sich der Server, Zustimmen wirkt sofort
     t4  Kurs: Zeile je Konto, Zahlen je Termin, Aufgaben eines Kontos mit Versuchen, Tipps, Fehler und Code, Sicht „Aufgaben“
     t5  Unterricht: wer hängt, Erledigt, Stand des Tages, Lager und Beamer-Ansicht ohne Namen
     t6  Vorbereiten: nächster Termin, Ablaufplan, „Hier hakte es“, Startcheck öffnen und schließen
     t7  Einstellungen: Kursgröße, Verschieben mit Mitziehen, Zurücksetzen, CSV
     t8  Tablet: Inhalt ab spätestens y = 150, kein seitliches Scrollen; Verweise; keine Konsolenfehler
   ============================================================= */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { chromium } from 'playwright';

const DOZENT = 'pruef-dozent';
function dozentKennung(salt = 'lokal-test') {
  return crypto.createHmac('sha256', salt).update('github:' + DOZENT, 'utf8').digest('hex').slice(0, 32);
}

const args = process.argv.slice(2);
if (args.includes('--kennung')) { console.log(dozentKennung()); process.exit(0); }
const BASIS = (args.find((a) => /^https?:\/\//.test(a)) || 'http://localhost:4340').replace(/\/+$/, '');
const LAUF = Date.now().toString(36).slice(-6);
const ZEIT = 60000;   /* der Emulator braucht für die erste Anfrage je Seite spürbar */

let fehler = 0, anzahl = 0;
function pruefe(name, ok, detail) {
  anzahl++; if (!ok) fehler++;
  console.log(`  ${ok ? 'OK    ' : 'FEHLER'} ${name}${detail !== undefined && detail !== '' ? ' – ' + detail : ''}`);
}

let browser;
async function geraet(userId, viewport = { width: 1180, height: 748 }) {
  const ctx = await browser.newContext({ viewport, serviceWorkers: 'block', acceptDownloads: true });
  ctx.setDefaultTimeout(ZEIT);
  const page = await ctx.newPage();
  const g = { ctx, page, konsole: [], dozentAufrufe: 0 };
  /* ein Termin ohne Ablaufplan antwortet mit 404; die Seite sagt das selbst */
  page.on('console', (m) => { if (m.type() === 'error' && !/api\/dozent\/ablauf/.test(m.location().url)) g.konsole.push(m.text() + ' ' + m.location().url); });
  page.on('pageerror', (e) => g.konsole.push(String(e)));
  page.on('request', (r) => { if (/\/api\/dozent\//.test(r.url())) g.dozentAufrufe++; });
  if (userId) {
    await page.goto(BASIS + '/.auth/login/github', { waitUntil: 'domcontentloaded' });
    for (const [sel, wert] of [['#userId', userId], ['#userDetails', 'Test-' + userId]]) {
      const f = page.locator(sel); await f.fill(wert); await f.dispatchEvent('keyup');
    }
    await Promise.all([page.waitForURL((u) => !u.pathname.startsWith('/.auth/login')), page.locator('#submit').click()]);
  }
  return g;
}
const gehe = (g, pfad) => g.page.goto(BASIS + '/' + pfad, { waitUntil: 'load', timeout: ZEIT });
const block = (g) => g.page.evaluate(() => [...document.querySelectorAll('[data-dz-block]')].filter((n) => !n.hidden).map((n) => n.getAttribute('data-dz-block')).join(','));
async function dozentSeite(g, anker) {
  await gehe(g, 'dozent.html' + (anker ? '#' + anker : ''));
  await g.page.waitForFunction(() => { const n = document.querySelector('[data-dz-laedt]'); return n && n.hidden; });
}
const bereich = async (g, name) => {
  await g.page.locator(`[data-dz-reiter="${name}"]`).click();
  await g.page.locator(`[data-dz-ansicht="${name}"]`).waitFor();
};
const api = (g, pfad, methode, body) => g.page.evaluate(async ([p, m, b]) => {
  const r = await fetch(p, m ? { method: m, headers: { 'content-type': 'application/json', 'x-kurs-app': '1' }, body: b ? JSON.stringify(b) : undefined } : undefined);
  return { status: r.status, daten: await r.json().catch(() => null) };
}, [pfad, methode || null, body || null]);

/** Ein Konto, das mitmacht, mit Lernstand. akten: {Aufgaben-id: Werte}, geloest: ids */
async function konto(userId, name, { geloest = [], akten = {}, code = {} } = {}) {
  const g = await geraet(userId);
  await gehe(g, 'offline.html');
  const z = await api(g, '/api/ich/zustimmung', 'PUT', { kursname: name });
  if (z.status !== 200) throw new Error('Zustimmung für ' + userId + ': ' + JSON.stringify(z));
  const jetzt = new Date().toISOString(), za = z.daten.zustimmung.am;
  const eintrag = (pfad, wert) => ({ pfad: 'inf-mb/' + pfad, wert, geaendert: jetzt });
  const eintraege = [];
  if (geloest.length) eintraege.push(eintrag('v01/aufg', Object.fromEntries(geloest.map((i) => [i, 1]))));
  for (const [id, a] of Object.entries(akten)) {
    eintraege.push(eintrag(`v01/akte:${id}:pruef001`, {
      v: 1, za, g: jetzt, z: jetzt, n: 0, f: 0, l: null, nl: null, a: 0, t: 0, s: null, e: null, h: null, hz: null, m: null, log: [], ...a,
    }));
  }
  for (const [id, text] of Object.entries(code)) eintraege.push(eintrag('v01/code:' + id, { code: text }));
  if (eintraege.length) {
    const r = await api(g, '/api/abgleich', 'POST', { eintraege, seit: null });
    if (r.status !== 200 || r.daten.uebernommen !== eintraege.length) throw new Error('Lernstand für ' + userId + ' nicht angelegt: ' + JSON.stringify(r));
  }
  await g.ctx.close();
}

browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
try {
  const kurs = await fetch(BASIS + '/app/daten/kurs.json').then((r) => r.json());
  const v01 = kurs.lektionen[0];
  const pflicht = v01.aufgaben.filter((a) => a.pruefbar.length > 0 && a.teil !== 'K');
  const [a1, a2] = pflicht;
  console.log(`Dozenten-Prüfung gegen ${BASIS} (Lauf ${LAUF}; Aufgaben ${a1.id}, ${a2.id})`);

  console.log('\nt1 Gast');
  const gast = await geraet(null);
  await dozentSeite(gast);
  pruefe('t1 Gast sieht den Hinweis zum Anmelden', await block(gast) === 'gast');
  await gehe(gast, 'index.html');
  await gast.page.waitForTimeout(2000);
  pruefe('t1 kein Startdialog, kein Eintrag „Dozent“', await gast.page.locator('dialog.sd').count() === 0 && await gast.page.locator('[data-app-dozent]').isHidden());
  pruefe('t1 keine Anfrage an /api/dozent, keine Konsolenfehler', gast.dozentAufrufe === 0 && gast.konsole.length === 0, gast.konsole.join(' | '));
  await gehe(gast, v01.labor);
  await gast.page.locator('.kp-hinweis').waitFor();
  pruefe('t1 nur Gäste sehen auf der Terminseite die Leiste zum Anmelden', await gast.page.locator('dialog.sd').count() === 0);
  await gast.ctx.close();

  console.log('\nt2 fremdes Konto');
  const fremd = await geraet('fremd-' + LAUF);
  await dozentSeite(fremd);
  const kennung = await fremd.page.locator('[data-dz-kennung]').textContent();
  pruefe('t2 zeigt die eigene Kennung zum Eintragen', await block(fremd) === 'fremd' && /^[0-9a-f]{32}$/.test(kennung), kennung);
  pruefe('t2 Kennung ist die aus /api/ich', kennung === (await api(fremd, '/api/ich')).daten.benutzerId);
  pruefe('t2 keine Anfrage an /api/dozent, keine Konsolenfehler', fremd.dozentAufrufe === 0 && fremd.konsole.length === 0, fremd.konsole.join(' | '));
  pruefe('t2 direkter Aufruf der API: 403 ohne Daten', await api(fremd, '/api/dozent/kurs').then((r) => r.status === 403 && Object.keys(r.daten).sort().join() === 'fehler,meldung'));
  await gehe(fremd, 'konto.html');
  await fremd.page.waitForFunction(() => { const n = document.querySelector('[data-konto-laedt]'); return n && n.hidden; });
  pruefe('t2 Kontoseite ohne Verweis und ohne Eintrag „Dozent“', await fremd.page.locator('[data-konto-dozent]').isHidden() && await fremd.page.locator('[data-app-dozent]').isHidden());
  await fremd.ctx.close();

  console.log('\nt3 Startdialog');
  const neu = await geraet('neu-' + LAUF);
  await gehe(neu, 'index.html');
  const dialog = neu.page.locator('dialog.sd');
  await dialog.waitFor();
  pruefe('t3 Dialog auf „Heute“, Name vorbelegt', await dialog.locator('input').inputValue() === 'Test-neu-' + LAUF, await dialog.locator('input').inputValue());
  const lage = await dialog.boundingBox();
  pruefe('t3 Dialog steht in der Mitte', Math.abs(lage.x + lage.width / 2 - 590) < 4 && Math.abs(lage.y + lage.height / 2 - 374) < 4, JSON.stringify(lage));
  await dialog.locator('input').fill('x');
  await dialog.getByText('Los geht’s').click();
  pruefe('t3 zu kurzer Name: Hinweis, Dialog bleibt', (await dialog.locator('.sd-status').textContent()).includes('2 bis 30') && await dialog.count() === 1);
  await dialog.getByText('Ohne Mitmachen weiter').click();
  await dialog.waitFor({ state: 'detached' });
  const nach = (await api(neu, '/api/ich')).daten;
  pruefe('t3 Ablehnen: keine Zustimmung, nicht noch einmal gefragt', nach.zustimmung === null && nach.fragen === false, JSON.stringify([nach.zustimmung, nach.fragen]));
  await gehe(neu, v01.labor);
  await neu.page.waitForTimeout(2000);
  pruefe('t3 nach dem Ablehnen auch auf der Terminseite kein Dialog', await dialog.count() === 0);
  pruefe('t3 angemeldet ohne Zustimmung: keine Leiste „Dein Dozent kann dir noch nicht helfen“', await neu.page.locator('.kp-hinweis').count() === 0);
  await neu.ctx.close();
  const ja = await geraet('ja-' + LAUF);
  await gehe(ja, v01.labor);
  await ja.page.locator('dialog.sd input').fill('Ja ' + LAUF);
  await ja.page.locator('dialog.sd').getByText('Los geht’s').click();
  await ja.page.locator('dialog.sd').waitFor({ state: 'detached' });
  pruefe('t3 Zustimmen auf der Terminseite gespeichert', (await api(ja, '/api/ich')).daten.kursname === 'Ja ' + LAUF);
  await ja.page.locator('.kp-zeile').first().waitFor({ state: 'attached' });
  pruefe('t3 „Ich hänge“ ist ohne Neuladen da', await ja.page.locator('.kp-zeile').count() > 0);
  pruefe('t3 keine Konsolenfehler', ja.konsole.length === 0, ja.konsole.join(' | '));
  await ja.ctx.close();

  const doz = await geraet(DOZENT);
  await gehe(doz, 'offline.html');
  const ich = (await api(doz, '/api/ich')).daten;
  if (!ich.dozent) {
    console.error(`\nDie Testidentität „${DOZENT}“ ist nicht als Dozent eingetragen. Emulator mit DOZENT_IDS=${ich.benutzerId} starten.`);
    process.exit(2);
  }
  const vorher = (await api(doz, '/api/kurs/aktuell')).daten;
  await api(doz, '/api/kurs/aktuell', 'PUT', { aktuell: 'V01' });

  const jetzt = new Date().toISOString();
  const [N1, N2] = ['Eins ' + LAUF, 'Zwei ' + LAUF];
  await konto('k1-' + LAUF, N1, {
    geloest: a1.pruefbar,
    akten: Object.fromEntries(a1.pruefbar.map((i) => [i, { n: 2, f: 1, a: 60, t: 1, l: jetzt, nl: 2, log: [[jetzt, 0, 1, 2, 'Ergebnis'], [jetzt, 1, 2, 2, null]] }])),
  });
  await konto('k2-' + LAUF, N2, {
    akten: { [a2.pruefbar[0]]: { n: 4, f: 4, a: 300, t: 2, h: jetzt, s: null, e: 'NameError', log: [[jetzt, 0, 0, 2, 'NameError']] } },
    code: { [a2.pruefbar[0]]: 'print(pruefcode)' },
  });
  const daten = (await api(doz, '/api/dozent/kurs')).daten;
  const s1 = daten.studierende.find((s) => s.name === N1), s2 = daten.studierende.find((s) => s.name === N2);
  pruefe('API kennt beide Konten mit fester Nummer', s1 && s2 && s1.nr > 0 && s2.nr > s1.nr, JSON.stringify([s1, s2]));
  const nr = (s) => 'Konto ' + String(s.nr).padStart(2, '0');

  console.log('\nt4 Kurs');
  await dozentSeite(doz, 'kurs');
  const zeile = (s) => doz.page.locator(`.dz-konten tr[data-dz-id="${s.id}"]`);
  await zeile(s1).waitFor();
  const z1 = await zeile(s1).locator('th, td').allTextContents();
  pruefe('t4 Zeile: Kontonummer ohne Namen, gelöste Pflicht, zuletzt heute', z1[0] === nr(s1) && z1[1].startsWith('1 von ') && z1[2] === 'heute' && z1[4] === String(a1.pruefbar.length * 2) && z1[5] === '1', z1.join(' | '));
  pruefe('t4 keine Namen ohne Haken', !(await doz.page.locator('[data-dz-ansicht="kurs"]').textContent()).includes(LAUF));
  await doz.page.locator('[data-dz-namen]').check();
  pruefe('t4 „Namen zeigen“ blendet die Namen ein', (await zeile(s1).locator('th').textContent()).startsWith(N1));
  await doz.page.locator('[data-dz-namen]').uncheck();
  pruefe('t4 Kopfzahlen: vier Angaben', await doz.page.locator('[data-dz-zahlen] .dz-kennzahl').count() === 4);
  await zeile(s2).locator('.dz-konto__knopf').click();
  const seite = doz.page.locator('dialog[data-dz-konto]');
  const aufgabe = seite.locator(`tr[data-dz-aufgabe="${a2.pruefbar.join(' ')}"]`);
  await aufgabe.waitFor();
  const zellen = await aufgabe.locator('td').allTextContents();
  pruefe('t4 Konto: Stand, Läufe, Zeit, Tipps, Fehler', zellen[0].includes('hängt') && zellen[1] === '4' && zellen[2] === '5 min' && zellen[3] === '2' && zellen[4] === 'NameError', zellen.join(' | '));
  await aufgabe.getByText('Code ansehen').click();
  pruefe('t4 Konto: gespeicherter Code', (await aufgabe.locator('pre').textContent()) === 'print(pruefcode)');
  await seite.locator('[data-dz-konto-zu]').click();
  pruefe('t4 Seitenansicht schließt', !(await seite.isVisible()));
  await doz.page.locator('[data-dz-sicht="aufgaben"]').click();
  const zeilen = await doz.page.locator('[data-dz-aufgaben] tbody tr').evaluateAll((tr) => tr.map((r) => [...r.children].map((c) => c.textContent)));
  const za = zeilen.find((z) => z[0] === a1.titel);
  pruefe('t4 Sicht „Aufgaben“: eine Zeile je Station, Quote und Median', zeilen.length >= pflicht.length && za && /^\d+ von \d+$/.test(za[2]) && / %$/.test(za[3]) && za[4] !== '–' && za[5] !== '–', JSON.stringify(za));

  console.log('\nt5 Unterricht');
  await bereich(doz, 'unterricht');
  const haengt = doz.page.locator('.dz-haengt li', { hasText: nr(s2) });
  await haengt.waitFor();
  const text = await haengt.textContent();
  pruefe('t5 wer hängt: Aufgabe, Versuche, Fehler, Wartezeit', text.includes(a2.titel) && text.includes('4 Versuche') && text.includes('NameError') && /seit |gerade eben/.test(text), text);
  pruefe('t5 wer gelöst hat, steht nicht in der Liste', await doz.page.locator('.dz-haengt li', { hasText: nr(s1) }).count() === 0);
  const stand = await doz.page.locator('[data-dz-heute] tbody tr', { hasText: a2.titel }).locator('td').allTextContents();
  pruefe('t5 Stand des Tages zählt den Hänger', Number(stand[3]) >= 1, stand.join(' | '));
  await haengt.getByText('Erledigt').click();
  await haengt.waitFor({ state: 'detached' });
  await dozentSeite(doz, 'unterricht');
  await doz.page.locator('[data-dz-haengt]').locator('ol, p').first().waitFor();
  pruefe('t5 „Erledigt“ nimmt den Eintrag aus der Liste, auch nach dem Neuladen', await haengt.count() === 0);
  await doz.page.locator('[data-dz-lager] .lg-zahl').waitFor();
  await doz.page.locator('[data-dz-beamer]').click();
  const beamer = doz.page.locator('dialog.lg-beamer');
  await beamer.locator('.lg-zahl').waitFor();
  const gross = await beamer.textContent();
  pruefe('t5 Beamer-Ansicht zeigt das Lager ohne Konten und Namen', gross.includes('Unser Lager') && !gross.includes('Konto') && !gross.includes(LAUF), gross.slice(0, 120));
  await doz.page.keyboard.press('Escape');
  pruefe('t5 Beamer-Ansicht schließt mit Esc', !(await beamer.isVisible()));

  console.log('\nt6 Vorbereiten');
  await bereich(doz, 'vorbereiten');
  const naechster = await doz.page.locator('[data-dz-lektion]').inputValue();
  pruefe('t6 vorbelegt ist ein Termin mit Seiten', kurs.lektionen.some((l) => l.nr === naechster), naechster);
  await doz.page.locator('[data-dz-lektion]').selectOption('V02');
  await doz.page.waitForFunction(() => { const t = document.querySelector('[data-dz-plan]'); return t && t.textContent.trim() && !/Einen Moment/.test(t.textContent); });
  pruefe('t6 Kopf nennt Termin und beide Seiten', (await doz.page.locator('[data-dz-vor-kopf]').textContent()).includes('Termin 02') && await doz.page.locator('[data-dz-vor-kopf] a').count() === 2);
  pruefe('t6 „Hier hakte es“ nennt Aufgaben aus Termin 01', (await doz.page.locator('[data-dz-haken-titel]').textContent()).includes('Termin 01') && await doz.page.locator('[data-dz-haken] li').count() > 0);
  await doz.page.locator('[data-dz-check] summary').click();
  const frage = doz.page.locator('[data-dz-check-fragen]');
  /* aus einem früheren Lauf kann schon eine Frage da sein */
  if (!(await frage.locator('textarea').count())) await doz.page.locator('[data-dz-sc="frage-neu"]').click();
  await frage.locator('textarea').first().fill('Was ist 1 + 1?');
  await frage.locator('input').first().fill('2');
  await doz.page.locator('[data-dz-sc="oeffnen"]').click();
  await doz.page.locator('[data-dz-sc="schliessen"]').waitFor();
  pruefe('t6 Startcheck öffnet', (await api(doz, '/api/startcheck')).daten.offen === true);
  await doz.page.locator('[data-dz-sc="schliessen"]').click();
  await doz.page.locator('[data-dz-sc="schliessen"]').waitFor({ state: 'hidden' });
  pruefe('t6 Startcheck schließt', (await api(doz, '/api/startcheck')).daten.offen !== true);

  console.log('\nt7 Einstellungen');
  await bereich(doz, 'einstellungen');
  const groesse = doz.page.locator('[data-dz-kursgroesse]');
  await groesse.fill('99');
  await groesse.press('Tab');
  await doz.page.locator('.app-meldung', { hasText: 'Kursgröße gespeichert' }).waitFor();
  await bereich(doz, 'kurs');
  pruefe('t7 Kursgröße erscheint in den Kopfzahlen', (await doz.page.locator('[data-dz-zahlen]').textContent()).includes('von 99 im Kurs'));
  await bereich(doz, 'einstellungen');
  const feld = (n) => doz.page.locator(`[data-dz-ab="${n}"]`);
  const [f2, f3] = [await feld('V02').inputValue(), await feld('V03').inputValue()];
  const plus = (d, n) => new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);
  await doz.page.locator('[data-dz-mitziehen]').check();
  await feld('V02').fill(plus(f2, 7));
  await doz.page.locator('.app-meldung', { hasText: 'mitgezogen' }).waitFor();
  pruefe('t7 Verschieben zieht die folgenden Termine mit', await feld('V03').inputValue() === plus(f3, 7), `${f3} -> ${await feld('V03').inputValue()}`);
  await feld('V02').fill(f2);
  await doz.page.waitForFunction((d) => document.querySelector('[data-dz-ab="V03"]').value === d, f3);
  pruefe('t7 zurück auf das alte Datum holt auch die folgenden zurück', await feld('V02').inputValue() === f2);
  const [download] = await Promise.all([doz.page.waitForEvent('download'), doz.page.locator('[data-dz-csv]').click()]);
  const csv = fs.readFileSync(await download.path(), 'utf8');
  pruefe('t7 CSV mit Namen', csv.includes('Kennung') && csv.includes(N1) && csv.includes(N2), csv.split('\n')[0]);

  console.log('\nt8 Tablet, Verweise');
  for (const [w, h] of [[1180, 748], [820, 1106]]) {
    await doz.page.setViewportSize({ width: w, height: h });
    for (const name of ['vorbereiten', 'unterricht', 'kurs', 'einstellungen']) {
      await bereich(doz, name);
      await doz.page.evaluate(() => scrollTo(0, 0));
      const m = await doz.page.evaluate((x) => ({
        y: Math.round(document.querySelector(`[data-dz-ansicht="${x}"]`).getBoundingClientRect().top),
        ueber: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }), name);
      pruefe(`t8 ${w}×${h} ${name}: kein seitliches Scrollen${w === 1180 ? ', Inhalt ab y ≤ 150' : ''}`, m.ueber <= 0 && (w !== 1180 || m.y <= 150), JSON.stringify(m));
    }
  }
  pruefe('t8 Eintrag „Dozent“ in der Leiste, hier als aktuelle Seite', await doz.page.locator('[data-app-dozent] a[aria-current="page"]').isVisible());
  pruefe('t8 keine Konsolenfehler', doz.konsole.length === 0, doz.konsole.join(' | '));
  await gehe(doz, 'konto.html');
  await doz.page.waitForFunction(() => { const n = document.querySelector('[data-konto-laedt]'); return n && n.hidden; });
  const verweis = doz.page.locator('[data-konto-dozent] a');
  pruefe('t8 Kontoseite verweist auf die Kursübersicht', await verweis.isVisible() && await verweis.getAttribute('href') === 'dozent.html');
  await api(doz, '/api/kurs/aktuell', 'PUT', { aktuell: vorher.aktuell || null, kursgroesse: vorher.kursgroesse || null });
  await doz.ctx.close();
} catch (e) {
  pruefe('Lauf ohne Ausnahme', false, (e && e.stack || e).toString().split('\n').slice(0, 4).join(' | '));
} finally {
  await browser.close();
}
console.log(`\n${anzahl - fehler} von ${anzahl} Prüfungen bestanden.`);
process.exit(fehler ? 1 : 0);
