/* =============================================================
   pruefe-stand.mjs – Bearbeitungen der Aufgaben speichern und wiederherstellen
   Aufruf:  node skripte/pruefe-stand.mjs [http://localhost:4340] [--nur code,klausur,luecken,zeilen,ablauf,schalter,fehler,tipp,quiz,knobel,konto]
   Voraussetzung: Emulator mit API (wie bei pruefe-zusammenspiel.mjs). Chromium, 1440×900.
   Je Aufgabenart: bearbeiten, neu laden, Stand ist wieder da; Zurücksetzen, neu laden, Vorlage ist da;
   unpassende Stände werden verworfen; „gelöst“ bleibt vom Zurücksetzen unberührt.
   Angemeldet: ein neuer Browser-Kontext (anderes Gerät) mit derselben Testidentität bekommt den Stand aus dem Konto.
   Schlüssel: docs/app/ARCHITEKTUR.md, Abschnitt 4.4a.
   ============================================================= */
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const BASIS = (args.find((a) => /^https?:\/\//.test(a)) || 'http://localhost:4340').replace(/\/+$/, '');
const NUR = (() => { const i = args.indexOf('--nur'), n = i >= 0 ? args[i + 1] : process.env.STAND_NUR; return n ? n.split(',') : null; })();   /* STAND_NUR: wie --nur, für den Aufruf über pruefe-alles.mjs */
const LAUF = Date.now().toString(36);
const NUTZER = 'st-' + LAUF;
const LABOR = BASIS + (process.env.STAND_LABOR || '/lektionen/v01-labor.html');   /* STAND_LABOR: eine Probe-Seite statt des echten Labors */
const LERN = BASIS + '/lektionen/v01-ablauf-und-erste-programme.html';

const ok = [], fehler = [];
function pruefe(bedingung, text, info) {
  const z = text + (info !== undefined && info !== '' ? ' – ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '');
  (bedingung ? ok : fehler).push(z);
  console.log((bedingung ? '  ok      ' : '  FEHLER  ') + z);
  return !!bedingung;
}
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
async function bis(fn, ms = 15000, schritt = 150) {
  const ende = Date.now() + ms;
  for (;;) {
    let r; try { r = await fn(); } catch { r = false; }
    if (r) return r;
    if (Date.now() > ende) return false;
    await warte(schritt);
  }
}

let browser;
async function kontext(name) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE', serviceWorkers: 'block' });
  /* Abschnitte nicht nebenbei automatisch abhaken (kurs.js, Lesezeit): Prüfungen zählen den Stand selbst */
  await ctx.addInitScript(() => { window.KURS_LESEZEIT = 1e9; });
  const k = { name, ctx, probleme: [] };
  const beobachte = (page) => {
    page.on('pageerror', (e) => k.probleme.push('Skriptfehler: ' + String(e.message || e).slice(0, 160)));
    page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) k.probleme.push('Konsole: ' + m.text().slice(0, 160)); });
  };
  ctx.on('page', beobachte);
  k.page = await ctx.newPage();
  return k;
}
function sauber(k, wo) {
  const p = k.probleme.splice(0);
  pruefe(p.length === 0, `${k.name}: keine Konsolenfehler (${wo})`, p.slice(0, 3).join(' | '));
}

/* ── Zugriff auf den Speicher der Seite ── */
const pf = (s) => 'inf-mb/v01/' + s;
const lies = (p, s) => p.evaluate((x) => window.KursSpeicher.sofort.lesen(x), pf(s));
const setze = (p, s, w) => p.evaluate(([x, v]) => window.KursSpeicher.sofort.schreiben(x, v), [pf(s), w]);
const schluessel = (p, vorsilbe) => p.evaluate(async (x) => (await window.KursSpeicher.liste(x)).map((e) => e.pfad.replace('inf-mb/v01/', '')), pf(vorsilbe));
/* wartet (entprellt: ca. 600 ms), bis der Eintrag da ist und die Bedingung erfüllt */
const warteStand = (p, s, fn = () => true, ms = 6000) => bis(async () => { const v = await lies(p, s); return v !== undefined && fn(v) ? v : false; }, ms, 100);
const warteWeg = (p, s, ms = 4000) => bis(async () => (await lies(p, s)) === undefined, ms, 100);

async function laborOeffnen(p, station, aufgabe) {
  await p.goto(LABOR + '#' + station);
  await p.reload();                                   /* Hash allein lädt die Seite nicht neu */
  await p.waitForSelector(`.a-task[data-id="${aufgabe}"], .k-mirror`, { timeout: 30000, state: 'attached' });
  await p.locator(`#${station}`).waitFor({ state: 'visible', timeout: 15000 });
}
const editorText = (p, aufgabe) => p.evaluate((id) => window.KursEditor.getValue(document.querySelector(`.a-task[data-id="${id}"] textarea`)), aufgabe);
async function anhaengen(p, aufgabe, text) {
  const e = p.locator(`.a-task[data-id="${aufgabe}"] .cm-content`).first();
  await e.waitFor({ timeout: 30000 });
  await e.click();
  await p.keyboard.press('Control+End');
  await p.keyboard.insertText(text);
}

/* „Zeilen ordnen“ und „Fehlersuche“ kommen im Labor von Termin 01 nicht vor. Die Laufzeit kennt beide weiter (Fehlersuche steht in
   Termin 04, gespeicherte Stände von Zeilen ordnen liegen in Konten), darum hängt die Prüfung hier eigene Probestationen in die Seite. */
const PROBE_ZEILEN = '<section id="a-zeilen"><div class="a-task" data-a="parsons" data-id="w-parsons"><script type="application/json">' + JSON.stringify({
  solution: ['minuten = float(input("Minuten: "))', 'stunden = minuten / 60', 'print("Stunden:", stunden)'],
  distractors: ['stunden = minuten * 60', 'print("Stunden:", minuten)'], alts: [], ok: 'Genau die drei Symbole des Plans.'
}) + '</script></div></section>';
const PROBE_FEHLER = '<section id="a-fehler"><div class="k-mirror k-karte"><ol class="k-codelines" aria-label="Programm, Zeilen anklickbar">' +
  ['preis = 24', 'personen = 3', 'anteil = preis * personen', 'print("Jeder zahlt:", Anteil)'].map((z, i) => `<li><button type="button" class="k-line"${i > 1 ? ` data-bug="z${i + 1}"` : ''}>${z}</button></li>`).join('') +
  '</ol><div class="k-mirror__task"><button type="button" class="k-btn" data-mirror-check>Prüfen</button><p class="k-verdict" role="status" hidden></p><div data-mirror-after hidden><p>Aufgelöst.</p></div></div></div></section>';
const probeAn = (p) => p.route('**/lektionen/v01-labor.html*', async (route) => {
  const r = await route.fetch();
  const text = await r.text();
  await route.fulfill({ response: r, body: text.replace(/(<body\b[^>]*>)/, '$1' + PROBE_ZEILEN + PROBE_FEHLER) });
});
const probeAus = (p) => p.unroute('**/lektionen/v01-labor.html*');

/* ─────────────────────────────────────────────────────────── code */
async function code(k) {
  console.log('\n== Code-Aufgabe (code:<aufgabe>), Eingaben vorab');
  const p = k.page;
  await laborOeffnen(p, 'a-eigene', 'w-eigene');
  const vorlage = await editorText(p, 'w-eigene');
  pruefe((await schluessel(p, 'code:')).length === 0, 'Ohne Änderung entsteht kein Eintrag');
  await anhaengen(p, 'w-eigene', '\n# mein Zusatz 42\n');
  const v = await warteStand(p, 'code:w-eigene', (x) => x.code.includes('mein Zusatz 42'));
  pruefe(!!v && v.v === 1 && v.code.startsWith(vorlage.slice(0, 20)) && v.eingaben === undefined, 'Tippen im Editor speichert code:w-eigene', v ? Object.keys(v) : '');
  await p.reload();
  await p.locator('.a-task[data-id="w-eigene"] .cm-content').waitFor({ timeout: 30000 });
  pruefe((await editorText(p, 'w-eigene')).includes('mein Zusatz 42'), 'Nach dem Neuladen steht der Code wieder im Editor');
  pruefe(await p.locator('.a-task[data-id="w-eigene"] .cm-content').innerText().then((t) => t.includes('mein Zusatz 42')), 'Der Editor zeigt den wiederhergestellten Code an');
  /* Zurücksetzen löscht den Stand, „gelöst“ bleibt */
  await p.evaluate(() => window.KursAufgaben.store.setSolved('V01', 'w-eigene'));
  await p.locator('.a-task[data-id="w-eigene"] button', { hasText: 'Zurücksetzen' }).click();
  pruefe(await warteWeg(p, 'code:w-eigene'), 'Zurücksetzen löscht den gespeicherten Stand');
  await warte(900);
  pruefe((await lies(p, 'code:w-eigene')) === undefined, 'Der gelöschte Stand wird nicht nachträglich neu geschrieben');
  pruefe(await p.evaluate(() => window.KursAufgaben.store.solved('V01')['w-eigene'] === 1), 'Der Status „gelöst“ bleibt nach dem Zurücksetzen');
  await p.reload();
  await p.locator('.a-task[data-id="w-eigene"] .cm-content').waitFor({ timeout: 30000 });
  pruefe((await editorText(p, 'w-eigene')) === vorlage, 'Nach Zurücksetzen und Neuladen steht die Vorlage da');

  /* Eingaben vorab */
  await laborOeffnen(p, 't-5', 'tr-5');
  const t = p.locator('.a-task[data-id="tr-5"]');
  await t.locator('.k-imodus__btn[data-modus="vorab"]').click();
  await t.locator('textarea.a-inputs').fill('77\n3');
  const v2 = await warteStand(p, 'code:tr-5', (x) => x.eingaben === '77\n3');
  pruefe(!!v2 && typeof v2.code === 'string', 'Modus „vorab“: das Feld „Eingaben“ wird mitgespeichert', v2 ? { eingaben: v2.eingaben } : '');
  await p.reload();
  await p.locator('.a-task[data-id="tr-5"] .cm-content').waitFor({ timeout: 30000 });
  pruefe(await p.locator('.a-task[data-id="tr-5"] textarea.a-inputs').inputValue() === '77\n3', 'Nach dem Neuladen steht das Eingabefeld wieder da');
  await t.locator('button', { hasText: 'Zurücksetzen' }).click();
  pruefe(await warteWeg(p, 'code:tr-5') && await t.locator('textarea.a-inputs').inputValue() === '40\n1.8', 'Zurücksetzen: Stand weg, Eingaben wieder aus der Aufgabe (40, 1.8)');
  await t.locator('.k-imodus__btn[data-modus="terminal"]').click();

  /* Der Dozenten-Übersicht und dem Abgleich fremde Schlüssel bleiben getrennt */
  const alle = await p.evaluate(async () => (await window.KursSpeicher.liste('inf-mb/v01/')).map((e) => e.pfad.replace('inf-mb/v01/', '')));
  pruefe(alle.every((s) => /^(aufg|begonnen|done|gesehen|quiz-[\w-]+|pap:[\w-]+|code:[\w-]+|luecken:[\w-]+|zeilen:[\w-]+|ablauf:[\w-]+|fehler:[\w-]+|tipp:[\w-]+|frage:[\w.-]+)$/.test(s)), 'Alle Schlüssel dieser Lektion folgen dem dokumentierten Muster', alle.join(' '));
  sauber(k, 'Code');
}

/* ─────────────────────────────────────────────────────────── knobel */
/* Knobelaufgaben (freiwillig): Bearbeitung und Status werden gespeichert wie bei jeder Aufgabe, ändern aber keinen Stand
   des Termins (Fortschritt, begonnen, Zähler). Ohne Knobelaufgaben im Labor von Termin 01 nichts zu prüfen. */
async function knobel(k) {
  const p = k.page;
  await p.goto(LABOR);
  await p.waitForSelector('.l-task', { state: 'attached', timeout: 30000 });
  const kn = await p.evaluate(() => [...document.querySelectorAll('.l-task[data-knobel]')].map((s) => ({ station: s.id, aufgabe: s.querySelector('[data-a][data-id]').getAttribute('data-id'), art: s.querySelector('[data-a][data-id]').getAttribute('data-a') })));
  if (!kn.length) { console.log('\n== Knobelaufgaben: im Labor von Termin 01 gibt es noch keine (nichts zu prüfen)'); return; }
  console.log('\n== Knobelaufgaben (' + kn.map((x) => x.aufgabe).join(', ') + '): speichern wie andere Aufgaben, zählen nirgends');
  const stand = () => p.evaluate(() => window.KursApp.fortschritt.lektion('V01').then((x) => JSON.stringify(x)));
  const zaehler = () => p.evaluate(() => [(document.querySelector('[data-lab-count]') || {}).textContent, (document.querySelector('.a-progress__text') || {}).textContent]);
  const vorher = await stand(), zVorher = await zaehler();
  const ersteCode = kn.find((x) => x.art === 'code' || x.art === 'run' || x.art === 'klausur');
  if (ersteCode) {
    await laborOeffnen(p, ersteCode.station, ersteCode.aufgabe);
    await anhaengen(p, ersteCode.aufgabe, '\n# mein Knobel-Zusatz 7\n');
    const v = await warteStand(p, 'code:' + ersteCode.aufgabe, (x) => x.code.includes('mein Knobel-Zusatz 7'));
    pruefe(!!v, 'Tippen speichert code:' + ersteCode.aufgabe + ' wie bei anderen Aufgaben');
    await p.reload();
    await p.locator('.a-task[data-id="' + ersteCode.aufgabe + '"] .cm-content').waitFor({ timeout: 30000 });
    pruefe((await editorText(p, ersteCode.aufgabe)).includes('mein Knobel-Zusatz 7'), 'Nach dem Neuladen steht der Code der Knobelaufgabe wieder im Editor');
  }
  const k0 = kn[0];
  pruefe(await bis(async () => (await lies(p, 'begonnen')) && (await lies(p, 'begonnen'))[k0.aufgabe] === 1, 4000, 100) || !ersteCode, 'Beginn der Knobelaufgabe steht in begonnen');
  await p.evaluate((i) => window.KursAufgaben.store.setSolved('V01', i), k0.aufgabe);
  await p.goto(LABOR + '#' + k0.station);
  await p.reload();
  await p.waitForSelector('.lab__item', { state: 'attached', timeout: 30000 });
  const status = await p.locator('.lab__item[href="#' + k0.station + '"]').getAttribute('data-status');
  pruefe(status === 'done', 'Die Liste zeigt die gelöste Knobelaufgabe als gelöst', status);
  pruefe((await lies(p, 'aufg'))[k0.aufgabe] === 1, 'aufg enthält die Knobel-Kennung (kein neues Speicherformat)');
  pruefe(JSON.stringify(await zaehler()) === JSON.stringify(zVorher), 'Zähler im Labor („x/y“, „x von y gelöst“) unverändert', JSON.stringify([zVorher, await zaehler()]));
  pruefe(await stand() === vorher, 'Fortschritt des Termins (KursApp.fortschritt) unverändert durch gelöste und begonnene Knobelaufgabe');
  const alle = await schluessel(p, 'code:');
  pruefe(alle.every((x) => /^code:[\w-]+$/.test(x)), 'Schlüssel folgen dem dokumentierten Muster', alle.join(' '));
  sauber(k, 'Knobelaufgaben');
}

/* ─────────────────────────────────────────────────────────── klausur */
async function klausur(k) {
  console.log('\n== Klausuraufgabe: Code, Abgabe, Selbstbewertung');
  const p = k.page;
  await laborOeffnen(p, 't-4', 'tr-4');
  const t = p.locator('.a-task[data-id="tr-4"]');
  await anhaengen(p, 'tr-4', 'stunden = float(input())\nlohn = float(input())\nverdienst = stunden * lohn\nprint(verdienst)\n');
  const v = await warteStand(p, 'code:tr-4', (x) => x.code.includes('verdienst'));
  pruefe(!!v && !v.ab, 'Klausur: Code gespeichert, noch nicht abgegeben', v ? { ab: v.ab } : '');
  await t.locator('button', { hasText: 'Abgeben und prüfen' }).click();
  await t.locator('.a-scheme__item input').first().waitFor({ timeout: 120000 });
  const boxen = t.locator('.a-scheme__item input');
  const n = await boxen.count();
  await boxen.first().check();
  const v2 = await warteStand(p, 'code:tr-4', (x) => x.ab === 1 && Array.isArray(x.haken) && x.haken.length === n && x.haken[0] === 1);
  pruefe(!!v2, 'Abgabe und Haken der Selbstbewertung werden gespeichert (ohne Zeit)', v2 ? { ab: v2.ab, haken: v2.haken, felder: Object.keys(v2) } : '');
  pruefe(!!v2 && !('zeit' in v2) && !('t' in v2), 'Die Zeit steht nicht im Eintrag');
  await p.reload();
  await t.locator('.a-scheme__item input').first().waitFor({ timeout: 30000 });
  const zustand = await t.evaluate((a) => ({
    abgegeben: a.classList.contains('is-submitted'),
    gesperrt: a.querySelector('textarea').readOnly,
    haken: [...a.querySelectorAll('.a-scheme__item input')].map((c) => (c.checked ? 1 : 0)),
    verbessern: [...a.querySelectorAll('button')].some((b) => /Verbessern/.test(b.textContent) && !b.hidden),
    neu: [...a.querySelectorAll('button')].some((b) => /Neu schreiben/.test(b.textContent) && !b.hidden),
    text: a.querySelector('.a-scheme__score').textContent
  }));
  pruefe(zustand.abgegeben && zustand.gesperrt && zustand.verbessern && zustand.neu, 'Nach dem Neuladen: abgegeben, Code gesperrt, „Verbessern“ und „Neu schreiben“ da', zustand);
  pruefe(zustand.haken[0] === 1 && zustand.haken.slice(1).every((h) => h === 0) && /Du gibst dir \d+ von \d+ Punkten/.test(zustand.text), 'Haken und Punktestand sind wieder da', zustand.haken.join(','));
  pruefe(/verdienst/.test(await editorText(p, 'tr-4')), 'Der abgegebene Code ist wieder da');
  await t.locator('button', { hasText: 'Neu schreiben' }).click();
  pruefe(await warteWeg(p, 'code:tr-4'), 'Neu schreiben löscht den Stand');
  await p.reload();
  await p.locator('.a-task[data-id="tr-4"] .cm-content').waitFor({ timeout: 30000 });
  pruefe((await editorText(p, 'tr-4')) === '' && !(await t.evaluate((a) => a.classList.contains('is-submitted'))), 'Nach Neuladen: leer und nicht abgegeben');
  sauber(k, 'Klausur');
}

/* ─────────────────────────────────────────────────────────── luecken */
async function luecken(k) {
  console.log('\n== Lückentext (luecken:<aufgabe>)');
  const p = k.page;
  await laborOeffnen(p, 'a-luecken', 'w-luecken');
  const felder = p.locator('.a-task[data-id="w-luecken"] .a-gap__in');
  const n = await felder.count();
  pruefe(n === 5, 'Lückentext hat fünf Lücken', n);
  await felder.nth(0).fill('float');
  await felder.nth(2).fill('/');
  const v = await warteStand(p, 'luecken:w-luecken', (x) => x.w && x.w[0] === 'float' && x.w[2] === '/');
  pruefe(!!v && v.w.length === 5 && v.w[1] === '' && typeof v.f === 'string', 'Ausgefüllte Lücken gespeichert, leere bleiben leer', v ? v.w : '');
  await p.reload();
  await p.locator('.a-task[data-id="w-luecken"] .a-gap__in').nth(4).waitFor({ timeout: 30000 });
  const werte = await p.locator('.a-task[data-id="w-luecken"] .a-gap__in').evaluateAll((l) => l.map((i) => i.value));
  pruefe(werte.join('|') === 'float||/||', 'Nach dem Neuladen stehen die Lücken wieder da', werte);

  /* Vorlage geändert: anderer Fingerabdruck oder andere Zahl der Lücken → verwerfen */
  await setze(p, 'luecken:w-luecken', { v: 1, f: 'alt', w: ['a', 'b', 'c', 'd', 'e'] });
  await p.reload();
  await p.locator('.a-task[data-id="w-luecken"] .a-gap__in').nth(4).waitFor({ timeout: 30000 });
  pruefe((await p.locator('.a-task[data-id="w-luecken"] .a-gap__in').evaluateAll((l) => l.map((i) => i.value).join(''))) === '', 'Stand einer anderen Vorlage (anderer Fingerabdruck) wird verworfen');
  await setze(p, 'luecken:w-luecken', { v: 1, f: v.f, w: ['a', 'b', 'c'] });
  await p.reload();
  await p.locator('.a-task[data-id="w-luecken"] .a-gap__in').nth(4).waitFor({ timeout: 30000 });
  pruefe((await p.locator('.a-task[data-id="w-luecken"] .a-gap__in').evaluateAll((l) => l.map((i) => i.value).join(''))) === '', 'Stand mit falscher Zahl von Lücken wird verworfen');
  await setze(p, 'luecken:w-luecken', { v: 1, f: v.f, w: ['float', 'input', '/', '+', 'print'] });
  await p.reload();
  await p.locator('.a-task[data-id="w-luecken"] .a-gap__in').nth(4).waitFor({ timeout: 30000 });
  await p.locator('.a-task[data-id="w-luecken"] button', { hasText: 'Zurücksetzen' }).click();
  pruefe(await warteWeg(p, 'luecken:w-luecken') && (await p.locator('.a-task[data-id="w-luecken"] .a-gap__in').evaluateAll((l) => l.map((i) => i.value).join(''))) === '', 'Zurücksetzen leert die Lücken und löscht den Stand');
  await p.reload();
  await p.locator('.a-task[data-id="w-luecken"] .a-gap__in').nth(4).waitFor({ timeout: 30000 });
  pruefe((await p.locator('.a-task[data-id="w-luecken"] .a-gap__in').evaluateAll((l) => l.map((i) => i.value).join(''))) === '', 'Nach Neuladen sind die Lücken leer');
  sauber(k, 'Lücken');
}

/* ─────────────────────────────────────────────────────────── zeilen */
const zeilenZustand = (p) => p.evaluate(() => {
  const b = document.querySelector('.a-task[data-id="w-parsons"]');
  return {
    ans: [...b.querySelectorAll('.a-p-ans .a-p-item')].map((li) => li.getAttribute('aria-label')),
    pool: [...b.querySelectorAll('.a-p-pool .a-p-item')].map((li) => li.getAttribute('aria-label'))
  };
});
async function zeilen(k) {
  console.log('\n== Zeilen ordnen (zeilen:<aufgabe>)');
  const p = k.page;
  await probeAn(p);
  await laborOeffnen(p, 'a-zeilen', 'w-parsons');
  const b = p.locator('.a-task[data-id="w-parsons"]');
  await b.locator('.a-p-pool .a-p-item').nth(1).click();
  await b.locator('.a-p-pool .a-p-item').nth(0).click();
  await b.locator('.a-p-ans .a-p-item').nth(1).locator('.a-p-tool[aria-label="Weiter einrücken"]').dispatchEvent('click');
  const vorher = await zeilenZustand(p);
  const v = await warteStand(p, 'zeilen:w-parsons', (x) => x.a && x.a.length === 2 && x.a[1][1] === 1);
  pruefe(!!v && vorher.ans.length === 2 && /Einrückung 1/.test(vorher.ans[1]), 'Gelegte Zeilen, Reihenfolge und Einrückung gespeichert', v ? { p: v.p.length, a: v.a } : '');
  let gleich = true;
  for (let i = 0; i < 3; i++) {
    await p.reload();
    await b.locator('.a-p-item').first().waitFor({ timeout: 30000 });
    const nachher = await zeilenZustand(p);
    if (JSON.stringify(nachher) !== JSON.stringify(vorher)) gleich = false;
  }
  pruefe(gleich, 'Nach dreimal Neuladen: gleiche Zeilen im Programm, gleiche Einrückung, Vorrat nicht neu gemischt');

  /* Vorlage geändert: unbekannte Zeile, doppelte Zeile, falsche Zahl */
  for (const [name, w] of [
    ['falscher Fingerabdruck', { v: 1, f: 'alt', p: v.p, a: v.a }],
    ['unbekannte Zeile', { v: 1, f: v.f, p: v.p, a: [['z99', 0], ...v.a.slice(1)] }],
    ['doppelte Zeile', { v: 1, f: v.f, p: v.p, a: [v.a[0], v.a[0]] }],
    ['fehlende Zeilen', { v: 1, f: v.f, p: [], a: v.a }]
  ]) {
    await setze(p, 'zeilen:w-parsons', w);
    await p.reload();
    await b.locator('.a-p-item').first().waitFor({ timeout: 30000 });
    const z = await zeilenZustand(p);
    pruefe(z.ans.length === 0 && z.pool.length === 5, `Unpassender Stand (${name}) wird verworfen: Programm leer, Vorrat voll`, z.ans.length + '/' + z.pool.length);
  }
  await setze(p, 'zeilen:w-parsons', { v: 1, f: v.f, p: v.p, a: v.a });
  await p.reload();
  await b.locator('.a-p-item').first().waitFor({ timeout: 30000 });
  await b.locator('button', { hasText: 'Neu mischen' }).click();
  pruefe(await warteWeg(p, 'zeilen:w-parsons') && (await zeilenZustand(p)).ans.length === 0, '„Neu mischen“ löscht den Stand und leert das Programm');
  await p.reload();
  await b.locator('.a-p-item').first().waitFor({ timeout: 30000 });
  pruefe((await zeilenZustand(p)).ans.length === 0, 'Nach Neuladen ist das Programm leer');
  await probeAus(p);
  sauber(k, 'Zeilen ordnen');
}

/* ─────────────────────────────────────────────────────────── ablauf */
const ablaufConfig = (p, id) => p.evaluate((i) => JSON.parse(document.querySelector(`.a-task[data-id="${i}"] script[type="application/json"]`).textContent), id);
/* Ein Feld der Tabelle: Schritt (ab 0) und Größe, '#out' ist die Ausgabe */
const ablaufFeld = (t, i, v) => t.locator(`input[data-schritt="${i}"][data-var="${v}"]`);
const ablaufPruefen = (t) => t.locator('button', { hasText: /^Prüfen$/ }).click();
async function ablaufSchritt(p, id, s, i) {
  const t = p.locator(`.a-task[data-id="${id}"]`);
  for (const [v, w] of Object.entries(s.set || {})) await ablaufFeld(t, i, v).fill(w);
  if (s.out !== undefined) await ablaufFeld(t, i, '#out').fill(s.out);
}
const felderZahl = (cfg, bis = cfg.steps.length) => cfg.steps.slice(0, bis).reduce((n, s) => n + Object.keys(s.set || {}).length + (s.out !== undefined ? 1 : 0), 0);
/* Rückmeldung und Knöpfe stehen im Fuß der Aufgabe (.a-task ist selbst die Karte) */
const ablaufKarte = (p, id) => p.locator(`.a-task[data-id="${id}"]`);
const ablaufZustand = (p, id) => p.evaluate((i) => {
  const t = document.querySelector(`.a-task[data-id="${i}"]`);
  const f = [...t.querySelectorAll('.a-trace__in')];
  return {
    felder: f.length,
    richtig: f.filter((x) => x.classList.contains('is-good')).length,
    aufgedeckt: f.filter((x) => x.classList.contains('is-revealed')).length,
    offen: f.filter((x) => !x.readOnly && x.value).map((x) => x.value),
    meldung: t.querySelector('.a-trace__msg').textContent
  };
}, id);
async function ablauf(k) {
  console.log('\n== Ablauf verfolgen (ablauf:<aufgabe>)');
  const p = k.page;
  await laborOeffnen(p, 'a-ablauf', 'w-trace');
  const cfg = await ablaufConfig(p, 'w-trace');
  const t = ablaufKarte(p, 'w-trace');
  const neuLaden = async () => { await p.reload(); await t.locator('.a-trace__in').first().waitFor({ timeout: 30000 }); };
  const alle = felderZahl(cfg), letzter = cfg.steps.length - 1;
  pruefe(cfg.steps.length >= 4 && await t.locator('.a-trace__in').count() === alle && await t.locator('.a-trace__in[readonly], .a-trace__in[disabled]').count() === 0, 'Mindestens vier Schritte, alle Felder sind sofort offen', alle);

  const marke = () => t.locator('.a-trace__in').evaluateAll((l) => l.map((f, i) => (f.classList.contains('is-weiter') ? i : -1)).filter((i) => i >= 0).join());
  pruefe(await marke() === '0', '„Weiter hier“ steht vor dem ersten Eintrag am ersten Feld');

  /* Freie Reihenfolge: zuerst der letzte Schritt, dann der erste; ein Eintrag bleibt ungeprüft */
  await ablaufSchritt(p, 'w-trace', cfg.steps[letzter], letzter);
  await ablaufPruefen(t);
  await ablaufSchritt(p, 'w-trace', cfg.steps[0], 0);
  await ablaufPruefen(t);
  const richtig = felderZahl({ steps: [cfg.steps[0], cfg.steps[letzter]] });
  let z = await ablaufZustand(p, 'w-trace');
  pruefe(z.richtig === richtig && new RegExp(`^${richtig} von ${alle} richtig\\.`).test(z.meldung), 'Freie Reihenfolge: letzter und erster Schritt zuerst gelöst', z);
  pruefe(await marke() === String(Object.keys(cfg.steps[0].set || {}).length + (cfg.steps[0].out !== undefined ? 1 : 0)), '„Weiter hier“ wandert zum ersten offenen Feld in Lesereihenfolge', await marke());
  const iOffen = cfg.steps.findIndex((s, i) => i > 0 && i < letzter && Object.keys(s.set || {}).length), vOffen = Object.keys(cfg.steps[iOffen].set)[0];
  await ablaufFeld(t, iOffen, vOffen).fill('angefangen');
  const kOffen = iOffen + '/' + vOffen;
  const v = await warteStand(p, 'ablauf:w-trace', (x) => x.v === 2 && x.g.length === richtig && x.w[kOffen] === 'angefangen');
  pruefe(!!v && v.z.length === 0, 'Richtige Felder und der angefangene Eintrag sind gespeichert', v ? { g: v.g, w: v.w } : '');
  await neuLaden();
  z = await ablaufZustand(p, 'w-trace');
  pruefe(z.richtig === richtig && z.offen.join() === 'angefangen', 'Nach dem Neuladen: richtige Felder und der angefangene Eintrag stehen wieder da', z);
  pruefe(await p.evaluate(() => !document.activeElement || !document.activeElement.classList.contains('a-trace__in')), 'Das Wiederherstellen nimmt dem Rest der Seite nicht den Fokus');

  /* Tipp, nach zwei verschiedenen Fehlversuchen im selben Feld „Lösung“ */
  const hilfe = t.locator('.a-trace__tipp');
  await ablaufPruefen(t);
  pruefe(await hilfe.textContent() === 'Tipp', 'Nach dem ersten Fehlversuch heißt der Knopf „Tipp“');
  await hilfe.click();
  pruefe(/^Tipp: /.test((await ablaufZustand(p, 'w-trace')).meldung), '„Tipp“ zeigt einen Hinweis im Fuß');
  await ablaufPruefen(t);
  pruefe(await hilfe.textContent() === 'Tipp', 'Dieselbe falsche Antwort nochmal zählt nicht als zweiter Versuch');
  await ablaufFeld(t, iOffen, vOffen).fill('xyz');
  /* Gesperrte Lösungen: Der Tipp bleibt erreichbar, auch nach zwei Fehlversuchen */
  await p.evaluate(() => { window.__frei = window.KursLoesung.frei; window.KursLoesung.frei = () => false; });
  await ablaufPruefen(t);
  pruefe(await hilfe.textContent() === 'Tipp', 'Gesperrte Lösungen: Der Knopf bleibt nach zwei Fehlversuchen „Tipp“');
  await hilfe.click();
  z = await ablaufZustand(p, 'w-trace');
  pruefe(/^Tipp: /.test(z.meldung) && z.aufgedeckt === 0, 'Gesperrte Lösungen: „Tipp“ hilft weiter und deckt nichts auf', z.meldung);
  await p.evaluate(() => { window.KursLoesung.frei = window.__frei; });
  await ablaufPruefen(t);
  pruefe(await hilfe.textContent() === 'Lösung', 'Nach zwei Fehlversuchen heißt der Knopf „Lösung“');
  await hilfe.click();
  z = await ablaufZustand(p, 'w-trace');
  pruefe(z.aufgedeckt === 1 && z.meldung.startsWith('Lösung: ' + cfg.steps[iOffen].set[vOffen]), '„Lösung“ füllt nur dieses eine Feld', z);
  for (let i = 0; i <= letzter; i++) {
    const s = cfg.steps[i];
    for (const [name, w] of [...Object.entries(s.set || {}), ...(s.out !== undefined ? [['#out', s.out]] : [])]) {
      const f = ablaufFeld(t, i, name);
      if (await f.getAttribute('readonly') === null) await f.fill(w);
    }
  }
  await ablaufPruefen(t);
  const v2 = await warteStand(p, 'ablauf:w-trace', (x) => x.g.length === alle - 1 && x.z.join() === kOffen);
  pruefe(!!v2 && v2.n === cfg.steps.length && v2.r.join() === String(iOffen), 'Gezeigtes Feld wird gemerkt, dazu die Form für alte Seiten (n, r)', v2 ? { z: v2.z, n: v2.n, r: v2.r } : '');
  await neuLaden();
  z = await ablaufZustand(p, 'w-trace');
  pruefe(z.richtig === alle - 1 && z.aufgedeckt === 1 && z.meldung.startsWith(`Fertig. 1 von ${alle} Feldern hast du dir zeigen lassen.`), 'Nach dem Neuladen: alle Felder, das gezeigte markiert, Meldung „Fertig. 1 von …“', z);
  pruefe(await p.evaluate(() => !window.KursAufgaben.store.solved('V01')['w-trace']) && await t.locator('button', { hasText: /^Prüfen$/ }).isHidden(), 'Mit gezeigter Lösung bleibt die Aufgabe ungelöst (auch nach dem Wiederherstellen)');

  /* Von vorn: Stand weg; dann ohne Hilfe in einem Zug lösen, abgeschickt mit der Eingabetaste */
  await t.locator('button', { hasText: 'Von vorn' }).click();
  pruefe(await warteWeg(p, 'ablauf:w-trace'), '„Von vorn“ löscht den Stand');
  await neuLaden();
  z = await ablaufZustand(p, 'w-trace');
  pruefe(z.richtig === 0 && z.aufgedeckt === 0 && z.offen.length === 0, 'Nach Neuladen beginnt die Aufgabe von vorn', z);
  for (let i = 0; i <= letzter; i++) await ablaufSchritt(p, 'w-trace', cfg.steps[i], i);
  await t.locator('.a-trace__in').last().press('Enter');
  pruefe(await bis(() => p.evaluate(() => window.KursAufgaben.store.solved('V01')['w-trace'] === 1), 5000), 'Ohne Hilfe, mit der Eingabetaste geprüft: gelöst');
  await warteStand(p, 'ablauf:w-trace', (x) => x.g.length === alle && x.z.length === 0);
  await neuLaden();
  z = await ablaufZustand(p, 'w-trace');
  pruefe(z.richtig === alle && z.meldung === `Alle ${alle} richtig. Die Übung ist gelöst.`, 'Nach dem Neuladen steht „Alle … richtig“ wieder da', z.meldung.slice(0, 60));
  await t.locator('button', { hasText: 'Von vorn' }).click();
  pruefe(await p.evaluate(() => window.KursAufgaben.store.solved('V01')['w-trace'] === 1), 'Der Status „gelöst“ bleibt nach „Von vorn“');

  /* Alter Stand (v: 1, zeilenweise): drei Schritte fertig, der zweite gezeigt, im vierten ein Eintrag */
  const i3 = Object.keys(cfg.steps[3].set || {})[0];
  await setze(p, 'ablauf:w-trace', { v: 1, f: v.f, n: 3, r: [1], e: i3 ? { [i3]: 'halb' } : {} });
  await neuLaden();
  z = await ablaufZustand(p, 'w-trace');
  const gez = felderZahl({ steps: [cfg.steps[1]] });
  pruefe(z.richtig === felderZahl(cfg, 3) - gez && z.aufgedeckt === gez && (!i3 || z.offen.join() === 'halb'), 'Ein Stand der alten Seite (v: 1) wird übernommen', z);

  /* Vorlage geändert, unmöglicher Stand */
  for (const [w, text] of [[{ v: 2, f: 'alt', n: 0, r: [], w: { '0/x': '1' }, g: ['0/x'], z: [] }, 'Stand einer anderen Vorlage'], [{ v: 1, f: v.f, n: 999, r: [] }, 'Stand mit unmöglichem Schritt'], [{ v: 2, f: v.f, w: 'x', g: 1, z: null }, 'Beschädigter Stand']]) {
    await setze(p, 'ablauf:w-trace', w);
    await neuLaden();
    z = await ablaufZustand(p, 'w-trace');
    pruefe(z.richtig + z.aufgedeckt + z.offen.length === 0, text + ' wird verworfen');
  }
  /* Als richtig vermerkt, der Eintrag ist es aber nicht: bleibt offen */
  const v0 = Object.keys(cfg.steps[0].set)[0];
  await setze(p, 'ablauf:w-trace', { v: 2, f: v.f, n: 1, r: [], w: { ['0/' + v0]: 'falsch' }, g: ['0/' + v0], z: [] });
  await neuLaden();
  z = await ablaufZustand(p, 'w-trace');
  pruefe(z.richtig === 0 && z.offen.join() === 'falsch', 'Ein falscher Eintrag wird nicht als richtig übernommen', z);
  await setze(p, 'ablauf:w-trace', undefined);
  sauber(k, 'Ablauf verfolgen');
}

/* ─────────────────────────────────────────────────────────── ablauf mit Schaltern */
/* Die Schalter von trace (frage je Schritt, ausgabe: false) sind für Termin 02 und 03 gebaut; solange keine echte Aufgabe sie benutzt,
   wird eine Probeaufgabe mit denselben Daten in die Laborseite eingeschoben, bevor die Skripte laufen. */
const PROBE_LEER = {
  code: ['zahl = 45'],
  vars: ['Binär'],
  ausgabe: false,
  leerzeichen: false,
  steps: [{ line: 1, set: { 'Binär': '0010 1101' }, frage: 'Trag zahl als Binärzahl ein.' }]
};
const PROBE_GROSS = {
  code: ['farbe = 226', 'print(hex(farbe))'],
  vars: ['Hex'],
  ausgabe: false,
  gross: false,
  steps: [{ line: 1, set: { Hex: 'E2' }, frage: 'Trag farbe als Hexzahl ein.' }]
};
const PROBE = {
  code: ['geld = 2.0', 'if geld >= 1.5:', '    print("Cola")'],
  vars: ['geld', 'Bedingung', 'Weg'],
  ausgabe: false,
  steps: [
    { line: 1, set: { geld: '2.0' }, frage: 'Zeile 1 wird ausgeführt. Trag den Wert von geld ein.' },
    { line: 2, set: { Bedingung: 'True' }, frage: 'Zeile 2: Wie lautet die Bedingung? Trag True oder False ein, ohne Anführungszeichen.', hint: 'Ohne Anführungszeichen, und True mit großem T.' },
    { line: 3, set: { Weg: 'ja' }, frage: 'Welchen Weg nimmt der Plan? Trag ja oder nein ein, ohne Anführungszeichen.' }
  ]
};
async function ablaufSchalter(k) {
  console.log('\n== Ablauf verfolgen mit Schaltern (frage, ausgabe: false)');
  const p = k.page;
  const einschub = `<div id="probe-schalter"><div class="a-task" data-a="trace" data-id="probe-schalter"><script type="application/json">${JSON.stringify(PROBE)}</script></div><div class="a-task" data-a="trace" data-id="probe-leer"><script type="application/json">${JSON.stringify(PROBE_LEER)}</script></div><div class="a-task" data-a="trace" data-id="probe-gross"><script type="application/json">${JSON.stringify(PROBE_GROSS)}</script></div></div>`;
  await p.route('**/lektionen/v01-labor.html*', async (route) => {
    const r = await route.fetch();
    const text = await r.text();
    await route.fulfill({ response: r, body: text.replace(/(<body\b[^>]*>)/, '$1' + einschub) });
  });
  const t = p.locator('.a-task[data-id="probe-schalter"]');
  const neuLaden = async () => { await p.reload(); await t.locator('.a-trace__in').first().waitFor({ timeout: 30000 }); };
  await p.goto(LABOR);
  await t.locator('.a-trace__in').first().waitFor({ timeout: 30000 });
  const kopf = await t.locator('thead th').allInnerTexts();
  pruefe(JSON.stringify(kopf) === JSON.stringify(['Schritt', 'Zeile', 'geld', 'Bedingung', 'Weg']), 'ausgabe: false: keine Spalte „Ausgabe“', kopf);
  pruefe(await t.locator('.a-trace__in--out').count() === 0 && await t.locator('tbody tr:first-child td').count() === 4, 'ausgabe: false: kein Ausgabefeld in der Zeile');
  const meldung = () => t.locator('.a-trace__msg').innerText();
  const zeile = (i) => t.locator('tbody tr').nth(i).locator('.a-trace__line').innerText();
  pruefe(await meldung() === 'Fang oben an, Zeile für Zeile.', 'Vor dem ersten Klick steht die Aufforderung', await meldung());
  await ablaufFeld(t, 0, 'geld').focus();
  pruefe(await meldung() === PROBE.steps[0].frage, 'Im Feld steht die eigene frage des Schritts, ohne „Typen beachten“', await meldung());
  /* Welche Zeile nach dem if läuft, ist selbst gefragt und steht erst da, wenn das if gelöst ist */
  pruefe(await zeile(1) === '2' && await zeile(2) === '?', 'Zeilennummer nach dem if ist noch verdeckt', [await zeile(1), await zeile(2)]);
  const name3 = await ablaufFeld(t, 2, 'Weg').getAttribute('aria-label');
  pruefe(name3 === 'Weg in Schritt 3, Zeile noch offen' || name3 === 'Wert von Weg in Schritt 3, Zeile noch offen', 'Auch der Name des Feldes für Vorleseprogramme verrät die Zeile nicht', name3);
  await ablaufFeld(t, 2, 'Weg').focus();
  pruefe(await meldung() === 'Welche Zeile in Schritt 3 läuft, entscheidet Schritt 2.', 'Verdeckter Schritt: Der Fuß sagt, wovon er abhängt', await meldung());
  /* Ohne Eintrag ist „Prüfen“ aria-disabled, antwortet aber trotzdem mit einem Satz (Playwright wartet sonst auf „bedienbar“) */
  await t.locator('button', { hasText: /^Prüfen$/ }).click({ force: true });
  pruefe((await meldung()).startsWith('Noch ist kein Feld ausgefüllt.'), 'Prüfen ohne Eintrag: Hinweis statt Fehler', await meldung());
  await ablaufFeld(t, 0, 'geld').fill('3.0');
  await ablaufPruefen(t);
  pruefe(await meldung() === '0 von 3 richtig. ' + PROBE.steps[0].frage + ' Noch nicht richtig.', 'Fehlversuch: Stand, Frage und „Noch nicht richtig.“', await meldung());
  await t.locator('.a-trace__tipp').click();
  pruefe(await meldung() === 'Tipp: Geh die Zeile nochmal durch.', 'Tipp ohne eigenen Hinweis: neutraler Satz statt Typ-Hinweis', await meldung());
  await ablaufFeld(t, 0, 'geld').fill('2.0');
  await ablaufPruefen(t);
  pruefe(await meldung() === '1 von 3 richtig. Weiter mit dem nächsten Feld.', 'Richtig: Stand und weiter', await meldung());
  /* Anführungszeichen werden nicht entfernt: "True", 'True' und true sind falsch */
  for (const falsch of ['"True"', 'true', "'True'"]) {
    await ablaufFeld(t, 1, 'Bedingung').fill(falsch);
    await ablaufPruefen(t);
    pruefe((await meldung()).startsWith('1 von 3 richtig.') && await ablaufFeld(t, 1, 'Bedingung').getAttribute('aria-invalid') === 'true', `Eintrag ${falsch} ist falsch und markiert`);
  }
  await ablaufFeld(t, 1, 'Bedingung').fill('True');
  /* Stand mit frage und ohne Ausgabe: speichern und wiederherstellen (mitten in der Aufgabe) */
  const v = await warteStand(p, 'ablauf:probe-schalter', (x) => x.g.join() === '0/geld' && x.w['1/Bedingung'] === 'True');
  pruefe(!!v && v.v === 2 && typeof v.f === 'string' && !Object.keys(v.w).some((s) => s.endsWith('#out')), 'Stand ablauf:probe-schalter: richtige Felder und Eintrag, kein Ausgabefeld', v ? { g: v.g, w: v.w } : '');
  await neuLaden();
  let z = await ablaufZustand(p, 'probe-schalter');
  pruefe(z.richtig === 1 && z.offen.join() === 'True', 'Nach dem Neuladen: Feld 1 richtig, der Eintrag in Feld 2 ist wieder da', z);
  await ablaufPruefen(t);
  pruefe(await zeile(2) === '3', 'if gelöst: die nächste Zeilennummer steht da', await zeile(2));
  await ablaufFeld(t, 2, 'Weg').fill('nein');
  await ablaufPruefen(t);
  pruefe((await meldung()).startsWith('2 von 3 richtig.') && (await meldung()).endsWith('Noch nicht richtig.'), 'Falscher Weg „nein“ wird nicht angenommen', await meldung());
  await ablaufFeld(t, 2, 'Weg').fill('ja');
  await ablaufPruefen(t);
  pruefe(await meldung() === 'Alle 3 richtig. Die Übung ist gelöst.' && await p.evaluate(() => window.KursAufgaben.store.solved('V01')['probe-schalter'] === 1), 'Ohne Hilfe: Meldung „Alle 3 richtig“ und gelöst');
  const v2 = await warteStand(p, 'ablauf:probe-schalter', (x) => x.g.length === 3 && x.z.length === 0);
  pruefe(!!v2, 'Fertiger Stand wird gespeichert', v2 ? { g: v2.g } : '');
  await neuLaden();
  z = await ablaufZustand(p, 'probe-schalter');
  pruefe(z.richtig === 3 && /^Alle 3 richtig/.test(z.meldung), 'Nach dem Neuladen: alle drei Felder und die Meldung', z.meldung.slice(0, 40));
  await setze(p, 'ablauf:probe-schalter', { ...v2, f: 'alt' });
  await neuLaden();
  pruefe((await ablaufZustand(p, 'probe-schalter')).richtig === 0, 'Stand mit fremdem Fingerabdruck wird verworfen');
  await setze(p, 'ablauf:probe-schalter', undefined);
  /* leerzeichen: false: Leerraum zählt beim Vergleich nicht */
  const tl = p.locator('.a-task[data-id="probe-leer"]');
  for (const eingabe of ['00101101', '0010  1101', ' 0010 1101 ', '0 0 1 0 1 1 0 1']) {
    await ablaufFeld(tl, 0, 'Binär').fill(eingabe);
    await ablaufPruefen(tl);
    const fertig = /^Alle 1 richtig/.test(await tl.locator('.a-trace__msg').innerText());
    pruefe(fertig, `leerzeichen: false: „${eingabe}“ wird angenommen`);
    if (fertig) await tl.locator('button', { hasText: 'Von vorn' }).click();
  }
  await ablaufFeld(tl, 0, 'Binär').fill('0010 1100');
  await ablaufPruefen(tl);
  pruefe(/Noch nicht richtig/.test(await tl.locator('.a-trace__msg').innerText()), 'leerzeichen: false: andere Ziffern bleiben falsch');
  /* gross: false: Groß- und Kleinschreibung zählt beim Vergleich nicht */
  const tg = p.locator('.a-task[data-id="probe-gross"]');
  for (const eingabe of ['E2', 'e2', ' e2 ']) {
    await ablaufFeld(tg, 0, 'Hex').fill(eingabe);
    await ablaufPruefen(tg);
    const fertig = /^Alle 1 richtig/.test(await tg.locator('.a-trace__msg').innerText());
    pruefe(fertig, `gross: false: „${eingabe}“ wird angenommen`);
    if (fertig) await tg.locator('button', { hasText: 'Von vorn' }).click();
  }
  await ablaufFeld(tg, 0, 'Hex').fill('E3');
  await ablaufPruefen(tg);
  pruefe(/Noch nicht richtig/.test(await tg.locator('.a-trace__msg').innerText()), 'gross: false: anderer Wert bleibt falsch');
  /* bestehende Aufgabe ohne Schalter: unverändert */
  await p.unroute('**/lektionen/v01-labor.html*');
  await laborOeffnen(p, 'a-ablauf', 'w-trace');
  const w = ablaufKarte(p, 'w-trace');
  const kopf2 = await w.locator('thead th').allInnerTexts();
  pruefe(kopf2[kopf2.length - 1] === 'Ausgabe', 'w-trace (ohne Schalter): Spalte „Ausgabe“ ist da', kopf2);
  await w.locator('.a-trace__in').first().focus();
  pruefe(/^Zeile 1 wird ausgeführt\. Was steht danach in \S+\? Typen beachten: Text steht in Anführungszeichen\.$/.test(await w.locator('.a-trace__msg').innerText()), 'w-trace (ohne Schalter): fester Fragetext mit Typhinweis', await w.locator('.a-trace__msg').innerText());
  sauber(k, 'Ablauf mit Schaltern');
}

/* ─────────────────────────────────────────────────────────── fehler */
async function fehlersuche(k) {
  console.log('\n== Fehlersuche (fehler:<Kennung des Inhalts>)');
  const p = k.page;
  await probeAn(p);
  await laborOeffnen(p, 'a-fehler', 'w-parsons');
  const m = p.locator('.k-mirror').first();
  await m.locator('.k-line').nth(2).click();
  await m.locator('.k-line').nth(3).click();
  const schl = await bis(async () => { const l = await schluessel(p, 'fehler:'); return l.length ? l[0] : false; }, 6000, 100);
  const v = schl ? await warteStand(p, schl, (x) => x.s && x.s.length === 2) : null;
  pruefe(!!v && v.s.join() === '2,3' && !v.a, 'Markierte Zeilen gespeichert', v ? v : schl);
  await p.reload();
  await m.locator('.k-line').first().waitFor({ timeout: 30000 });
  pruefe(await m.locator('.k-line[aria-pressed="true"]').count() === 2 && await m.locator('.k-line').nth(2).getAttribute('aria-pressed') === 'true', 'Nach dem Neuladen sind die Zeilen wieder markiert');
  await m.locator('[data-mirror-check]').click();
  await warteStand(p, schl, (x) => x.a === 1);
  await p.reload();
  await m.locator('.k-line').first().waitFor({ timeout: 30000 });
  const z = await m.evaluate((e) => ({ verdict: e.querySelector('.k-verdict').textContent, treffer: e.querySelectorAll('.k-line.is-hit').length, gesperrt: e.querySelectorAll('.k-line[data-locked]').length, pruefKnopf: e.querySelector('[data-mirror-check]').hidden }));
  pruefe(/2 von 2 Fehlern gefunden/.test(z.verdict) && z.treffer === 2 && z.gesperrt === 4 && z.pruefKnopf, 'Nach dem Neuladen ist aufgelöst: Urteil, Treffer, gesperrte Zeilen', z);
  await m.locator('button', { hasText: 'Von vorn beginnen' }).click();
  pruefe(await warteWeg(p, schl) && await m.locator('.k-line[aria-pressed="true"]').count() === 0 && await m.locator('[data-mirror-check]').isVisible(), '„Von vorn beginnen“ löscht den Stand und setzt die Aufgabe zurück');
  await p.reload();
  await m.locator('.k-line').first().waitFor({ timeout: 30000 });
  pruefe(await m.locator('.k-line[aria-pressed="true"]').count() === 0 && await m.locator('.k-line.is-hit').count() === 0, 'Nach Neuladen: unberührt');
  await setze(p, schl, { v: 1, s: [0, 99], a: 1 });
  await p.reload();
  await m.locator('.k-line').first().waitFor({ timeout: 30000 });
  pruefe(await m.locator('.k-line[aria-pressed="true"]').count() === 0 && await m.locator('.k-line[data-locked]').count() === 0, 'Stand mit nicht vorhandener Zeile wird verworfen');
  await setze(p, schl, undefined);
  await probeAus(p);
  sauber(k, 'Fehlersuche');
}

/* ─────────────────────────────────────────────────────────── tipp */
async function vorhersage(k) {
  console.log('\n== Vorhersage der Lerneinheit (tipp:<Kennung des Inhalts>)');
  const p = k.page;
  await p.goto(LERN);
  await p.reload();
  const feld = p.locator('.k-try', { has: p.locator('.k-predict') }).first();
  await feld.locator('.k-runner .cm-content').first().waitFor({ timeout: 30000 });
  const lauf = feld.locator('.k-runner__bar button', { hasText: 'Ausführen' });
  pruefe(await lauf.isDisabled(), 'Ohne Tipp ist „Ausführen“ gesperrt');
  const opt = feld.locator('.k-predict__opts button').nth(1);
  const text = (await opt.textContent()).trim();
  await opt.click();
  const schl = await bis(async () => { const l = await schluessel(p, 'tipp:'); return l.length ? l[0] : false; }, 6000, 100);
  const v = schl ? await warteStand(p, schl, (x) => x.t === text) : null;
  pruefe(!!v && v.g === 0, 'Gewählter Tipp gespeichert', v);
  await p.reload();
  const feld2 = p.locator('.k-try', { has: p.locator('.k-predict') }).first();
  await feld2.locator('.k-runner .cm-content').first().waitFor({ timeout: 30000 });
  pruefe(await feld2.locator('.k-predict__opts button[aria-pressed="true"]').textContent().then((t) => t.trim() === text, () => false) && await feld2.locator('.k-runner__bar button', { hasText: 'Ausführen' }).isEnabled(), 'Nach dem Neuladen: Tipp gewählt, „Ausführen“ freigeschaltet');
  await feld2.locator('.k-runner__bar button', { hasText: 'Ausführen' }).click();
  await warteStand(p, schl, (x) => x.g === 1, 120000);
  pruefe(/Dein Tipp/.test(await feld2.locator('.k-predict__result').textContent()), 'Nach dem Ausführen erscheint die Auswertung');
  await p.reload();
  const feld3 = p.locator('.k-try', { has: p.locator('.k-predict') }).first();
  await feld3.locator('.k-runner .cm-content').first().waitFor({ timeout: 30000 });
  pruefe(/Dein Tipp/.test(await feld3.locator('.k-predict__result').textContent()) && await feld3.locator('.k-runner__bar button', { hasText: 'Ausführen' }).isEnabled(), 'Nach dem Neuladen steht die Auswertung wieder da');
  await feld3.locator('.k-runner__bar button', { hasText: 'Zurücksetzen' }).click();
  pruefe(await warteWeg(p, schl) && await feld3.locator('.k-runner__bar button', { hasText: 'Ausführen' }).isDisabled() && await feld3.locator('.k-predict__result:not(.is-vorab)').filter({ hasText: /\S/ }).count() === 0, '„Zurücksetzen“ löscht den Tipp und sperrt „Ausführen“ wieder');
  await p.reload();
  const feld4 = p.locator('.k-try', { has: p.locator('.k-predict') }).first();
  await feld4.locator('.k-runner .cm-content').first().waitFor({ timeout: 30000 });
  pruefe(await feld4.locator('.k-predict__opts button[aria-pressed="true"]').count() === 0 && await feld4.locator('.k-runner__bar button', { hasText: 'Ausführen' }).isDisabled(), 'Nach Neuladen: kein Tipp');
  await setze(p, schl, { v: 1, t: 'Antwort, die es nicht gibt', g: 1 });
  await p.reload();
  const feld5 = p.locator('.k-try', { has: p.locator('.k-predict') }).first();
  await feld5.locator('.k-runner .cm-content').first().waitFor({ timeout: 30000 });
  pruefe(await feld5.locator('.k-predict__opts button[aria-pressed="true"]').count() === 0, 'Tipp, der nicht zu den Antworten passt, wird verworfen');
  await setze(p, schl, undefined);

  /* Programmieren: Hier steht die Vorhersage neben dem Programm. „Zurücksetzen“ darf die Ausgabe nicht vorab zeigen. */
  await p.goto(BASIS + '/lektionen/v11-labor.html#g-zaehlen');
  await p.reload();
  await p.locator('#g-zaehlen .k-kurz > summary').click();
  const karte = p.locator('#g-zaehlen .k-karte--lauf', { has: p.locator('.k-predict') }).first();
  await karte.locator('.cm-content').waitFor({ timeout: 30000 });
  const verdeckt = () => karte.locator('.k-runner__out').evaluate((o) => !o.textContent.trim() && o.getAttribute('data-leer') === 'Ausgabe nach deiner Antwort');
  const hoehe = () => karte.evaluate((e) => Math.round(e.getBoundingClientRect().height));
  const h0 = await hoehe();
  pruefe(await verdeckt(), 'Programmieren: Die Ausgabe ist vor der Antwort verborgen');
  await karte.locator('.cm-content').click();
  await p.keyboard.press('Control+End');
  await p.keyboard.type(' ');
  await karte.locator('.k-runner__bar button', { hasText: 'Zurücksetzen' }).click();
  pruefe(await verdeckt(), '„Zurücksetzen“ vor der Antwort verrät die Ausgabe nicht', await karte.locator('.k-runner__out').textContent());
  pruefe(await p.evaluate(() => document.activeElement !== document.body), 'Nach „Zurücksetzen“ geht der Fokus nicht verloren');
  await karte.locator('.k-predict__opts button').first().click();
  const frei = await bis(() => karte.locator('.k-runner__bar button', { hasText: 'Ausführen' }).isEnabled(), 5000, 50);
  pruefe(frei && await hoehe() === h0, 'Nach der Antwort ist das Programm frei und die Karte gleich hoch', [frei, h0, await hoehe()]);

  /* Theorie: „Schritt für Schritt“ zeigt die Ausgabe und ist deshalb vor der Antwort genauso gesperrt wie „Ausführen“ */
  await p.goto(BASIS + '/lektionen/v02-entscheiden.html');
  const theorie = p.locator('#wahr-falsch .k-karte--lauf', { has: p.locator('.k-predict') }).first();
  await theorie.locator('.cm-content').waitFor({ timeout: 30000 });
  const knopf = (t) => theorie.locator('.k-runner__bar button', { hasText: t });
  const links = (t) => knopf(t).evaluate((e) => Math.round(e.getBoundingClientRect().left));
  pruefe(await knopf('Ausführen').isDisabled() && await knopf('Schritt für Schritt').isDisabled(), 'Theorie: Vor der Antwort sind „Ausführen“ und „Schritt für Schritt“ gesperrt');
  const x0 = [await links('Ausführen'), await links('Schritt für Schritt')];
  const antworten = theorie.locator('.k-predict__opts button');
  const falsch = theorie.locator('.k-predict__opts button:not([data-correct])').first(), richtig = theorie.locator('.k-predict__opts button[data-correct]').first();
  await falsch.click();
  pruefe(await antworten.count() > 1 && await knopf('Zurücksetzen').isVisible() && JSON.stringify([await links('Ausführen'), await links('Schritt für Schritt')]) === JSON.stringify(x0), 'Knöpfe bleiben stehen, wenn „Zurücksetzen“ erscheint', x0);
  await knopf('Ausführen').click();
  await bis(async () => /sieht anders aus/.test(await theorie.locator('.k-predict__result').textContent()) && await knopf('Ausführen').isEnabled(), 60000, 100);
  pruefe(await bis(() => knopf('Ausführen').evaluate((e) => e === document.activeElement), 2000, 50), 'Nach dem Lauf steht der Fokus wieder auf „Ausführen“');
  await p.reload();
  await theorie.locator('.cm-content').waitFor({ timeout: 30000 });
  await richtig.click();
  pruefe(/stimmt/.test(await theorie.locator('.k-predict__result').textContent()), 'Neue Antwort nach dem Neuladen ersetzt die alte Auswertung', await theorie.locator('.k-predict__result').textContent());
  sauber(k, 'Vorhersage');
}

/* ─────────────────────────────────────────────────────────── quiz */
const quizZustand = (p) => p.evaluate(() => {
  const o = {};
  document.querySelectorAll('.k-quiz .k-q').forEach((q) => {
    const fb = q.querySelector('.k-q__fb');
    o[q.getAttribute('data-id')] = {
      kopf: fb && !fb.hidden ? (fb.querySelector('strong') || fb).textContent.replace(/\s*[+]?\d+(\.\d+)?\s*P\..*$|\s*0 von.*$/, '').trim() : '',
      gesperrt: [...q.querySelectorAll('input')].every((i) => i.disabled || i.readOnly),
      gewaehlt: [...q.querySelectorAll('.k-q__opt')].filter((l) => l.querySelector('input').checked).map((l) => l.textContent.trim()).sort().join('|') || (q.querySelector('.k-q__input') ? q.querySelector('.k-q__input').value : '')
    };
  });
  return Object.fromEntries(Object.entries(o).sort((x, y) => (x[0] < y[0] ? -1 : 1)));
});
const punkte = (p) => p.evaluate(() => { const s = document.querySelector('.k-quiz [data-score]'); return s ? s.textContent : ''; });
async function antworte(p, id, richtig) {
  const q = p.locator(`.k-quiz .k-q[data-id="${id}"]`);
  await q.scrollIntoViewIfNeeded();
  const typ = await q.getAttribute('data-type');
  if (typ === 'mc') {
    const wahl = await q.evaluate((e, r) => [...e.querySelectorAll('.k-q__opt')].map((l, i) => ({ i, c: !!l._correct })).filter((x) => (r ? x.c : !x.c)).map((x) => x.i), richtig);
    const mehrere = await q.evaluate((e) => e.querySelector('input').type === 'checkbox');
    for (const i of (richtig || mehrere ? wahl : wahl.slice(0, 1))) await q.locator('.k-q__opt').nth(i).click();
  } else {
    const ans = (await q.getAttribute('data-answer')).split('|')[0];
    await q.locator('.k-q__input').fill(richtig ? ans : '-123');
  }
  await q.locator('button', { hasText: 'Prüfen' }).click();
}
/* Eine noch offene Frage falsch beantworten, messen, den Stand danach wieder entfernen */
async function fokusUndHoehe(p) {
  const q = p.locator('.k-quiz .k-q[data-id="aussagen"]');
  const h = () => q.evaluate((e) => Math.round(e.getBoundingClientRect().height));
  const vorher = await h();
  await antworte(p, 'aussagen', false);
  const gut = await p.evaluate(() => document.activeElement.textContent === 'Nochmal versuchen') && await h() === vorher;
  await warteStand(p, 'frage:v01.aussagen', (x) => x.ok === 0);
  await setze(p, 'frage:v01.aussagen', undefined);
  await p.reload();
  await p.locator('.k-quiz .k-q').first().waitFor({ state: 'attached', timeout: 30000 });
  return gut;
}
async function quiz(k) {
  console.log('\n== Quiz (frage:<quiz>.<frage>, Gesamtergebnis quiz-<id> bleibt)');
  const p = k.page;
  await p.goto(LERN);
  await p.reload();
  await p.locator('.k-quiz .k-q').first().waitFor({ state: 'attached', timeout: 30000 });
  const ids = await p.locator('.k-quiz .k-q').evaluateAll((l) => l.map((q) => q.getAttribute('data-id')));
  pruefe(ids.length === 6, 'Quiz hat sechs Fragen', ids);
  const plan = { symbol: true, ausgabe: false, wert: true };
  for (const [id, r] of Object.entries(plan)) await antworte(p, id, r);
  await warteStand(p, 'frage:v01.wert', (x) => x.p === 3);
  const eintraege = await schluessel(p, 'frage:');
  pruefe(eintraege.length === 3, 'Je beantworteter Frage ein Eintrag', eintraege);
  const sym = await lies(p, 'frage:v01.symbol'), aus = await lies(p, 'frage:v01.ausgabe');
  pruefe(sym.p === 2 && sym.ok === 1 && Array.isArray(sym.a) && aus.p === 0 && aus.ok === 0 && aus.s === 1 && aus.a === '-123', 'Punkte im ersten Versuch, Antwort und „Lösung noch verborgen“ (s) stehen im Eintrag', { sym, aus });
  pruefe((await lies(p, 'quiz-v01')) === undefined, 'Gesamtergebnis quiz-v01 gibt es erst, wenn alle Fragen beantwortet sind');
  const vorher = await quizZustand(p), pVorher = await punkte(p);
  /* Reihenfolge mischt bei jedem Laden: mehrfach laden, Zuordnung nach Kennung bleibt */
  const reihen = new Set();
  let gleich = true;
  for (let i = 0; i < 3; i++) {
    await p.reload();
    await p.locator('.k-quiz .k-q').first().waitFor({ state: 'attached', timeout: 30000 });
    reihen.add((await p.locator('.k-quiz .k-q').evaluateAll((l) => l.map((q) => q.getAttribute('data-id')))).join());
    const nachher = await quizZustand(p);
    if (JSON.stringify(nachher) !== JSON.stringify(vorher) || (await punkte(p)) !== pVorher) { gleich = false; console.log('   vorher ', JSON.stringify(vorher), pVorher, '\n   nachher', JSON.stringify(nachher), await punkte(p)); }
  }
  pruefe(gleich, 'Nach Neuladen (3×): Auswertung, gewählte Antworten, Sperre je Frage und Punkte wie vorher', { richtig: vorher.symbol.kopf, falsch: vorher.ausgabe.kopf, punkte: pVorher.slice(0, 30) });
  pruefe(reihen.size >= 2, 'Die Fragen stehen weiterhin in zufälliger Reihenfolge', reihen.size + ' verschiedene Reihenfolgen');
  pruefe(vorher.symbol.kopf === 'Richtig.' && vorher.ausgabe.kopf === 'Nicht ganz. Versuch es noch einmal.' && vorher.ausgabe.gesperrt, 'Richtig und „Nicht ganz. Versuch es noch einmal.“ sind unterschieden und gesperrt', vorher);

  /* Erster Fehlversuch verrät nichts: keine Erklärung, „Lösung zeigen“ und „Nochmal versuchen“ angeboten */
  const q = p.locator('.k-quiz .k-q[data-id="ausgabe"]');
  const stufe1 = await q.evaluate((e) => ({ erkl: e.querySelectorAll('.k-q__fb div').length, richtig: e.querySelectorAll('.is-right').length, loesung: [...e.querySelectorAll('button')].some((b) => b.textContent === 'Lösung zeigen' && !b.hidden) }));
  pruefe(stufe1.erkl === 0 && stufe1.richtig === 0 && stufe1.loesung, 'Nach dem ersten Fehlversuch weder Erklärung noch Lösung, „Lösung zeigen“ da', stufe1);
  pruefe(await fokusUndHoehe(p), 'Falsche Antwort: Der Fokus steht auf „Nochmal versuchen“, die Karte bleibt gleich hoch');
  /* Nochmal versuchen (offen), dann alle Fragen beantworten */
  await q.locator('button', { hasText: 'Nochmal versuchen' }).click();
  await warteStand(p, 'frage:v01.ausgabe', (x) => x.o === 1);
  await p.reload();
  await p.locator('.k-quiz .k-q').first().waitFor({ state: 'attached', timeout: 30000 });
  const offen = await p.locator('.k-quiz .k-q[data-id="ausgabe"]').evaluate((e) => ({ feld: e.querySelector('.k-q__input').readOnly, pruef: !e.querySelector('button').hidden, fb: e.querySelector('.k-q__fb').hidden }));
  pruefe(!offen.feld && offen.pruef && offen.fb, 'Zum Nochmal-Versuch geöffnete Frage bleibt offen (Punkte aus dem ersten Versuch zählen weiter)', offen);
  await antworte(p, 'ausgabe', true);
  for (const [id, r] of Object.entries({ aussagen: false, plan: true, fehler: true })) await antworte(p, id, r);
  const gesamt = await warteStand(p, 'quiz-v01', (x) => x.total > 0);
  pruefe(!!gesamt && gesamt.got === 2 + 0 + 3 + 0 + 3 + 3 && gesamt.total === 2 + 3 + 3 + 4 + 3 + 3, 'Gesamtergebnis quiz-v01 wie bisher ({got,total}), Nochmal-Versuch bringt keine Punkte', gesamt);
  const z1 = await quizZustand(p), p1 = await punkte(p);
  await p.reload();
  await p.locator('.k-quiz .k-q').first().waitFor({ state: 'attached', timeout: 30000 });
  const z2 = await quizZustand(p), p2 = await punkte(p);
  pruefe(JSON.stringify(z1) === JSON.stringify(z2) && p1 === p2 && /Punkte/.test(p2) && /Bestanden|Noch unter 50/.test(p2), 'Nach Neuladen zeigt die Seite alle Antworten und das Ergebnis wieder', p2);
  pruefe(JSON.stringify(await lies(p, 'quiz-v01')) === JSON.stringify(gesamt), 'quiz-v01 unverändert durch das Wiederherstellen');

  /* geänderte Frage: Fingerabdruck passt nicht */
  const alt = await lies(p, 'frage:v01.wert');
  await setze(p, 'frage:v01.wert', { ...alt, f: 'alt' });
  await p.reload();
  await p.locator('.k-quiz .k-q').first().waitFor({ state: 'attached', timeout: 30000 });
  pruefe((await quizZustand(p)).wert.kopf === '' && (await quizZustand(p)).symbol.kopf === 'Richtig.', 'Stand einer geänderten Frage wird verworfen, die übrigen bleiben');
  sauber(k, 'Quiz');
}

/* ─────────────────────────────────────────────────────────── konto */
/* Der Startdialog („Wie heißt du im Kurs?“) fragt jedes neue Konto und läge hier über der Seite.
   Er hat eigene Prüfungen in pruefe-dozent.mjs (t3); hier lehnt das Testkonto ihn gleich ab. */
async function startdialogAblehnen(page) {
  const r = await page.context().request.get(BASIS + '/.auth/me', { maxRetries: 3 });
  if (!(r.ok() && (await r.json()).clientPrincipal)) throw new Error('Anmeldung fehlgeschlagen');
  await page.waitForFunction(() => window.KursApp && window.KursApp.api, null, { timeout: 15000 });
  await page.evaluate(() => window.KursApp.api('ich/zustimmung', { method: 'PUT', body: { ablehnen: true } }));
  await page.reload();   /* er kann auf dieser Seite schon offen sein; danach fragt der Server nicht mehr */
}
async function anmelden(page, userId) {
  await page.goto(BASIS + '/konto.html');
  await page.click('[data-konto-aktion="anmelden"]');
  await page.waitForURL(/\.auth\/login\/github/, { timeout: 15000 }).catch(() => page.goto(BASIS + '/.auth/login/github'));
  for (const [sel, w] of [['#userId', userId], ['#userDetails', 'Test ' + userId]]) { const f = page.locator(sel); await f.fill(w); await f.dispatchEvent('keyup'); }
  await Promise.all([page.waitForURL((u) => !u.pathname.startsWith('/.auth/'), { timeout: 20000 }), page.locator('#submit').click()]);
  await startdialogAblehnen(page);
  const da = await page.waitForSelector('dialog.ka-dialog[open]', { timeout: 6000 }).then(() => true, () => false);
  if (da) { await page.locator('dialog.ka-dialog[open] button', { hasText: 'Ja, übernehmen' }).click(); await page.waitForSelector('dialog.ka-dialog[open]', { state: 'detached', timeout: 5000 }).catch(() => {}); }
}
const abgleichFertig = (page, ms = 20000) => page.waitForFunction(() => {
  const s = window.KursAbgleich && window.KursAbgleich.status();
  return s && s.aktiv && s.letzter && s.zustand !== 'laeuft' && !s.offen;
}, null, { timeout: ms }).then(() => true, () => false);
async function konto() {
  console.log('\n== Angemeldet: Gerätewechsel (neuer Browser-Kontext, gleiche Testidentität)');
  const A = await kontext('Gerät A');
  const p = A.page;
  await probeAn(p);
  await anmelden(p, NUTZER);
  await abgleichFertig(p);
  await laborOeffnen(p, 'a-eigene', 'w-eigene');
  await anhaengen(p, 'w-eigene', '\n# Stand von Gerät A\n');
  await warteStand(p, 'code:w-eigene', (x) => x.code.includes('Gerät A'));
  await laborOeffnen(p, 'a-luecken', 'w-luecken');
  await p.locator('.a-task[data-id="w-luecken"] .a-gap__in').nth(1).fill('input');
  await warteStand(p, 'luecken:w-luecken');
  await laborOeffnen(p, 'a-zeilen', 'w-parsons');
  await p.locator('.a-task[data-id="w-parsons"] .a-p-pool .a-p-item').nth(0).click();
  await warteStand(p, 'zeilen:w-parsons');
  await p.goto(LERN);
  await p.reload();
  await p.locator('.k-quiz .k-q').first().waitFor({ state: 'attached', timeout: 30000 });
  await antworte(p, 'symbol', true);
  await warteStand(p, 'frage:v01.symbol');
  await p.evaluate(() => window.KursAbgleich.jetzt());
  pruefe(await abgleichFertig(p), 'Gerät A: Abgleich abgeschlossen');
  const server = await (async () => {
    const r = await A.ctx.request.get(BASIS + '/api/eintraege', { maxRetries: 3 });
    const d = r.ok() ? await r.json() : { eintraege: [] };
    const o = {};
    for (const e of d.eintraege || []) if (!e.geloescht) o[e.pfad] = e;
    return o;
  })();
  for (const s of ['code:w-eigene', 'luecken:w-luecken', 'zeilen:w-parsons', 'frage:v01.symbol']) pruefe(!!server[pf(s)], `Im Konto liegt ${s}`);

  const B = await kontext('Gerät B');
  const q = B.page;
  await probeAn(q);
  await anmelden(q, NUTZER);
  await abgleichFertig(q);
  await q.goto(LABOR + '#a-eigene');
  await q.reload();
  await q.locator('.a-task[data-id="w-eigene"] .cm-content').waitFor({ timeout: 30000 });
  pruefe(await bis(async () => (await editorText(q, 'w-eigene')).includes('Stand von Gerät A'), 20000), 'Gerät B: Code aus Gerät A steht im Editor');
  await q.goto(LABOR + '#a-luecken');
  await q.reload();
  await q.locator('.a-task[data-id="w-luecken"] .a-gap__in').nth(4).waitFor({ timeout: 30000 });
  pruefe(await bis(async () => (await q.locator('.a-task[data-id="w-luecken"] .a-gap__in').nth(1).inputValue()) === 'input', 20000), 'Gerät B: Lücke aus Gerät A ist da');
  await q.goto(LABOR + '#a-zeilen');
  await q.reload();
  await q.locator('.a-task[data-id="w-parsons"] .a-p-item').first().waitFor({ timeout: 30000 });
  pruefe(await bis(async () => (await q.locator('.a-task[data-id="w-parsons"] .a-p-ans .a-p-item').count()) === 1, 20000), 'Gerät B: gelegte Zeile aus Gerät A ist da');
  await q.goto(LERN);
  await q.reload();
  await q.locator('.k-quiz .k-q').first().waitFor({ state: 'attached', timeout: 30000 });
  pruefe(await bis(async () => (await quizZustand(q)).symbol.kopf === 'Richtig.', 20000), 'Gerät B: beantwortete Quizfrage aus Gerät A ist da');

  /* Zurücksetzen auf B erreicht A */
  await q.goto(LABOR + '#a-eigene');
  await q.reload();
  await q.locator('.a-task[data-id="w-eigene"] .cm-content').waitFor({ timeout: 30000 });
  await bis(async () => (await editorText(q, 'w-eigene')).includes('Gerät A'), 20000);
  await q.locator('.a-task[data-id="w-eigene"] button', { hasText: 'Zurücksetzen' }).click();
  await warteWeg(q, 'code:w-eigene');
  await q.evaluate(() => window.KursAbgleich.jetzt());
  await abgleichFertig(q);
  const r = await B.ctx.request.get(BASIS + '/api/eintraege', { maxRetries: 3 });
  const d = r.ok() ? await r.json() : { eintraege: [] };
  const e = (d.eintraege || []).find((x) => x.pfad === pf('code:w-eigene'));
  pruefe(!e || e.geloescht, 'Zurücksetzen auf Gerät B löscht den Stand auch im Konto', e ? { geloescht: e.geloescht } : 'weg');
  sauber(A, 'Gerät A'); sauber(B, 'Gerät B');
  await A.ctx.close(); await B.ctx.close();
}

/* ───────────────────────────────────────────────────────────── */
const PLAN = [['code', code], ['klausur', klausur], ['luecken', luecken], ['zeilen', zeilen], ['ablauf', ablauf], ['schalter', ablaufSchalter], ['fehler', fehlersuche], ['tipp', vorhersage], ['quiz', quiz], ['knobel', knobel]];
async function main() {
  const st = await fetch(BASIS + '/api/status').then((r) => r.json()).catch(() => null);
  if (!st || !st.ok) { console.error('API nicht erreichbar unter ' + BASIS + '/api/status'); process.exit(2); }
  browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
  try {
    const k = await kontext('Gast');
    for (const [id, fn] of PLAN) {
      if (NUR && !NUR.includes(id)) continue;
      try { await fn(id === 'schalter' ? await kontext('Schalter') : k); } catch (e) { pruefe(false, `Abbruch in „${id}“`, String(e && e.message || e).split('\n')[0]); }
    }
    await k.ctx.close();
    if (!NUR || NUR.includes('konto')) { try { await konto(); } catch (e) { pruefe(false, 'Abbruch in „konto“', String(e && e.message || e).split('\n')[0]); } }
  } finally { await browser.close(); }
  console.log(fehler.length ? `\n${fehler.length} von ${ok.length + fehler.length} Prüfungen fehlgeschlagen.` : `\n${ok.length} von ${ok.length} Prüfungen bestanden.`);
  process.exit(fehler.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
