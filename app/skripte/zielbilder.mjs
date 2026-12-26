/* =============================================================
   zielbilder.mjs – Zielbilder der 3D-Aufgaben (<Zielbild datei="v05-d-1">) aus der Musterlösung erzeugen
   Aufruf:  node skripte/zielbilder.mjs v05-d-1 v05-d-2 …      (ohne Angabe: alle <Zielbild> der Inhalte)
   Die Eingaben stehen in data-inputs der Aufgabe. Braucht Python (mit Pillow) und Chromium oder Edge.
   Ergebnis: site/assets/img/3d/<name>.webp, 520×320, durchsichtiger Grund, Leerraum abgeschnitten.
   ============================================================= */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright';
import { APP, SITE } from '../src/lib/pfade.mjs';

const INHALTE = path.join(APP, 'inhalte'), ZIEL = path.join(SITE, 'assets', 'img', '3d');
const B = 520, H = 320;
const alle = fs.readdirSync(INHALTE).filter((v) => /^v\d+$/.test(v)).flatMap((v) => {
  const text = fs.readFileSync(path.join(INHALTE, v, 'labor.mdx'), 'utf8');
  return [...text.matchAll(/<Aufgabe ([^>]*)>([\s\S]*?)<\/Aufgabe>/g)].flatMap(([, kopf, rumpf]) => {
    const bild = /<Zielbild datei="([^"]+)"/.exec(rumpf);
    return bild ? [{ name: bild[1], ordner: path.join(INHALTE, v), loesung: /rolle="solution" datei="([^"]+)"/.exec(rumpf)[1], eingaben: (/data-inputs="([^"]*)"/.exec(kopf) || [, ''])[1].split('|'),
      daten: (/data-files="([^"]*)"/.exec(kopf) || [, ''])[1].split(' ').filter((d) => /\.txt$/.test(d)) }] : [];
  });
});
const gewollt = process.argv.slice(2);
const liste = alle.filter((x) => !gewollt.length || gewollt.includes(x.name));
if (!liste.length) { console.error('Kein <Zielbild> gefunden: ' + gewollt.join(', ')); process.exit(1); }

/* Die Lösung läuft mit dem System-Python im Ordner ihrer Messdateien; kursausgabe fängt das Netz ab */
function netz({ ordner, loesung, eingaben, daten }) {
  const programm = `import sys, types, io, random\nrandom.seed(5)\nsys.dont_write_bytecode = True\nsys.path.insert(0, ${JSON.stringify(path.join(SITE, 'assets', 'py'))})\n`
    + `k = types.ModuleType("kursausgabe"); k.zeige = lambda art, daten: sys.stderr.write("\\n@@" + daten)\nsys.modules["kursausgabe"] = k\n`
    + `sys.stdin = io.StringIO(${JSON.stringify(eingaben.join('\n') + '\n')})\nexec(compile(${JSON.stringify(fs.readFileSync(path.join(ordner, loesung), 'utf8'))}, "loesung", "exec"), {"__name__": "__main__"})\n`;
  const r = spawnSync('python', ['-I', '-X', 'utf8', '-'], { input: programm, encoding: 'utf8', timeout: 60000, maxBuffer: 1e8, cwd: daten.length ? path.dirname(path.join(INHALTE, daten[0].replace('../', '../../site/'))) : undefined });
  if (r.status !== 0 || !r.stderr.includes('@@')) throw new Error(loesung + ': ' + (r.stderr || 'zeige() fehlt'));
  return JSON.parse(r.stderr.slice(r.stderr.lastIndexOf('@@') + 2));
}

/* Auf das Teil zuschneiden, einpassen und links unten auf die feste Fläche setzen */
const ZUSCHNITT = `import sys, io, base64
from PIL import Image
b, h = int(sys.argv[2]), int(sys.argv[3])
bild = Image.open(io.BytesIO(base64.b64decode(sys.stdin.read()))).convert("RGBA")
bild = bild.crop(bild.getchannel("A").getbbox())
f = min(b / bild.width, h / bild.height)
bild = bild.resize((round(bild.width * f), round(bild.height * f)), Image.LANCZOS)
flaeche = Image.new("RGBA", (b, h), (0, 0, 0, 0))
flaeche.paste(bild, (0, h - bild.height))
flaeche.save(sys.argv[1], quality=85, method=6)`;

const TYPEN = { js: 'text/javascript', css: 'text/css' };
const SEITE = '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/assets/css/dhbw-base.css"><script src="/assets/js/vorschau3d.js"></script>';
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(SITE, p);
  if (p === '/') { r.setHeader('content-type', 'text/html'); r.end(SEITE); return; }
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; r.end(); return; }
  r.setHeader('content-type', TYPEN[f.split('.').pop()] || 'application/octet-stream'); r.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const args = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'];
const browser = await chromium.launch({ args }).catch(() => chromium.launch({ args, channel: 'msedge' }));
try {
  const p = await browser.newPage();
  await p.goto(`http://127.0.0.1:${server.address().port}/`);
  fs.mkdirSync(ZIEL, { recursive: true });
  for (const x of liste) {
    const url = await p.evaluate(([m, b, h]) => window.Vorschau3D.bild(m, b, h), [netz(x), 640, 480]);
    const datei = path.join(ZIEL, x.name + '.webp');
    const r = spawnSync('python', ['-I', '-c', ZUSCHNITT, datei, String(B), String(H)], { input: url.split(',')[1], encoding: 'utf8' });
    if (r.status !== 0) throw new Error(r.stderr);
    console.log(`${x.name}: ${Math.round(fs.statSync(datei).size / 1024)} KB`);
  }
} finally { await browser.close(); server.close(); }
