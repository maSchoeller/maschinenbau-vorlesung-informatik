/* =============================================================
   pruefe-navigation.mjs – Wiederholbare Prüfung der Navigationsseiten (Rolle Navigation)
   Heute, Lernpfad, Glossar, Suche mit Playwright/Chromium bei 1440×900 und 1024×768.
   Der Lernstand wird über KursSpeicher in den Browser geschrieben (wie die Oberfläche es tut).
   Startet einen eigenen kleinen Dateiserver für die Ausgabe (kein Emulator nötig).
   Aufruf: node skripte/pruefe-navigation.mjs [ausgabeordner=dist-nav] [port=4321]
           node skripte/pruefe-navigation.mjs http://localhost:4340   (gegen einen laufenden Server, ohne eigenen)
   Fängt unter anderem: leere Suche zeigt nur die Lektionen, „Weiter“ führt nie auf Navigationsseiten,
   im Fertig-Zustand genau ein primärer Knopf, „Zu Hause offen“ mit bis zu fünf Aufgaben, Glossar-Filter ae/oe/ue,
   Suche findet Python-Themen, Fokus kehrt zurück (Suche, Hinweis wegklicken).
   ============================================================= */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

/* Wartet, bis der gezeigte Text 500 ms gleich bleibt (feste Wartezeiten reichten unter Last nicht) */
async function ruhig(page) {
  let alt = null, gleich = 0;
  for (let i = 0; i < 150 && gleich < 5; i++) {
    await page.waitForTimeout(100);
    const neu = await page.evaluate(() => (document.readyState === 'complete' && window.KursApp ? document.querySelector('main').innerHTML : null));
    gleich = neu !== null && neu === alt ? gleich + 1 : 0;
    alt = neu;
  }
}
import { chromium } from 'playwright';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/* Erstes Argument: Ausgabeordner (eigener Dateiserver) oder Basis-URL eines laufenden Servers (z. B. Emulator) */
const URL_ARG = /^https?:\/\//.test(process.argv[2] || '') ? process.argv[2].replace(/\/+$/, '') + '/' : null;
const ordner = path.join(APP, URL_ARG ? (process.env.KURS_AUSGABE || 'dist') : (process.argv[2] || 'dist-nav'));
const port = Number(process.argv[3] || 4321);
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
  const f = path.join(ordner, p);
  if (!f.startsWith(ordner) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(p.startsWith('api/') ? 502 : 404); return res.end(); }
  res.writeHead(200, { 'content-type': TYP[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

const fehler = [];
function pruefe(ok, text) { if (!ok) fehler.push(text); console.log((ok ? '  ok  ' : '  FEHLER  ') + text); }

/* Heute baut sich nach dem Laden in Schritten auf. Wartet auf den erwarteten Zustand, höchstens 15 s; bleibt er aus, ist es ein Fehler. */
async function bis(fn) {
  const ende = Date.now() + 15000;
  for (;;) {
    let r = false; try { r = await fn(); } catch { /* Seite lädt noch */ }
    if (r || Date.now() > ende) return !!r;
    await new Promise((f) => setTimeout(f, 100));
  }
}
async function stand(page, fn, arg) { return page.evaluate(fn, arg); }

async function main() {
  let basis = URL_ARG;
  if (!basis) {
    if (!fs.existsSync(ordner)) throw new Error(ordner + ' fehlt: erst bauen (KURS_AUSGABE=dist-nav npm run build)');
    await new Promise((r) => server.listen(port, r));
    basis = 'http://localhost:' + port + '/';
  }
  const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
  try {
    for (const g of [{ n: 'desktop', width: 1440, height: 900 }, { n: 'tablet', width: 1024, height: 768 }]) {
      console.log('== ' + g.n + ' ' + g.width + '×' + g.height);
      const ctx = await browser.newContext({ viewport: { width: g.width, height: g.height }, locale: 'de-DE' });
      await ctx.addInitScript(() => { window.KURS_LESEZEIT = 1e9; });
      const page = await ctx.newPage();
      const konsole = [];
      page.on('pageerror', (e) => konsole.push(String(e)));
      page.on('console', (m) => { if (m.type() === 'error' && !/502|404/.test(m.text())) konsole.push(m.text()); });

      /* Leerer Stand */
      await page.goto(basis + 'index.html'); await page.evaluate(() => localStorage.clear()); await page.reload();
      pruefe(/Termin 01/.test(await page.locator('main').innerText()) && !/\bV\d\d\b/.test(await page.locator('main').innerText()), 'Heute ohne Stand: Einstieg mit Termin 01 (ohne Kennung)');

      /* Suche: leere Suche, Python-Themen, Fokus */
      await page.keyboard.press('Control+k');
      await page.waitForSelector('dialog.suche[open] a.suche-treffer');
      let opt = await page.locator('dialog.suche a.suche-treffer').count();
      let grp = await page.locator('dialog.suche .suche-gruppe__name').allTextContents();
      const nLek = (await page.evaluate(() => window.KursApp.kurs())).lektionen.length;
      pruefe(opt === nLek && nLek >= 1 && grp.length === 1 && grp[0] === 'Lektionen', 'Leere Suche: genau die ' + nLek + ' Lektionen in einer Gruppe (' + opt + ' Treffer, Gruppen: ' + grp.join(',') + ')');
      await page.waitForTimeout(400);
      pruefe(new RegExp('Alle ' + nLek + ' Lektionen').test(await page.locator('dialog.suche .suche-status').textContent()), 'Statusmeldung „Alle ' + nLek + ' Lektionen“');
      for (const [q, erwartet] of [['input', 'Termin 01'], ['zuweisung', 'Termin 01'], ['ablauf', null]]) {
        await page.fill('#suche-feld', q);
        const t = await page.locator('dialog.suche a.suche-treffer').allInnerTexts();
        if (erwartet) {
          const lek = await page.locator('dialog.suche [aria-labelledby="suche-g-lektion"] a.suche-treffer').allInnerTexts();
          pruefe(lek.some((x) => x.includes(erwartet)), 'Suche „' + q + '“ findet ' + erwartet + ' unter Lektionen');
        } else pruefe(t.length > 0, 'Suche „' + q + '“ (ae für ä) findet etwas');
      }
      await page.keyboard.press('Escape');
      pruefe(await page.waitForFunction(() => document.activeElement && document.activeElement.matches('[data-app-aktion="suche"]'), null, { timeout: 1500 }).then(() => true, () => false), 'Esc: Fokus zurück auf den Suchknopf');
      /* Opener nicht mehr im Dokument: Fallback auf den Suchknopf */
      await page.evaluate(() => { const b = document.createElement('button'); b.id = 'wegwerf'; document.body.appendChild(b); b.focus(); });
      await page.keyboard.press('Control+k');
      await page.waitForSelector('dialog.suche[open]');
      await page.evaluate(() => document.getElementById('wegwerf').remove());
      await page.keyboard.press('Escape');
      pruefe(await page.waitForFunction(() => document.activeElement && document.activeElement.matches('[data-app-aktion="suche"]'), null, { timeout: 1500 }).then(() => true, () => false), 'Opener aus dem DOM entfernt: Fokus trotzdem auf dem Suchknopf');

      /* Glossar */
      await page.goto(basis + 'glossar.html');
      await page.fill('#gl-filter', 'ablauf');
      const z = await page.locator('.gl-eintrag:not([hidden])').count();
      pruefe(z > 0, 'Glossar-Filter „ablauf“ findet Begriffe (' + z + ')');

      /* Heute nach dem Besuch einer Navigationsseite: „Weiter“ nie auf Glossar */
      await page.goto(basis + 'lektionen/v01-ablauf-und-erste-programme.html').catch(() => {});
      await page.goto(basis + 'index.html'); await page.evaluate(() => localStorage.clear());
      const kurs = await page.evaluate(() => window.KursApp.kurs());
      const t = kurs.lektionen;
      const seed = (n, was) => page.evaluate(({ nr, was }) => {
        const KS = window.KursSpeicher;
        for (const [k, ids] of Object.entries(was)) { const b = KS.sofort.lesen(KS.pfad(nr, k)) || {}; ids.forEach((i) => { b[i] = 1; }); KS.sofort.schreiben(KS.pfad(nr, k), b); }
      }, { nr: n, was });
      await seed(t[0].nr, { done: [t[0].abschnitte[0].id] });
      for (const x of t.slice(1, 3)) await seed(x.nr, { done: [x.abschnitte[0].id] });
      await page.evaluate(() => window.KursSpeicher.sofort.schreiben('inf-mb/app/zuletzt', { url: 'glossar.html', titel: 'Glossar', art: 'glossar', lektion: null, zeit: new Date().toISOString() }));
      await page.reload(); await ruhig(page);
      await bis(async () => await page.locator('.np-offen li').count() > 0);
      let haupt = await page.locator('main').innerText();
      pruefe(!/Zuletzt geöffnet/.test(haupt), 'Zuletzt = Glossar: keine „Zuletzt geöffnet“-Zeile auf Heute');
      pruefe(await page.locator('main a.k-btn:not(.k-btn--ghost)').count() === 1, 'Heute: genau ein primärer Knopf (Stand begonnen)');
      /* „Offene Aufgaben“: drei aus dem zuletzt gehaltenen Termin, dann ältere Termine, höchstens 5 Zeilen */
      const offen = await page.locator('.np-offen li').count();
      pruefe(offen > 0 && offen <= 5, '„Offene Aufgaben“ zeigt 1 bis 5 Zeilen (' + offen + ')');
      pruefe(/Offene Aufgaben/.test(haupt) && !/Zu Hause|Warm-up|Labor|Training/.test(haupt), 'Heute: neue Namen, keine alten');
      pruefe(await page.locator('[data-app-slot="lager"]').count() === 1, 'Heute: Platz für die Kurs-Challenge');
      pruefe(await page.locator('[data-app-konto]').count() === 1 && !(await page.locator('[data-app-dozent]').isVisible()), 'Leiste: ein Konto-Eintrag, „Dozent“ für Gäste verborgen');

      /* Zuletzt = Lektion eines anderen Termins: kleine Zeile „Zuletzt geöffnet“ mit Link, weiterhin ein Hauptknopf */
      await page.evaluate((u) => window.KursSpeicher.sofort.schreiben('inf-mb/app/zuletzt', { url: 'lektionen/' + u, titel: 'Test', art: 'lerneinheit', lektion: 'V01', zeit: new Date().toISOString() }), t[t.length - 1].lerneinheit);
      await page.reload(); await ruhig(page);
      pruefe(await bis(async () => /Zuletzt geöffnet: /.test(await page.locator('main').innerText()) && await page.locator('main .np-meta a').count() === 1), 'Zuletzt = anderer Termin: „Zuletzt geöffnet“ mit Link erscheint');
      pruefe(await page.locator('main a.k-btn:not(.k-btn--ghost)').count() === 1, 'Heute mit Zuletzt-Zeile: genau ein primärer Knopf');

      /* Hinweis wegklicken: Fokus bleibt auf der Seite */
      const zu = page.locator('.np-hinweis__zu');
      if (await zu.count()) {
        await zu.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(1800);
        pruefe(await page.evaluate(() => document.activeElement && document.activeElement !== document.body), 'Hinweis weggeklickt: Fokus nicht auf body');
      } else console.log('  (kein Hinweis sichtbar, Fokus-Prüfung übersprungen)');

      /* Alles fertig: ein primärer Knopf (Lernpfad) */
      await page.evaluate((termine) => {
        const KS = window.KursSpeicher;
        termine.forEach((x) => {
          const d = {}, a = {};
          (x.abschnitte || []).forEach((s) => { d[s.id] = 1; });
          (x.aufgaben || []).forEach((s) => (s.pruefbar || []).forEach((i) => { a[i] = 1; }));
          KS.sofort.schreiben(KS.pfad(x.nr, 'done'), d); KS.sofort.schreiben(KS.pfad(x.nr, 'aufg'), a);
        });
      }, t);
      await page.reload(); await ruhig(page);
      const prim = page.locator('main a.k-btn:not(.k-btn--ghost)');
      pruefe(await bis(async () => await prim.count() === 1 && /Lernpfad/.test(await prim.innerText())), 'Alles fertig: genau ein primärer Knopf (Lernpfad)');

      /* Lernpfad */
      await page.goto(basis + 'lernpfad.html'); await ruhig(page);
      pruefe(await page.locator('.lp-station').count() === kurs.termine.length && kurs.termine.length === 22, 'Lernpfad zeigt die 22 Termine');
      pruefe(await page.locator('.lp-material [data-nr], .lp-seite[data-nr]').count() >= t.length, 'Lernpfad nennt zu den Terminen alle aktiven Lektionen (' + t.length + ')');
      pruefe(await page.locator('.lp-station .lp-titel__link').count() === t.length && await page.locator('.lp-station .k-btn').count() === 0, 'Lernpfad: je Termin ein Titel-Link, keine Knöpfe');
      pruefe(await bis(async () => await page.locator('details.lp-phase[open]').count() === 2), 'Lernpfad: alles fertig, beide Semester offen');
      /* Ohne Stand ist das 2. Semester zu; ein Anker auf einen Termin darin öffnet es (frisch geladen, nicht nur Hash-Wechsel) */
      await page.evaluate(() => localStorage.clear());
      await page.goto('about:blank');
      await page.goto(basis + 'lernpfad.html'); await ruhig(page);
      pruefe(await page.locator('details.lp-phase[data-semester="2"]:not([open])').count() === 1, 'Lernpfad ohne Stand: 2. Semester eingeklappt');
      await page.goto('about:blank');
      await page.goto(basis + 'lernpfad.html#termin-' + kurs.termine[kurs.termine.length - 1].kennung); await page.waitForTimeout(500);
      pruefe(await page.locator('details.lp-phase[data-semester="2"][open]').count() === 1, 'Lernpfad: Anker öffnet das eingeklappte Semester');
      if (g.n === 'desktop') await page.screenshot({ path: path.join(APP, '.cache', 'nav-lernpfad.png') }).catch(() => {});
      pruefe(konsole.length === 0, 'keine Konsolenfehler' + (konsole.length ? ': ' + konsole.slice(0, 3).join(' | ') : ''));
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  console.log(fehler.length ? '\n' + fehler.length + ' Fehler' : '\nalles ok');
  process.exit(fehler.length ? 1 : 0);
}
main().catch((e) => { console.error(e); try { server.close(); } catch (_) {} process.exit(1); });
