/* =============================================================
   pruefe-stationen.mjs – Seite „Programmieren“: In jeder Station mit Arbeitsfeld ist das Feld bei jeder Breite zu sehen,
   und nach „Ausführen“ stehen Ausgabe und Ergebnis im Bild. Anlass: Termin 03, Lückentext auf dem iPad quer mit Höhe 0.
   Aufruf:  node skripte/pruefe-stationen.mjs [http://localhost:4340]
   ============================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { APP } from '../src/lib/pfade.mjs';

const BASIS = (process.argv.slice(2).find((a) => /^https?:\/\//.test(a)) || 'http://localhost:4340').replace(/\/+$/, '');
const TERMINE = fs.readdirSync(path.join(APP, 'inhalte')).filter((d) => /^v\d\d$/.test(d) && fs.existsSync(path.join(APP, 'inhalte', d, 'labor.mdx')));
const GROESSEN = [[820, 1180], [1040, 800], [1180, 820], [1194, 834], [1440, 900]];

let fehler = 0, anzahl = 0;
function pruefe(name, ok, detail) {
  anzahl++; if (!ok) fehler++;
  console.log(`  ${ok ? 'OK    ' : 'FEHLER'} ${name}${detail ? ' – ' + detail : ''}`);
}

const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
try {
  for (const [width, height] of GROESSEN) {
    const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    for (const t of TERMINE) {
      await page.goto(`${BASIS}/lektionen/${t}-labor.html`, { waitUntil: 'load' });
      await page.locator('.l-werk .l-rollt').first().waitFor({ state: 'attached' });
      const ids = await page.evaluate(() => [...document.querySelectorAll('.lab__main > .l-task[id]')].filter((x) => x.querySelector('.l-werk')).map((x) => x.id));
      const schlecht = [];
      for (const id of ids) {
        await page.evaluate((i) => { location.hash = i; }, id);
        await page.waitForFunction((i) => !document.getElementById(i).hidden, id, { timeout: 5000 });
        const h = await page.evaluate((i) => new Promise((gut) => requestAnimationFrame(() => requestAnimationFrame(() => {
          const w = document.querySelector(`#${i} .l-werk`), feld = w.querySelector('.l-feld');
          gut({ unten: w.querySelector('.l-rollt').offsetHeight, feld: feld ? feld.offsetHeight : null });
        }))), id);
        if (h.unten < 60 || (h.feld !== null && h.feld < 90)) schlecht.push(`${id} ${JSON.stringify(h)}`);
      }
      pruefe(`${width}×${height} ${t}: Arbeitsfeld in ${ids.length} Stationen zu sehen`, ids.length > 0 && !schlecht.length, schlecht.join(', '));
    }
    await ctx.close();
  }
  for (const taste of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    await page.goto(`${BASIS}/lektionen/v03-labor.html#a-eigene`, { waitUntil: 'load' });
    const a = page.locator('#a-eigene');
    await a.locator('.cm-content').click();
    await page.evaluate(() => { document.querySelector('.lab__main').scrollTop = 0; });
    if (taste) await page.keyboard.press('Control+Enter'); else await a.getByRole('button', { name: 'Ausführen' }).click();
    await page.waitForTimeout(500);
    const b = await a.locator('.l-unten').boundingBox();
    pruefe(`hochkant, Plan über dem Editor: nach ${taste ? 'Strg+Eingabe' : '„Ausführen“'} ist die Ausgabe im Bild`, b.y + b.height <= 1181, `bis ${Math.round(b.y + b.height)} von 1180`);
    await ctx.close();
  }
} catch (e) {
  pruefe('Lauf ohne Ausnahme', false, String((e && e.stack) || e).split('\n').slice(0, 4).join(' | '));
} finally {
  await browser.close();
}
console.log(`\n${anzahl - fehler} von ${anzahl} Prüfungen bestanden.`);
process.exit(fehler ? 1 : 0);
