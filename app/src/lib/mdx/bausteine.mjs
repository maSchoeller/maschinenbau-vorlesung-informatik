/* =============================================================
   bausteine.mjs – die Bausteine der MDX-Lektionen. Jeder erzeugt genau das HTML, das kurs.js,
   labor.js, aufgaben.js und das CSS des Bestands erwarten. Übersicht mit Beispielen:
   docs/app/INHALTE.md.

   Markdown:
     `code`                         <code class="k-i">  (schlichtes <code> schreibt man als HTML)
     ```python data-timeout="5000"  <pre data-timeout="5000"><code>…</code></pre>  (ausführbar)
     ```text class="a-gap__src"     <pre class="a-gap__src">…</pre>               (ohne <code>)
   Bausteine:
     <Begriff e="Erklärung">Wort</Begriff>       Begriffs-Hinweis
     <Icon n="head" />                            Symbol aus dem Sprite
     <Hinweis art="merke|achtung|warum">          die drei Hinweis-Typen
     <Abschnitt id nr titel [zusatz] [kopf]>      Abschnitt einer Lerneinheit
     <Labor nr name lerneinheit [zuhause] [training]>  Seite „Programmieren“; [zuhause] = Minuten zu Hause (wird nicht angezeigt); training="freiwillig" macht „Zu Hause“ freiwillig (zählt nicht im Fortschritt)
     <Station id titel sterne>                    Aufgabe der Liste auf der Seite „Programmieren“ (9 bis 10 je Termin, genau eine <Aufgabe>); Videos darin klappen sich zu
     <Kurz titel>                                 „Kurz erklärt“, aufklappbar, in einer <Station>; höchstens einmal je Aufgabe
     <Station id titel teil [art] [sterne] …>     ältere Form mit Gruppen (teil A oder B); nicht mit der neuen mischen
     <Uebung id="u-…" titel teil [sterne]>        gezählte Übung auf der Theorieseite, genau eine <Aufgabe>
     <Extra id titel [sterne]>                    freiwillige Station am Listenende, höchstens 5 je Termin (zusammen mit <Knobel>)
     <Roboterauftrag id="roboter-1" titel sterne>  freiwilliger Auftrag in der Roboterwelt (Aufgabe id="rw-1"), zwei je Termin, nach den Stationen, vor <Extra>
     <Knobel id titel>                            ältere Form von <Extra> (V01 bis V04, V12 bis V14)
     <Dozent titel>                               Ablaufplan; steht nicht auf der Seite, sondern in api/daten/ablauf.json
     <Vorhersage>  Frage, Liste der Antworten ([x] = richtig), Auflösung
     <Quiz id [titel]> mit <Frage id typ punkte titel [antwort] [tol]> … <Erklaerung>
     <Explorable name titel> Einleitung … <Ohne>Text ohne JavaScript</Ohne>
     <Python rolle="tests|solution|…" datei="x.py" />   Python aus einer Datei neben der MDX-Datei
     <Editor datei="x.py" … />                    Editor mit Startcode aus einer Datei
     <Daten datei="x.json" [rolle] />             JSON-Angaben einer Aufgabe
     <Roboter welt="labor/a.welt.txt [b.welt.txt]" />  Lager einer Roboteraufgabe, vor dem <Editor> (docs/ROBOTER.md)
     <Html>{`…`}</Html>                           unverändertes HTML (Notbehelf; neu schreibt man so nichts)
   ============================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE } from '../pfade.mjs';
import { h, roh, zuHtml, istElement, hatKlasse, ohneLeerraum, textVon } from './knoten.mjs';
import { ausgabeVon } from './ausgaben.mjs';

/* Dieselbe Zeichenroutine wie im Browser (reines JS ohne DOM), damit Pläne im Text und in Aufgaben gleich aussehen */
let pap = null;
function papEngine() {
  if (!pap) pap = createRequire(path.join(SITE, 'assets', 'js', 'x.js'))('./pap-engine.js');
  return pap;
}

/* Kursbefehle: dieselbe Quelle wie Editor, Bibliothek und „Schritt für Schritt“ */
export const KURS = JSON.parse(fs.readFileSync(path.join(SITE, 'assets', 'data', 'kursbefehle.json'), 'utf8'));
const KURS_MODUL = new RegExp(`^from (${Object.keys(KURS.module).join('|')}) import`, 'm');
/* Leiste über dem Editor. Beim Roboter stehen alle Befehle da, die bis zu diesem Termin dran waren (sich die passenden
   auszusuchen, gehört zur Aufgabe), bei Bauteilen nur die, die Startcode und Musterlösung benutzen. */
function kursleiste(code, termin) {
  const m = KURS_MODUL.exec(code);
  if (!m) return null;
  const benutzt = (n) => new RegExp(`\\b${n}\\s*\\(`).test(code);
  const eigene = (n) => new RegExp(`^\\s*def ${n}\\b`, 'm').test(code);
  const liste = KURS.befehle.filter((b) => b.modul === m[1] && b.name !== 'halle' && !eigene(b.name)
    && (benutzt(b.name) || (m[1] === 'roboter' && termin && b.ab <= termin)));
  if (!liste.length) return null;
  /* Mit setze() gebaut: zeige() ohne Angabe zeigt alles */
  const zeige = liste.findIndex((b) => b.name === 'zeige');
  if (zeige >= 0 && /\bzeige\(\s*\)/.test(code)) liste[zeige] = { ...liste[zeige], aufruf: 'zeige()', setzt: 'zeige()', kurz: 'alles anzeigen', tut: 'zeigt alles, was mit setze() hingestellt wurde' };
  liste.sort((a, b) => (b.ab === termin) - (a.ab === termin));   // Neues zuerst: Je Gruppe gibt es nur eine Zeile, der Rest lässt sich wischen
  const knopf = (b) => h('button', { type: 'button', class: 'k-kurs__b', 'data-setzt': b.setzt, 'data-frage': b.art !== 'tun', title: `${b.aufruf} ${b.tut}. ${b.mehr}` },
    h('code', null, b.aufruf.length > 26 ? b.name + '(…)' : b.aufruf), h('span', null, b.kurz), b.ab === termin ? h('span', { class: 'k-kurs__neu' }, 'neu') : null);
  const reihe = (name, arten) => { const l = liste.filter((b) => arten.includes(b.art)); return l.length ? h('div', { class: 'k-kurs__reihe' }, h('span', { class: 'k-kurs__art' }, name), h('div', { class: 'k-kurs__knoepfe' }, l.map(knopf))) : null; };
  return h('div', { class: 'k-kurs', role: 'group', 'aria-label': 'Kursbefehle: Antippen setzt den Befehl in den Code' },
    h('p', { class: 'k-kurs__kopf' }, h('strong', null, 'Kursbefehle'), h('span', null, KURS.satz),
      h('button', { type: 'button', class: 'k-btn k-btn--link', 'data-kurs-alle': KURS.module[m[1]].titel }, 'Genau erklärt')),
    m[1] === 'roboter' ? [reihe('Tun', ['tun']), reihe('Fragen', ['fragen'])] : reihe('Bauen', ['antworten', 'tun']));
}

/* Lagerkarten prüft beim Bauen dieselbe Leseroutine wie im Browser (ohne DOM) */
function lagerLesen(text) {
  if (!globalThis.KursRoboter) createRequire(path.join(SITE, 'assets', 'js', 'x.js'))('./roboter.js');
  return globalThis.KursRoboter.lies(text);
}

/* Ablauf eines <Plan> (Text, eine Zeile je Symbol) -> Beschreibung für die Zeichenroutine.
     Eingabe: …  /  Ausgabe: …      Parallelogramm
     Entscheidung: bedingung?        Raute; darunter eingerückt „ja:“ und „nein:“ mit ihren Schritten
     Schleife: bedingung?            kopfgesteuerte Schleife (Raute mit Rücksprung); der Rumpf steht darunter eingerückt,
                                     bei „nein“ geht es unter der Schleife weiter. Die Bedingung wird wie im PAP-Editor
                                     geschrieben (!= ≠, <= ≤, >= ≥, and und, or oder, not nicht, == =); der Rumpf darf
                                     wieder Entscheidungen und Schleifen enthalten
     Unterprogramm: aufruf           Rechteck mit doppelten Seitenlinien (Aufruf einer eigenen Funktion)
     Funktion: name(parameter)       nur als erste Zeile: Start-Symbol trägt den Namen statt „Start“ (Plan einer Funktion)
     Rückgabe: wert                  nur als letzte Zeile: Ende-Symbol „Rückgabe wert“ statt „Ende“
     alles andere                    Rechteck
   Einrückung: zwei Leerzeichen je Ebene. Ein Zweig darf leer sein (dann nur „ja:“ oder nur „nein:“)
   und selbst wieder eine Entscheidung enthalten. Start und Ende kommen von selbst.

     Eingabe: punkte
     Entscheidung: punkte >= 50?
       ja:
         Ausgabe: "bestanden"
       nein:
         Ausgabe: "nicht bestanden"

     Eingabe: preis
     Schleife: preis != 0?
       summe = summe + preis
       Eingabe: preis
     Ausgabe: summe
*/
export function planSpec(K, text) {
  const zeilen = text.replace(/\t/g, '  ').split('\n').filter((z) => z.trim()).map((z) => {
    const leer = z.length - z.trimStart().length;
    if (leer % 2) throw new Error(`<Plan>: Einrückung mit ${leer} Leerzeichen (erlaubt sind 2 je Ebene): „${z.trim()}“`);
    return { ebene: leer / 2, text: z.trim() };
  });
  /* Plan einer Funktion: erste Zeile „Funktion: …“, letzte Zeile „Rückgabe: …“ (jeweils auf oberster Ebene) */
  let kopf = null;
  let rueck = null;
  const ersteZeile = zeilen[0] && /^Funktion:\s*(.+)$/i.exec(zeilen[0].text);
  if (ersteZeile && zeilen[0].ebene === 0) { kopf = ersteZeile[1].trim(); zeilen.shift(); }
  const letzte = zeilen[zeilen.length - 1];
  const letzteRueck = letzte && letzte.ebene === 0 && /^Rückgabe:\s*(.*)$/i.exec(letzte.text);
  if (letzteRueck) { rueck = letzteRueck[1].trim(); zeilen.pop(); }
  let nr = 0;
  const id = () => 'n' + (++nr);
  let i = 0;
  function folge(ebene) {
    const knoten = [];
    while (i < zeilen.length && zeilen[i].ebene >= ebene) {
      const z = zeilen[i];
      if (z.ebene > ebene) throw new Error(`<Plan>: Zeile „${z.text}“ ist zu weit eingerückt`);
      if (/^(ja|nein):/i.test(z.text)) throw new Error(`<Plan>: „${z.text}“ steht ohne Entscheidung darüber`);
      if (/^(Rückgabe|Funktion):/i.test(z.text)) throw new Error(`<Plan>: „${z.text}“ steht nur als ${/^Funktion/i.test(z.text) ? 'erste' : 'letzte'} Zeile des Plans`);
      i++;
      const m = /^Entscheidung:\s*(.+)$/i.exec(z.text);
      const sl = /^Schleife:\s*(.+)$/i.exec(z.text);
      if (sl) {
        const rumpf = i < zeilen.length && zeilen[i].ebene > ebene ? folge(ebene + 1) : [];
        knoten.push(K.P.whil(K.nice(sl[1]), rumpf, id(), { wrapAt: 24 }));
      } else if (m) {
        const zweige = { ja: [], nein: [] };
        while (i < zeilen.length && zeilen[i].ebene === ebene + 1 && /^(ja|nein):\s*$/i.test(zeilen[i].text)) {
          const welcher = zeilen[i].text.toLowerCase().startsWith('ja') ? 'ja' : 'nein';
          i++;
          zweige[welcher] = folge(ebene + 2);
        }
        knoten.push(K.P.iff(m[1], zweige.ja, zweige.nein, id(), { wrapAt: 28 }));
      } else if (/^Unterprogramm:\s*\S/i.test(z.text)) knoten.push(K.P.sub(z.text.replace(/^Unterprogramm:\s*/i, ''), id(), { wrapAt: 40 }));
      else if (/^(Eingabe|Ausgabe)\b/.test(z.text)) knoten.push(K.P.io(z.text, id(), { wrapAt: 40 }));
      else knoten.push(K.P.op(z.text, id(), { wrapAt: 40 }));
    }
    return knoten;
  }
  const mitte = folge(0);
  if (i < zeilen.length) throw new Error(`<Plan>: Zeile „${zeilen[i].text}“ passt nicht in den Ablauf`);
  if (!mitte.length && !kopf && !rueck) throw new Error('<Plan>: der Ablauf ist leer');
  return [K.P.start('n0', kopf || undefined), ...mitte, K.P.end('n' + (nr + 1), rueck ? 'Rückgabe ' + rueck : undefined)];
}

const HINWEIS_TITEL = { merke: 'Merke', achtung: 'Achtung', warum: 'Warum muss ich das wissen?' };

/* Angaben eines Codeblocks: key="wert" key='wert' key=wert key */
export function angaben(text) {
  const a = {};
  const re = /([^\s=]+)(?:=(?:"([^"]*)"|'([^']*)'|(\S+)))?/g;
  let m;
  while ((m = re.exec(text || ''))) a[m[1]] = m[2] ?? m[3] ?? m[4] ?? true;
  return a;
}

/* Einen einzelnen Absatz auspacken: [<p>a</p>] -> [a]; sonst unverändert */
function ausgepackt(kinder) {
  const k = ohneLeerraum(kinder);
  return k.length === 1 && istElement(k[0], 'p') && !Object.keys(k[0].attrs).length ? k[0].kinder : k;
}
/* Absätze auflösen (für Stellen, an denen der Bestand Text und Blöcke direkt mischt) */
function ohneAbsaetze(kinder) {
  return ohneLeerraum(kinder).flatMap((k) => (istElement(k, 'p') && !Object.keys(k.attrs).length ? k.kinder : [k]));
}
/* Listenpunkt mit „[x] “ am Anfang ist richtig; liefert {richtig, kinder} */
function auswahl(li) {
  const kinder = [...li.kinder];
  let richtig = false;
  if (typeof kinder[0] === 'string' && /^\s*\[x\]\s+/i.test(kinder[0])) { richtig = true; kinder[0] = kinder[0].replace(/^\s*\[x\]\s+/i, ''); }
  else if (typeof kinder[0] === 'string') kinder[0] = kinder[0].replace(/^\s+/, '');
  return { richtig, kinder };
}
/* Knobelaufgaben: freiwillige Zugabe am Ende des Labors (docs/app/INHALTE.md, Abschnitt „Knobelaufgaben“).
   Sie zählen nirgends als Fortschritt; der feste Satz steht auf jeder Knobel-Station. */
export const KNOBEL_SATZ = 'Diese Aufgaben sind eine Zugabe für alle, die mit dem Rest durch sind und Lust auf mehr haben. Sie zählen nicht zu deinem Fortschritt, und in der Klausur kommen sie nicht vor. Wenn du sie auslässt, fehlt dir nichts.';
export const KNOBEL_MAX = 2;
export const EXTRA_MAX = 5;
export const EXTRA_SATZ = 'Eine Zugabe, wenn du Lust auf mehr hast. Sie zählt nicht zu deinem Fortschritt. Wenn du sie auslässt, fehlt dir nichts.';
export const AUFGABEN_MAX = 10;
export const ARTEN = ['lernen', 'ueben', 'anwenden'];
export const ROBOTER_MAX = 3;
export const ROBOTER_SATZ = 'Ein Auftrag zum Tüfteln, als Zugabe. Er zählt nicht zu deinem Fortschritt.';
const KNOBEL_AUFGABE = /^k-([1-9])$/;
/* alle Aufgaben-Elemente (data-a + data-id) unterhalb von kinder */
function aufgabenIn(kinder, ziel = []) {
  for (const x of kinder) {
    if (!istElement(x)) continue;
    if (x.attrs['data-a'] && x.attrs['data-id']) ziel.push(x);
    aufgabenIn(x.kinder, ziel);
  }
  return ziel;
}
const TEIL = (name) => ({ kinder }) => ({ tag: 'x-' + name, attrs: {}, kinder });
const istTeil = (k, name) => istElement(k, 'x-' + name);

/* Aufklappbares in einer Aufgabe: „Kurz erklärt“ und Videos */
const klappe = (titel, kinder, attrs = {}) => h('details', { ...attrs, class: ('k-deep ' + (attrs.class || '')).trim() },
  h('summary', null, titel), h('div', { class: 'k-deep__body' }, kinder));
function videoZu(x) {
  const [kopf, ...rest] = ohneLeerraum(x.kinder);
  const titel = kopf.kinder.find((n) => istElement(n, 'h3'));
  const id = x.attrs.id;
  delete x.attrs.id;
  x.attrs.class = 'k-video';   // zugeklappt steht der Titel in der Zeile, der Film braucht keine Karte
  x.kinder = rest;
  return klappe(['Video: ', titel.kinder], x, { id });
}

/* Kopf einer Station (Art, Titel, Angaben); labor.js füllt Kicker und Angaben */
const stationsKopf = (id, titel) => h('header', { class: 'l-task__head' },
  h('p', { class: 'l-task__kicker' }),
  h('h2', { class: 'l-task__title', id: 'h-' + id, tabindex: '-1' }, titel),
  h('p', { class: 'l-task__meta' }));

/* ── Karten (DESIGN.md Regeln 2 und 20) ───────────────────────
   Alles zum Bedienen und Nachschlagen liegt in einer Karte: Kopf mit Symbol, Art und Titel, rechts Nebeninfo. Den Fuß
   (Rückmeldung und Knöpfe) baut das jeweilige Skript zur Laufzeit. Erklärtext, Hinweise und Tabellen stehen frei. */
const symbol = (n, klasse = 'k-ic') => h('svg', { class: klasse, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, h('use', { href: `../assets/img/icons.svg#i-${n}` }));
export const KARTEN = {
  vorhersage: ['Vorhersage', true], ausprobieren: ['Ausprobieren', true], uebung: ['Übung', true], frage: ['Frage', true],
  merken: ['Merken', false], video: ['Video', false],
};
const karte = (art, klasse = '') => `${klasse} k-karte${KARTEN[art][1] ? ' k-karte--tun' : ''}`.trim();
const kartenKopf = (art, titel, neben, klasse = '') => h('header', { class: ('k-karte__kopf ' + klasse).trim() },
  symbol(art), h('span', { class: 'k-karte__art' }, KARTEN[art][0]), ' ', titel, neben ? h('span', { class: 'k-karte__neben' }, neben) : null);
const sterneBild = (n) => (Number(n) ? [
  h('span', { class: 'k-stars', 'aria-hidden': 'true' }, [1, 2, 3, 4].map((i) => symbol('star', i <= Number(n) ? 'k-ic k-ic--fill' : 'k-ic k-ic--empty'))),
  h('span', { class: 'k-sr' }, `Schwierigkeit ${n} von 4`)] : null);
/* „offen“ steht schon beim Laden da, aufgaben.js macht daraus „gelöst“: Der Kopf ändert seine Breite kaum */
const offen = () => h('span', { class: 'k-status', 'data-status': true }, 'offen');
const zaehlt = (a) => a && a.attrs['data-count'] !== '0';
/* Code und Fragen stehen nebeneinander, solange der Code in die halbe Karte passt */
const HALBE_ZEILE = 36;
const schmalerCode = (pre) => istElement(pre, 'pre') && textVon(pre).split('\n').every((z) => z.length <= HALBE_ZEILE);

/* Ausgabe des Beispiels vorab: „zeigen“ (Merken) oder nur die Zeilenzahl, damit der Platz stimmt (Vorhersage) */
function mitAusgabe(pre, zeigen) {
  if (!istElement(pre, 'pre') || pre.attrs['data-run'] === 'no' || !istElement(pre.kinder[0], 'code')) return;
  const text = ausgabeVon(textVon(pre).replace(/\s+$/, ''), pre.attrs['data-stdin'] || '');
  if (text === null) return;
  if (zeigen) pre.attrs['data-ausgabe'] = text;
  pre.attrs['data-zeilen'] = String(text.split('\n').length);
}

/* <div class="k-try">: Die Überschrift trägt die Art („Vorhersage: Titel“, „Übung: Titel“) */
const laufen = (pres) => pres.filter((p) => istElement(p, 'pre') && p.attrs['data-run'] !== 'no' && istElement(p.kinder[0], 'code'));   // pre() lässt <code> nur bei Python stehen
const VORSATZ = /^\s*(Vorhersage|Übung|Jetzt du):\s*/;
function versuchKarte(x) {
  const k = ohneLeerraum(x.kinder);
  const h3 = k.find((n) => istElement(n, 'h3'));
  if (!h3) return x;
  const text = typeof h3.kinder[0] === 'string' ? h3.kinder[0] : '';
  const vorsatz = VORSATZ.exec(text);
  const hatVorhersage = k.some((n) => hatKlasse(n, 'k-predict'));
  const aufgabe = aufgabenIn(k)[0];
  const art = vorsatz ? (vorsatz[1] === 'Vorhersage' ? 'vorhersage' : 'uebung') : hatVorhersage ? 'vorhersage' : aufgabe ? 'uebung' : 'ausprobieren';
  let titel = vorsatz ? text.slice(vorsatz[0].length) : text;
  titel = titel.charAt(0).toUpperCase() + titel.slice(1);
  h3.kinder = [titel, ...h3.kinder.slice(1)];
  const rest = k.filter((n) => n !== h3);
  const codes = rest.filter((n) => istElement(n, 'pre'));
  const fragen = rest.filter((n) => hatKlasse(n, 'k-predict'));
  if (fragen.length) codes.forEach((c) => mitAusgabe(c, c.attrs['data-run'] === 'nach-antwort'));
  const lauf = laufen(codes).length === 1 && codes.length === 1;
  const zwei = codes.length === 1 && fragen.length === 1 && !aufgabe && schmalerCode(codes[0]);
  x.attrs.class = karte(art, x.attrs.class) + (lauf ? ' k-karte--lauf' : '') + (zwei ? ' k-karte--zwei' : '');
  x.kinder = [kartenKopf(art, h3, aufgabe && zaehlt(aufgabe) ? offen() : null), ...rest];
  return x;
}
const AUFGABE_TITEL = { trace: 'Ablauf verfolgen', gap: 'Lücken füllen', parsons: 'Zeilen ordnen', code: 'Programm schreiben', run: 'Programm ausführen', klausur: 'Auf Papier und prüfen', 'pap-zeichnen': 'Plan zeichnen' };
/* Aufgabe, die frei im Abschnitt steht */
function aufgabeKarte(x) {
  const kopf = x.kinder.find((n) => hatKlasse(n, 'a-task__head'));
  const titel = kopf ? kopf.kinder[0] : h('h3', { class: 'a-task__title' }, AUFGABE_TITEL[x.attrs['data-a']] || 'Übung');
  x.attrs.class = karte('uebung', x.attrs.class);
  x.kinder = [kartenKopf('uebung', titel, zaehlt(x) ? offen() : null), ...x.kinder.filter((n) => n !== kopf)];
  return x;
}
const alsKarten = (kinder, aufgaben) => ohneLeerraum(kinder).map((x) => (hatKlasse(x, 'k-try') ? versuchKarte(x) : aufgaben && hatKlasse(x, 'a-task') ? aufgabeKarte(x) : x));

/* dozent: Sammelliste für die <Dozent>-Blöcke der Datei (sie stehen nicht auf der Seite) */
export function bausteine({ ordner = null, datei = 'MDX', dozent = null } = {}) {
  function lies(name) {
    if (!ordner) throw new Error(`Baustein mit datei="${name}" braucht den Ordner der MDX-Datei`);
    if (!/^[A-Za-z0-9._/-]+$/.test(String(name)) || String(name).includes('..')) throw new Error(`ungültiger Dateiname "${name}"`);
    const p = path.join(ordner, name);
    if (!fs.existsSync(p)) throw new Error(`Datei "${name}" fehlt neben ${path.basename(datei)}`);
    return fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  }
  const ohneEndzeile = (s) => s.replace(/\n$/, '');

  return {
    /* Codeblock: ```python … (mit <code>) oder ```text … (nur <pre>) */
    pre({ kinder, ...rest }) {
      const code = ohneLeerraum(kinder)[0];
      if (!istElement(code, 'code')) return h('pre', rest, kinder);
      const sprache = /(?:^|\s)language-(\S+)/.exec(code.attrs.class || '');
      const attrs = angaben(code.attrs['data-meta']);
      /* vorbelegte Eingaben: mehrere Zeilen schreibt man in den Angaben als \n (data-stdin="40\n10") */
      if (typeof attrs['data-stdin'] === 'string') attrs['data-stdin'] = attrs['data-stdin'].replace(/\\n/g, '\n');
      const text = ohneEndzeile(textVon(code));
      return sprache && sprache[1] === 'text' ? h('pre', attrs, text) : h('pre', attrs, h('code', null, text));
    },
    /* `code` im Fließtext; der Code eines Codeblocks kommt hier zuerst vorbei und bleibt unverändert */
    code({ kinder, ...rest }) {
      const imBlock = rest.class || rest['data-meta'] || /\n$/.test(textVon(kinder));
      return h('code', imBlock ? rest : { class: 'k-i' }, kinder);
    },

    Begriff: ({ e, kinder }) => h('abbr', { class: 'k-begriff', 'data-erklaerung': e }, kinder),
    Icon: ({ n }) => h('svg', { class: 'k-ic', 'aria-hidden': 'true', focusable: 'false' }, h('use', { href: `../assets/img/icons.svg#i-${n}` })),

    Hinweis({ art, titel, kinder }) {
      if (!HINWEIS_TITEL[art] && !titel) throw new Error(`<Hinweis art="${art}">: unbekannte Art (merke, achtung, warum) und kein titel`);
      return h('div', { class: `hinweis hinweis--${art}` }, h('strong', { class: 'hinweis__title' }, titel || HINWEIS_TITEL[art]), ohneLeerraum(kinder));
    },

    Abschnitt({ id, nr, titel, zusatz, kopf, kinder }) {
      const hid = kopf || 'h-' + id;
      return h('section', { class: 'k-section', id, 'data-section': id, 'aria-labelledby': hid },
        h('h2', { class: 'k-section__title', id: hid }, h('span', { class: 'k-section__num', 'aria-hidden': 'true' }, String(nr)), ' ' + titel,
          zusatz ? [' ', h('span', { class: 'k-muted' }, zusatz)] : null),
        alsKarten(kinder, true));
    },

    /* Programmablaufplan als Bild, beim Build gezeichnet (site/assets/js/pap-engine.js). Der Ablauf steht
       als ```text darin, eine Zeile je Symbol: „Eingabe: …“ und „Ausgabe: …“ werden Parallelogramme,
       alles andere ein Rechteck; Start und Ende kommen von selbst. Die Seite braucht v05.css. */
    Plan({ titel, kinder }) {
      const block = ohneLeerraum(kinder).find((x) => istElement(x, 'pre'));
      if (!block || !titel) throw new Error('<Plan titel="…">: erwartet den Ablauf als ```text, eine Zeile je Symbol');
      const K = papEngine();
      const spec = planSpec(K, textVon(block));
      return roh(K.figure(spec, { label: 'Programmablaufplan: ' + titel, minw: 0.85 }));
    },

    /* ── Seitenrahmen ─────────────────────────────────────────── */
    /* Lerneinheit: Inhaltsverzeichnis aus den Abschnitten, Fortschritt, Weg ins Labor, <main> */
    Lerneinheit({ nr, name, labor, kinder }) {
      const k = ohneLeerraum(kinder);
      const abschnitte = k.filter((x) => hatKlasse(x, 'k-section') && x.attrs['data-section']);
      if (!abschnitte.length) throw new Error('<Lerneinheit>: kein <Abschnitt> gefunden');
      const eintrag = (s) => {
        const h2 = s.kinder.find((x) => istElement(x, 'h2'));
        return h('li', null, h('a', { href: '#' + s.attrs.id }, h('span', { class: 'k-toc__n' }, textVon(h2.kinder[0])), String(h2.kinder[1]).trim()));
      };
      return h('div', { class: 'l-page' },
        h('nav', { class: 'k-toc', 'aria-label': 'Inhalt dieser Seite' },
          h('p', { class: 'k-toc__title' }, 'Theorie ' + name),
          h('ol', { class: 'k-toc__list' }, abschnitte.map(eintrag)),
          h('div', { class: 'k-progress', 'data-progress-for': nr },
            h('span', { class: 'k-progress__bar' }, h('span', { class: 'k-progress__fill' })),
            h('span', { class: 'k-progress__text' }, `0 von ${abschnitte.length} Abschnitten`)),
          labor ? h('a', { class: 'k-toc__lab', href: labor }, 'Weiter zum Programmieren →') : null),
        h('main', { id: 'inhalt', class: 'l-content' }, k));
    },
    /* Seitenkopf: erster Absatz = Vorspann, Liste = Lernziele, weitere Absätze = kleiner Hinweis */
    Kopf({ marke, titel, kinder }) {
      const k = ohneLeerraum(kinder);
      const liste = k.find((x) => istElement(x, 'ul'));
      const absaetze = k.filter((x) => istElement(x, 'p'));
      return h('header', { class: 'k-title' },
        h('p', { class: 'k-title__label' }, String(marke).replace(/ · Lerneinheit$/, ' · Theorie')),
        h('h1', { id: 'h-titel' }, titel),
        absaetze[0] ? h('p', { class: 'k-title__lead' }, absaetze[0].kinder) : null,
        liste ? [h('p', { class: 'k-title__goals' }, 'Danach kannst du:'), h('ul', { class: 'k-title__list' }, liste.kinder)] : null,
        absaetze.slice(1).map((p) => h('p', { class: 'k-small k-muted' }, p.kinder)));
    },
    Weiter: ({ ziel, knopf = 'Weiter zum Programmieren →', kinder }) => h('section', { class: 'k-next', 'aria-labelledby': 'h-next' },
      h('h2', { id: 'h-next' }, 'Wie geht es weiter?'), ohneLeerraum(kinder), h('p', null, h('a', { class: 'k-btn', href: ziel }, knopf))),
    /* Ablaufplan für den Dozenten: nicht auf der Seite (index-bauen.mjs schreibt ihn nach api/daten/ablauf.json) */
    Dozent({ titel, kinder }) {
      if (dozent) dozent.push({ titel: String(titel || 'Ablaufplan'), html: zuHtml(ohneLeerraum(kinder)) });
      return null;
    },
    /* Erklärvideo mit Untertiteln und dem Ersatztext „Video folgt“ */
    Video({ name, id, titel: angabe, fehlt = 'Video folgt.', kinder }) {
      /* „Video“ steht schon als Art im Kopf; die Bildunterschrift erscheint nur, wenn sie mehr sagt als der Titel */
      const titel = String(angabe).replace(/^Erklärvideo:\s*/, '');
      const satz = textVon(kinder).replace(/Untertitel sind eingeschaltet \(Deutsch\)\.?/, '').trim().replace(/\.$/, '');
      const unterschrift = satz && ![angabe, titel].includes(satz) ? h('figcaption', null, ausgepackt(kinder)) : null;
      /* Gibt es die Datei beim Bauen noch nicht, steht nur der sichtbare Platzhalter da: ohne <video>, <source> und
         <track> fragt der Browser nichts an, es gibt keine 404 und keine Konsolenfehler. */
      if (!fs.existsSync(path.join(SITE, 'assets', 'video', `${name}.mp4`))) {
        return h('figure', { class: karte('video', 'k-video'), id, 'data-video': name }, kartenKopf('video', h('h3', null, titel)),
          h('div', { class: 'k-video__missing', role: 'img', 'aria-label': `${titel}: ${fehlt}` }, fehlt),
          unterschrift);
      }
      return h('figure', { class: karte('video', 'k-video'), id, 'data-video': name }, kartenKopf('video', h('h3', null, titel), 'mit Untertiteln'),
        h('video', { controls: true, preload: 'metadata', poster: `../assets/video/${name}-poster.png`, 'aria-label': titel },
          h('source', { src: `../assets/video/${name}.mp4`, type: 'video/mp4' }),
          h('track', { kind: 'subtitles', srclang: 'de', label: 'Deutsch', src: `../assets/video/${name}.vtt`, default: true }),
          'Dein Browser kann dieses Video nicht abspielen.'),
        h('div', { class: 'k-video__missing', hidden: true }, fehlt),
        unterschrift);
    },

    /* Seite „Programmieren“: Aufgabenliste (Überlagerung, ihr Knopf steht in der Kopfzeile), Stationen, Blättern */
    Labor({ name, zuhause, training, kinder }) {
      if (training !== undefined && training !== 'freiwillig') throw new Error(`<Labor>: training ist "freiwillig" oder fehlt, nicht "${training}"`);
      const k = ohneLeerraum(kinder);
      const stationen = k.filter((x) => hatKlasse(x, 'l-task'));
      /* Eine Liste: alle Stationen ohne teil; die ältere Form mit Gruppen gilt nur für ganze Termine */
      const liste = stationen.filter((x) => x.attrs['data-part'] === 'P');
      if (liste.length && liste.length !== stationen.length) throw new Error('<Labor>: Stationen ohne teil (eine Liste) und mit teil, <Extra>, <Knobel> oder <Roboterauftrag> nicht mischen');
      if (liste.length > AUFGABEN_MAX) throw new Error(`<Labor>: höchstens ${AUFGABEN_MAX} Aufgaben je Termin, gefunden ${liste.length}`);
      const frei = stationen.filter((x) => x.attrs['data-knobel']);
      const pflicht = stationen.filter((x) => !x.attrs['data-knobel']);
      if (pflicht.length < 2) throw new Error('<Labor>: mindestens zwei <Station> erwartet');
      if (frei.filter((x) => hatKlasse(x, 'l-task--knobel')).length > KNOBEL_MAX) throw new Error(`<Labor>: höchstens ${KNOBEL_MAX} <Knobel> je Termin`);
      const roboter = frei.filter((x) => x.attrs['data-gruppe'] === 'roboter');
      if (roboter.length > ROBOTER_MAX) throw new Error(`<Labor>: höchstens ${ROBOTER_MAX} <Roboterauftrag> je Termin, gefunden ${roboter.length}`);
      if (frei.length - roboter.length > EXTRA_MAX) throw new Error(`<Labor>: höchstens ${EXTRA_MAX} <Extra> je Termin (mit <Knobel>), gefunden ${frei.length - roboter.length}`);
      if (frei.slice(0, roboter.length).some((x) => x.attrs['data-gruppe'] !== 'roboter')) throw new Error('<Labor>: <Roboterauftrag> steht direkt nach den <Station>, vor <Extra> und <Knobel>');
      if (stationen.slice(pflicht.length).some((x) => !x.attrs['data-knobel'])) throw new Error('<Labor>: <Extra> und <Knobel> stehen als letzte Gruppe, nach allen <Station>');
      const doppelt = stationen.map((x) => x.attrs.id).filter((id, i, l) => l.indexOf(id) !== i);
      if (doppelt.length) throw new Error(`<Labor>: die Station id="${doppelt[0]}" kommt doppelt vor`);
      /* training="freiwillig": die Aufgaben in Teil B zählen nirgends mit (data-freiwillig an der Aufgabe) */
      if (training === 'freiwillig') stationen.filter((x) => x.attrs['data-part'] === 'B').forEach((x) => aufgabenIn(x.kinder).forEach((a) => { a.attrs['data-freiwillig'] = true; }));
      const zeichen = (n, text) => h('span', null, symbol(n), ' ' + text);
      return h('div', { class: 'lab', 'data-lab': true, 'data-zuhause': zuhause, 'data-training': training },
        h('nav', { class: 'lab__list', id: 'lab-liste', 'aria-label': 'Aufgabenliste' },
          h('div', { class: 'lab__listhead' },
            h('p', { class: 'lab__title' }, 'Aufgaben · ' + name),
            h('button', { type: 'button', class: 'lab__zu', 'data-lab-zu': true, 'aria-label': 'Aufgabenliste schließen' }, symbol('x'))),
          h('div', { class: 'a-progress', 'data-a-progress': true },
            h('span', { class: 'a-progress__bar' }, h('span', { class: 'a-progress__fill' })),
            h('span', { class: 'a-progress__text' }, '0 Aufgaben gelöst')),
          h('p', { class: 'lab__legend k-small k-muted' }, zeichen('circle', 'offen'), zeichen('half', 'begonnen'), zeichen('done', 'gelöst')),
          h('div', { 'data-lab-items': true })),
        h('main', { id: 'inhalt', class: 'lab__main', tabindex: '-1' },
          k,
          h('nav', { class: 'lab__pager', 'aria-label': 'Zwischen Aufgaben wechseln' },
            h('a', { class: 'k-btn k-btn--ghost', id: 'lab-prev', href: '#' + stationen[0].attrs.id }, '← Zurück'),
            h('a', { class: 'k-btn k-btn--ghost', id: 'lab-next', href: '#' + stationen[1].attrs.id }, 'Weiter →'))));
    },
    Werkzeugkasten: ({ kinder }) => h('div', { class: 'lab__toolbox', id: 'lab-toolbox' }, h('div', { class: 'a-syntax-list' }, ohneLeerraum(kinder))),
    Syntaxkarte({ id, nr, titel, kinder }) {
      const k = ohneLeerraum(kinder);
      k.forEach((x) => mitAusgabe(x, true));
      const pres = k.filter((x) => istElement(x, 'pre'));
      const lauf = pres.length === 1 && laufen(pres).length === 1;
      const zwei = k.length > 1 && pres.length === 1 && schmalerCode(k[0]);
      return h('article', { class: karte('merken', 'a-syntax') + (lauf ? ' k-karte--lauf' : '') + (zwei ? ' k-karte--zwei' : ''), 'aria-labelledby': id },
        kartenKopf('merken', h('h4', { id }, titel), 'Syntax-Karte ' + nr),
        zwei ? [k[0], h('div', { class: 'a-syntax__text' }, k.slice(1))] : k);
    },

    /* Aufgabe im Labor: art = trace | parsons | gap | code | run | klausur | pap-zeichnen; weitere Attribute wie geschrieben */
    Aufgabe({ art, id, titel, kinder, ...rest }) {
      const alle = ohneLeerraum(kinder);
      const code = alle.filter((x) => istElement(x, 'textarea') || (istElement(x, 'script') && x.attrs['data-role'] === 'solution')).map(textVon).join('\n');
      const termin = Number((/[\\/]v(\d+)$/.exec(String(ordner || '')) || [])[1]) || null;
      const k = alle.map((x) => (istElement(x, 'textarea') ? h('div', { class: 'a-editor' }, art === 'klausur' ? null : kursleiste(code, termin), x) : x));
      return h('div', { class: art === 'pap-zeichnen' ? 'a-task k-pap-aufgabe' : 'a-task', 'data-a': art, 'data-id': id, ...rest },
        titel ? h('div', { class: 'a-task__head' }, h('h3', { class: 'a-task__title' }, titel)) : null, k);
    },
    /* Liste mit Klasse: <Tipps> für gestufte Hinweise, <Schritte> für die Erklärung eines vorgerechneten Beispiels */
    Tipps({ kinder }) { const l = ohneLeerraum(kinder)[0]; if (!istElement(l, 'ol')) throw new Error('<Tipps>: erwartet eine nummerierte Liste'); return h('ol', { class: 'a-hints' }, l.kinder); },
    Schritte({ kinder }) { const l = ohneLeerraum(kinder)[0]; if (!istElement(l, 'ol')) throw new Error('<Schritte>: erwartet eine nummerierte Liste'); return h('ol', { class: 'a-explain' }, l.kinder); },
    /* Fehler finden: Beschreibung, Programm als ```text, danach die Auflösung. fehler="3 5" nennt die falschen Zeilen. */
    Fehlersuche({ titel, fehler, kinder }) {
      const k = ohneLeerraum(kinder);
      const i = k.findIndex((x) => istElement(x, 'pre'));
      const falsch = String(fehler || '').split(/[\s,]+/).filter(Boolean).map(Number);
      if (i < 0 || !falsch.length) throw new Error('<Fehlersuche>: erwartet das Programm als ```text und fehler="Zeilennummern"');
      const zeilen = textVon(k[i]).split('\n');
      if (falsch.some((n) => !(n >= 1 && n <= zeilen.length))) throw new Error('<Fehlersuche>: fehler nennt eine Zeile, die es nicht gibt');
      return h('div', { class: karte('uebung', 'k-mirror') },
        kartenKopf('uebung', h('h3', null, titel)), k.slice(0, i),
        h('ol', { class: 'k-codelines', 'aria-label': 'Programm, Zeilen anklickbar' },
          zeilen.map((z, n) => h('li', null, h('button', { type: 'button', class: 'k-line', 'data-bug': falsch.includes(n + 1) ? 'z' + (n + 1) : null }, z === '' ? ' ' : z)))),
        h('div', { class: 'k-mirror__task' },
          h('p', null, h('strong', null, falsch.length === 1 ? 'Welche Zeile ist falsch?' : `Welche ${falsch.length} Zeilen sind falsch?`), ' Klick sie an und prüfe dann.'),
          h('button', { type: 'button', class: 'k-btn', 'data-mirror-check': true }, 'Prüfen'),
          h('p', { class: 'k-verdict', role: 'status', hidden: true }),
          h('div', { 'data-mirror-after': true, hidden: true }, k.slice(i + 1))));
    },

    Station({ id, titel, teil, art, sterne = '', min = '', extra = '', kinder, ...rest }) {
      if (teil === undefined) {
        const wo = `<Station id="${id}">`;
        if (art !== undefined || min !== '' || extra !== '') throw new Error(`${wo}: art, min und extra gibt es in der einen Liste nicht`);
        if (!['1', '2', '3', '4'].includes(String(sterne))) throw new Error(`${wo}: sterne ist 1 bis 4`);
        const aufgaben = aufgabenIn(kinder).filter(zaehlt);
        if (aufgaben.length !== 1) throw new Error(`${wo}: erwartet genau eine <Aufgabe>, gefunden ${aufgaben.length}`);
        const k = ohneLeerraum(kinder);
        if (k.filter((x) => hatKlasse(x, 'k-kurz')).length > 1) throw new Error(`${wo}: höchstens eine Erklärung (<Kurz>) je Aufgabe`);
        return h('section', { class: 'l-task', id, 'data-title': titel, 'data-part': 'P', 'data-stars': sterne, 'aria-labelledby': 'h-' + id, hidden: true, ...rest },
          stationsKopf(id, titel), alsKarten(k.map((x) => (hatKlasse(x, 'k-video') ? videoZu(x) : x)), false));
      }
      if (!['A', 'B'].includes(teil)) throw new Error(`<Station id="${id}">: teil ist A oder B (Freiwilliges steht in <Extra>), nicht "${teil}"`);
      if (art !== undefined && !ARTEN.includes(art)) throw new Error(`<Station id="${id}">: art ist ${ARTEN.join(', ')} oder fehlt, nicht "${art}"`);
      const falsch = aufgabenIn(kinder).find((a) => KNOBEL_AUFGABE.test(a.attrs['data-id']));
      if (falsch) throw new Error(`<Station id="${id}">: die Aufgabenkennung "${falsch.attrs['data-id']}" ist für Knobelaufgaben reserviert (<Knobel>)`);
      /* „Vertiefung“ erscheint in der Oberfläche nicht mehr (ältere Seiten behalten die Angabe in der Quelle) */
      return h('section', { class: 'l-task', id, 'data-title': titel, 'data-part': teil, 'data-art': art, 'data-stars': sterne, 'data-min': min, 'data-extra': extra === 'Vertiefung' ? '' : extra, 'aria-labelledby': 'h-' + id, hidden: true, ...rest },
        stationsKopf(id, titel), alsKarten(kinder, art === 'lernen'));
    },

    /* „Kurz erklärt“: der neue Stoff einer Aufgabe, zugeklappt. Syntaxkarten und Beispiele darin werden zu Karten. */
    Kurz({ titel, kinder }) {
      if (!titel) throw new Error('<Kurz>: titel fehlt');
      return klappe('Kurz erklärt: ' + titel, alsKarten(kinder, false), { class: 'k-kurz' });
    },

    /* Zielbild einer 3D-Aufgabe: so sieht das Ergebnis aus. Datei: site/assets/img/3d/<datei>.webp (skripte/zielbilder.mjs) */
    Zielbild({ datei: name, titel = 'So soll es aussehen', alt }) {
      if (!alt) throw new Error(`<Zielbild datei="${name}">: alt fehlt`);
      if (!/^v\d\d-[a-z0-9-]+$/.test(String(name)) || !fs.existsSync(path.join(SITE, 'assets', 'img', '3d', `${name}.webp`))) throw new Error(`<Zielbild datei="${name}">: Bild fehlt (node skripte/zielbilder.mjs ${name})`);
      return h('figure', { class: 'l-ziel' }, h('figcaption', null, titel), h('img', { src: `../assets/img/3d/${name}.webp`, width: '520', height: '320', alt }));
    },

    /* Übung auf der Theorieseite: zählt zum Fortschritt, enthält genau eine <Aufgabe> */
    Uebung({ id, titel, teil, sterne, kinder }) {
      if (!/^u-[a-z0-9-]+$/.test(String(id || ''))) throw new Error(`<Uebung id="${id}">: die Kennung beginnt mit u-`);
      if (!titel) throw new Error(`<Uebung id="${id}">: titel fehlt`);
      if (!['A', 'B'].includes(teil)) throw new Error(`<Uebung id="${id}">: teil ist A oder B, nicht "${teil}"`);
      const aufgaben = aufgabenIn(kinder);
      if (aufgaben.length !== 1) throw new Error(`<Uebung id="${id}">: erwartet genau eine <Aufgabe>, gefunden ${aufgaben.length}`);
      return h('section', { class: karte('uebung', 'k-uebung'), id, 'data-title': titel, 'data-part': teil, 'data-stars': sterne, 'aria-labelledby': 'h-' + id },
        kartenKopf('uebung', h('h3', { class: 'k-uebung__title', id: 'h-' + id }, titel), [sterneBild(sterne), offen()]), ohneLeerraum(kinder));
    },

    /* Freiwillige Station am Ende der Liste; technisch wie <Knobel> (data-knobel: zählt nirgends), Kennung der Aufgabe frei */
    Extra({ id, titel, sterne = '', kinder }) {
      if (!id || !titel) throw new Error(`<Extra id="${id}">: id und titel sind Pflicht`);
      const aufgaben = aufgabenIn(kinder);
      if (aufgaben.length !== 1) throw new Error(`<Extra id="${id}">: erwartet genau eine <Aufgabe>, gefunden ${aufgaben.length}`);
      aufgaben[0].attrs['data-knobel'] = true;
      return h('section', { class: 'l-task l-task--extra', id, 'data-title': titel, 'data-part': 'K', 'data-knobel': true, 'data-stars': sterne, 'aria-labelledby': 'h-' + id, hidden: true },
        stationsKopf(id, titel), h('p', { class: 'l-task__knobel' }, EXTRA_SATZ), ohneLeerraum(kinder));
    },

    /* Roboterauftrag: freiwillige Programmieraufgabe in der Roboterwelt, eigene Gruppe in der Liste. Zählt nirgends (data-knobel). */
    Roboterauftrag({ id, titel, sterne, kinder }) {
      const nr = /^roboter-([1-9])$/.exec(id || '');
      if (!nr || !titel) throw new Error(`<Roboterauftrag id="${id}">: erwartet id="roboter-1" … und titel`);
      if (!['3', '4'].includes(String(sterne))) throw new Error(`<Roboterauftrag id="${id}">: sterne ist 3 oder 4`);
      const aufgaben = aufgabenIn(kinder);
      if (aufgaben.length !== 1 || aufgaben[0].attrs['data-id'] !== 'rw-' + nr[1] || aufgaben[0].attrs['data-a'] !== 'code') throw new Error(`<Roboterauftrag id="${id}">: erwartet genau eine <Aufgabe art="code" id="rw-${nr[1]}">`);
      aufgaben[0].attrs['data-knobel'] = true;
      return h('section', { class: 'l-task l-task--extra', id, 'data-title': titel, 'data-part': 'K', 'data-gruppe': 'roboter', 'data-knobel': true, 'data-stars': sterne, 'aria-labelledby': 'h-' + id, hidden: true },
        stationsKopf(id, titel), h('p', { class: 'l-task__knobel' }, ROBOTER_SATZ), ohneLeerraum(kinder));
    },

    /* Knobelaufgabe: eine freiwillige Station, ganz am Ende des Labors. id="kn-1" oder "kn-2"; darin genau eine
       <Aufgabe id="k-1" bzw. "k-2" …>. Der Baustein setzt data-knobel an Station und Aufgabe (damit zählt sie nirgends
       mit), schreibt die Kennzeichnung und den festen Einleitungssatz und lässt Sterne und Minuten weg. */
    Knobel({ id, titel, kinder, ...rest }) {
      const nr = /^kn-([1-9])$/.exec(String(id || ''));
      if (!nr) throw new Error(`<Knobel id="${id}">: erwartet id="kn-1" oder "kn-2"`);
      if (!titel) throw new Error(`<Knobel id="${id}">: titel fehlt`);
      if ('teil' in rest || 'sterne' in rest || 'min' in rest || 'extra' in rest) throw new Error(`<Knobel id="${id}">: teil, sterne, min und extra gibt es bei Knobelaufgaben nicht`);
      const aufgaben = aufgabenIn(kinder);
      if (aufgaben.length !== 1) throw new Error(`<Knobel id="${id}">: erwartet genau eine <Aufgabe id="k-${nr[1]}">, gefunden ${aufgaben.length}`);
      if (aufgaben[0].attrs['data-id'] !== 'k-' + nr[1]) throw new Error(`<Knobel id="${id}">: die Aufgabe heißt "${aufgaben[0].attrs['data-id']}", erwartet "k-${nr[1]}"`);
      if (aufgaben[0].attrs['data-count'] !== undefined) throw new Error(`<Knobel id="${id}">: data-count ist hier nicht nötig (Knobelaufgaben zählen ohnehin nicht)`);
      aufgaben[0].attrs['data-knobel'] = true;
      return h('section', { class: 'l-task l-task--knobel', id, 'data-title': titel, 'data-part': 'K', 'data-knobel': true, 'aria-labelledby': 'h-' + id, hidden: true, ...rest },
        stationsKopf(id, titel), h('p', { class: 'l-task__knobel' }, KNOBEL_SATZ), ohneLeerraum(kinder));
    },

    /* Frage, Liste der Antworten ([x] = richtig), danach die Auflösung */
    Vorhersage({ kinder }) {
      const k = ohneLeerraum(kinder);
      const liste = k.findIndex((x) => istElement(x, 'ul'));
      if (liste !== 1 || !istElement(k[0], 'p')) throw new Error('<Vorhersage>: erwartet einen Absatz (Frage), dann eine Liste der Antworten, dann die Auflösung');
      const knoepfe = ohneLeerraum(k[liste].kinder).map((li) => { const a = auswahl(li); return h('button', { type: 'button', 'data-correct': a.richtig }, a.kinder); });
      if (!knoepfe.some((b) => b.attrs['data-correct'])) throw new Error('<Vorhersage>: keine Antwort ist mit [x] als richtig markiert');
      return h('div', { class: 'k-predict' },
        h('p', { class: 'k-predict__q' }, k[0].kinder),
        h('div', { class: 'k-predict__opts' }, knoepfe),
        h('div', { class: 'k-predict__result' }),
        h('div', { class: 'k-predict__expl', hidden: true }, ausgepackt(k.slice(liste + 1))));
    },

    Quiz: ({ id, titel, kinder }) => h('div', { class: 'k-quiz', 'data-quiz': id, 'data-titel': titel }, ohneLeerraum(kinder), h('div', { class: 'k-score', 'data-score': true, 'aria-live': 'polite' })),
    Erklaerung: TEIL('erklaerung'),
    Frage({ id, typ, punkte, titel, antwort, tol, kinder, ...rest }) {
      const k = ohneLeerraum(kinder);
      const erkl = k.find((x) => istTeil(x, 'erklaerung'));
      const optionen = k.find((x) => istElement(x, 'ul'));
      const text = k.filter((x) => x !== erkl && x !== optionen);
      const p = Number(punkte);
      return h('div', { class: karte('frage', 'k-q'), 'data-type': typ, 'data-points': String(punkte), 'data-id': id, 'data-answer': antwort, 'data-tol': tol, ...rest },
        kartenKopf('frage', h('span', { class: 'k-q__title' }, titel), h('span', { class: 'k-q__pts' }, p === 1 ? '1 Punkt' : `${punkte} Punkte`), 'k-q__head'),
        h('div', { class: 'k-q__text' }, ohneAbsaetze(text)),
        optionen ? h('ul', { class: 'k-q__options' }, ohneLeerraum(optionen.kinder).map((li) => { const a = auswahl(li); return h('li', { 'data-correct': a.richtig }, a.kinder); })) : null,
        erkl ? h('div', { class: 'k-q__expl' }, ausgepackt(erkl.kinder)) : null);
    },

    Ohne: TEIL('ohne'),
    Explorable({ name, titel, kinder, ...rest }) {
      const k = ohneLeerraum(kinder);
      const ohne = k.find((x) => istTeil(x, 'ohne'));
      const einleitung = k.filter((x) => x !== ohne);
      if (einleitung.length > 1 || (einleitung[0] && !istElement(einleitung[0], 'p'))) throw new Error('<Explorable>: erwartet höchstens einen Absatz als Einleitung und <Ohne>');
      return h('div', { class: karte('ausprobieren', 'k-explorable') },
        kartenKopf('ausprobieren', h('h3', null, titel)),
        einleitung[0] ? h('p', { class: 'k-explorable__lead' }, einleitung[0].kinder) : null,
        h('div', { 'data-explorable': name, ...rest }),
        ohne ? h('noscript', null, ohneLeerraum(ohne.kinder)) : null);
    },

    /* Roboter im Lager: Die Welten stehen als Text in der Seite, roboter.js zeichnet sie schon vor dem ersten Lauf */
    Roboter({ welt }) {
      const namen = String(welt || '').split(/[\s,]+/).filter(Boolean);
      if (!namen.length) throw new Error('<Roboter welt="…">: mindestens eine Weltdatei');
      const welten = namen.map((name) => {
        const text = lies(name).replace(/^\n+|\s+$/g, '');
        try { return { text, ...lagerLesen(text) }; } catch (e) { throw new Error(`<Roboter> ${name}: ${e.message}`); }
      });
      const spalten = Math.max(...welten.map((w) => w.spalten));
      const zeilen = Math.max(spalten / 2.4, ...welten.map((w) => w.zeilen));
      return [
        h('link', { rel: 'stylesheet', href: '../assets/css/roboter.css' }),
        h('script', { src: '../assets/js/roboter.js' }),
        h('div', { class: 'k-roboter', 'data-roboter': true, style: `--kr-sp:${spalten};--kr-ze:${zeilen}` },
          welten.map((w) => h('script', { type: 'text/plain', 'data-role': 'welt' }, '\n' + w.text + '\n'))),
      ];
    },

    Python: ({ rolle, datei: name }) => h('script', { type: 'text/x-python', 'data-role': rolle }, '\n' + lies(name).replace(/\s+$/, '') + '\n'),
    Editor: ({ datei: name, kinder, ...rest }) => h('textarea', { class: 'py-editor', ...rest }, name ? ohneEndzeile(lies(name)) : null),
    Daten: ({ datei: name, rolle }) => h('script', { type: 'application/json', 'data-role': rolle }, lies(name).trim()),

    Html({ kinder }) {
      if (kinder.length !== 1 || typeof kinder[0] !== 'string') throw new Error('<Html>: erwartet genau einen Text in {`…`}');
      return roh(kinder[0]);
    },
  };
}

export { hatKlasse };
