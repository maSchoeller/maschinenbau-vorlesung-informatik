/* Selbsttest 3D-Vorschau ohne Browser: vorschau3d.js läuft in node:vm mit nachgebildetem DOM und dem echten three.js,
   nur Renderer und Steuerung sind Attrappen.
   - Jeder WebGL-Kontext wird freigegeben: beim Entsorgen, beim Prüfen auf WebGL, bei entfernten Ansichten.
   - Ein verlorener Renderer der Standbilder wird neu angelegt.
   - Hintergrund, Gitter und Kanten folgen den Farbvariablen, die Kamera bleibt beim Umfärben stehen, Druck ist hell.
   - bauteil3d.vereinige nennt keine Anzahl mehr. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { SITE } from '../../src/lib/pfade.mjs';

const QUELLE = fs.readFileSync(path.join(SITE, 'assets', 'js', 'vorschau3d.js'), 'utf8');
const ECHT = await import(pathToFileURL(path.join(SITE, 'assets', 'vendor', 'three', 'three.module.min.js')).href);
const NETZ = { name: 'Ecke', vertices: [[0, 0, 0], [10, 0, 0], [0, 10, 0], [0, 0, 10]], faces: [[0, 2, 1], [0, 1, 3], [1, 2, 3], [0, 3, 2]] };
const HELL = { '--surface': '#FFFFFF', '--k-line': '#E5E7EB', '--border': '#D1D5DB', '--linie-stark': '#9CA3AF', '--code-bg': '#1E2936' };
const DUNKEL = { ...HELL, '--surface': '#16181C', '--k-line': '#2E333A', '--border': '#3D434B', '--linie-stark': '#6B737E' };

function welt() {
  const w = { renderer: [], lebend: new Set(), variablen: HELL, hoerer: {}, beobachter: [] };
  function kontext() {
    const k = { verloren: false };
    k.getExtension = () => ({ loseContext: () => { k.verloren = true; w.lebend.delete(k); } });
    k.isContextLost = () => k.verloren;
    w.lebend.add(k);
    return k;
  }
  class Element {
    constructor(tag) { this.tagName = tag; this.kinder = []; this.eltern = null; this.wurzel = false; this.clientWidth = 400; this.clientHeight = 300; this.classList = { add() {}, remove() {} }; }
    get isConnected() { return this.wurzel || !!(this.eltern && this.eltern.isConnected); }
    appendChild(k) { k.eltern = this; this.kinder.push(k); return k; }
    set textContent(t) { this.kinder.forEach((k) => { k.eltern = null; }); this.kinder = []; this.text = t; }
    get textContent() { return this.text || ''; }
    remove() { if (this.eltern) this.eltern.kinder = this.eltern.kinder.filter((k) => k !== this); this.eltern = null; }
    setAttribute() {} removeAttribute() {} addEventListener() {} removeEventListener() {} focus() {}
    getContext() { return this.gl || (this.gl = kontext()); }
    toDataURL() { return 'data:,'; }
    alle(tag) { return this.kinder.flatMap((k) => [...(k.tagName === tag ? [k] : []), ...(k.alle ? k.alle(tag) : [])]); }
  }
  class WebGLRenderer {
    constructor(o = {}) { this.domElement = o.canvas || new Element('canvas'); this.gl = this.domElement.getContext(); this.entsorgt = false; w.renderer.push(this); }
    setPixelRatio() {} setSize() {}
    setClearColor(f) { this.grund = new ECHT.Color(f).getHexString(); }
    render(szene, kamera) { this.szene = szene; this.kamera = kamera; }
    getContext() { return this.gl; }
    dispose() { this.entsorgt = true; }
    forceContextLoss() { this.gl.getExtension().loseContext(); }
  }
  class OrbitControls { constructor() { this.target = new ECHT.Vector3(); } addEventListener() {} update() {} dispose() {} }
  const body = new Element('body'); body.wurzel = true;
  const window = {
    devicePixelRatio: 1,
    addEventListener: (n, f) => { w.hoerer[n] = f; }, removeEventListener() {},
    matchMedia: () => ({ addEventListener() {} }),
  };
  const kontextVm = {
    window, URL, console, Float32Array,
    THREE_ATTRAPPE: Promise.resolve([{ ...ECHT, WebGLRenderer }, { OrbitControls }]),
    document: { documentElement: {}, createElement: (t) => new Element(t), createTextNode: () => new Element('#text'), querySelector: () => null },
    getComputedStyle: () => ({ getPropertyValue: (n) => w.variablen[n] || '' }),
    MutationObserver: class { constructor(f) { w.beobachter.push(f); } observe() {} },
    requestAnimationFrame: (f) => { setImmediate(f); },
  };
  const quelle = QUELLE.replace(/Promise\.all\(\[\s*import\([^)]*\),\s*import\([^)]*\)\s*\]\)/, 'THREE_ATTRAPPE');
  assert.notEqual(quelle, QUELLE, 'Ladestelle für three.js nicht gefunden');
  vm.runInNewContext(quelle, kontextVm);
  w.v3d = window.Vorschau3D;
  w.kiste = () => body.appendChild(new Element('div'));
  return w;
}
const ruhe = async () => { for (let i = 0; i < 4; i++) await new Promise((r) => setImmediate(r)); };

test('20-mal öffnen und schließen lässt keinen Kontext liegen, die Vorschau daneben bleibt heil', async () => {
  const w = welt();
  w.v3d.zeige(w.kiste(), NETZ);
  await ruhe();
  for (let i = 0; i < 20; i++) {
    const b = w.v3d.buehne(w.kiste(), [NETZ]);
    b.zeige(NETZ, 0);
    await ruhe();
    b.entsorgen();
  }
  assert.equal(w.renderer.length, 21);
  assert.equal(w.lebend.size, 1, 'nur die stehende Vorschau hält einen Kontext');
  assert.equal(w.renderer[0].gl.verloren, false);
});

test('entfernte Ansichten (neue Ausgabe) geben ihren Kontext beim nächsten Aufruf frei', async () => {
  const w = welt(), ausgabe = w.kiste();
  for (let i = 0; i < 20; i++) {
    ausgabe.textContent = '';
    w.v3d.zeige(ausgabe.appendChild(w.kiste()), NETZ);
    await ruhe();
  }
  assert.equal(w.lebend.size, 1);
  // noch vor dem Laden wieder entfernt: es entsteht gar kein Renderer
  const vorher = w.renderer.length;
  ausgabe.textContent = '';
  w.v3d.zeige(ausgabe.appendChild(w.kiste()), NETZ);
  ausgabe.textContent = '';
  await ruhe();
  assert.equal(w.renderer.length, vorher);
});

test('Standbilder: ein Renderer für alle, nach Kontextverlust ein neuer', async () => {
  const w = welt();
  await w.v3d.bild(NETZ, 88, 66);
  await w.v3d.bild(NETZ, 88, 66);
  assert.equal(w.renderer.length, 1);
  w.renderer[0].forceContextLoss();
  await w.v3d.bild(NETZ, 88, 66);
  assert.equal(w.renderer.length, 2);
  assert.equal(w.renderer[0].entsorgt, true);
});

test('Farben folgen der Darstellung, die Kamera bleibt, Druck ist hell', async () => {
  const w = welt();
  w.v3d.zeige(w.kiste(), NETZ);
  await ruhe();
  const r = w.renderer[0];
  const gitter = () => r.szene.children.filter((o) => o.type === 'GridHelper');
  const kante = () => r.szene.children.find((o) => o.isGroup).userData.strich.color.getHexString();
  assert.equal(r.grund, 'ffffff');
  assert.equal(kante(), '1e2936');
  r.kamera.position.set(1, 2, 3);
  w.variablen = DUNKEL;
  w.beobachter.forEach((f) => f());
  await ruhe();
  assert.equal(r.grund, '16181c');
  assert.equal(gitter().length, 1);
  assert.deepEqual(r.kamera.position.toArray(), [1, 2, 3]);
  const punkte = () => Array.from(gitter()[0].geometry.attributes.color.array.slice(0, 3));
  const dunkel = punkte();
  w.hoerer.beforeprint();
  assert.equal(r.grund, 'ffffff');
  assert.equal(kante(), '2a2f36');
  assert.notDeepEqual(punkte(), dunkel);
  w.hoerer.afterprint();
  await ruhe();
  assert.equal(r.grund, '16181c');
});

const py = ['python', 'python3'].find((c) => spawnSync(c, ['--version']).status === 0);
test('vereinige nennt keine Anzahl, auch nicht geschachtelt', { skip: !py }, () => {
  const lauf = spawnSync(py, ['-I', '-X', 'utf8', '-'], {
    encoding: 'utf8', timeout: 60000,
    input: `import sys\nsys.dont_write_bytecode = True\nsys.path.insert(0, ${JSON.stringify(path.join(SITE, 'assets', 'py'))})\n`
      + 'from bauteil3d import *\ns = zylinder(10, 30)\nr = vereinige(vereinige(s, verschiebe(s, 25)), verschiebe(s, 50))\nprint(r.plan)\nprint(verschiebe(r, 5).plan)\n',
  });
  assert.equal(lauf.status, 0, lauf.stderr);
  assert.deepEqual(lauf.stdout.trim().split(/\r?\n/), ['vereinigt', 'vereinigt; verschoben: x um 5']);
});
