/* =============================================================
   index-bauen.mjs – Daten aus kurs.yaml und den site/-Seiten (Vertrag, Abschnitt 3)
     dist/app/daten/kurs.json     Plan (22 Termine, Einheiten) und Lektionen mit Abschnitten und Aufgaben
     dist/app/daten/suche.json    Lektionen, Abschnitte, Aufgaben, Bibliothek, Glossar
     dist/app/daten/glossar.json  alle abbr.k-begriff[data-erklaerung], je Begriff die erste Lektion
     api/daten/aufgaben.json      Aufgabentexte und Musterlösungen für den Tutor (nicht öffentlich!)
                                  und die Kursstruktur (Feld kurs) für das Gruppenbild der Dozierenden
     api/daten/ablauf.json        Ablaufpläne (<Dozent>) je Lektion, nur für den Dozenten (nicht öffentlich!)
   Parser (node-html-parser) nur zum Lesen; Inhalte werden hier nicht neu geschrieben.
   ============================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
import { SITE, DIST, API_DATEN } from '../src/lib/pfade.mjs';
import { ladeKurs } from '../src/lib/kurs.mjs';
import { alleSeiten, seitenHtml } from '../src/lib/quelle.mjs';
import { ladeMdx } from '../src/lib/mdx/inhalte.mjs';

const leer = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const kuerzen = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + ' …' : s);
const zahl = (s) => (/^\d+$/.test(String(s || '')) ? parseInt(s, 10) : null);

function lies(rel) { return parse(seitenHtml(rel), { comment: false, blockTextElements: { script: true, style: true, pre: true, textarea: true } }); }

/* Klartext eines Elements ohne Skripte, Editoren und Steuerknöpfe */
function klartext(el) {
  if (!el) return '';
  const k = parse(el.toString(), { blockTextElements: { script: true, style: true, pre: true, textarea: true } });
  k.querySelectorAll('script, style, button, .a-hints, textarea').forEach((n) => n.remove());
  return leer(k.textContent);
}

function schreibe(datei, daten) {
  fs.mkdirSync(path.dirname(datei), { recursive: true });
  fs.writeFileSync(datei, JSON.stringify(daten) + '\n');
}

/* ── Glossar: eine Quelle für glossar.json, suche.json und glossar.astro ─────────────
   Sammlung: alle abbr.k-begriff[data-erklaerung] in Kursreihenfolge (je Termin Lerneinheit vor
   Labor), danach die übrigen Seiten; je Begriff (ohne Groß/Klein) gilt die erste Fundstelle.
   Singular/Plural-Dubletten (Datei/Dateien, Argument/Argumente) werden zusammengeführt, wenn die
   eine Form die andere plus Endung -e, -n, -en, -s oder -es ist (außer NIE_ZUSAMMEN: gleiche
   Schreibweise, andere Bedeutung). Es bleibt die kürzere Form mit der Erklärung der früheren
   Fundstelle; die anderen Formen stehen in `formen` und behalten ihren Anker in `aliase`. */
const ENDUNGEN = ['e', 'n', 'en', 's', 'es'];
const NIE_ZUSAMMEN = new Set(['schlüssel']);   /* Schlüssel (dict) und Schlüsseln (Kryptografie) */
export const glossarSlug = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'begriff';

export function glossarSammler() {
  const sammlung = new Map();
  let nr = 0;
  return {
    sammle(dom, rel, lektion) {
      dom.querySelectorAll('abbr.k-begriff[data-erklaerung]').forEach((a) => {
        const begriff = leer(a.textContent);
        if (!begriff) return;
        const k = begriff.toLowerCase();
        if (sammlung.has(k)) return;
        sammlung.set(k, { begriff, erklaerung: leer(a.getAttribute('data-erklaerung')), lektion, url: rel, _nr: nr++ });
      });
    },
    liste() {
      /* Dubletten: Grundform suchen (kürzeste Form, von der die anderen per Endung abgeleitet sind) */
      const grund = new Map();
      for (const k of sammlung.keys()) {
        let g = k;
        for (const e of ENDUNGEN) {
          const kurz = k.slice(0, -e.length);
          if (k.endsWith(e) && kurz.length >= 3 && sammlung.has(kurz) && !NIE_ZUSAMMEN.has(kurz) && kurz.length < g.length) g = kurz;
        }
        grund.set(k, g);
      }
      const gruppen = new Map();
      for (const [k, g] of grund) { if (!gruppen.has(g)) gruppen.set(g, []); gruppen.get(g).push(sammlung.get(k)); }
      const vergeben = new Set();
      const id = (b) => { let x = 'g-' + glossarSlug(b), i = 2; while (vergeben.has(x)) x = 'g-' + glossarSlug(b) + '-' + i++; vergeben.add(x); return x; };
      return [...gruppen.entries()].map(([g, formen]) => {
        formen.sort((a, b) => a._nr - b._nr);
        const erste = formen[0], haupt = sammlung.get(g);
        return { begriff: haupt.begriff, erklaerung: erste.erklaerung, lektion: erste.lektion, url: erste.url, formen: formen.filter((f) => f !== haupt).map((f) => f.begriff) };
      }).sort((a, b) => a.begriff.localeCompare(b.begriff, 'de')).map((g) => ({ id: id(g.begriff), ...g }))
        .map((g) => ({ ...g, aliase: g.formen.map((f) => 'g-' + glossarSlug(f)).filter((a) => !vergeben.has(a) && vergeben.add(a)) }))
        .map(({ formen, aliase, ...g }) => (formen.length ? { ...g, formen, aliase } : g));
    },
  };
}

/* Glossar ohne den übrigen Index (für glossar.astro, das beim Astro-Build vor index-bauen läuft) */
export function sammleGlossar() {
  const termine = ladeKurs().lektionen.filter((l) => l.aktiv);
  const g = glossarSammler();
  for (const t of termine) {
    g.sammle(lies(`lektionen/${t.lerneinheit}`), `lektionen/${t.lerneinheit}`, t.nr);
    if (t.labor) g.sammle(lies(`lektionen/${t.labor}`), `lektionen/${t.labor}`, t.nr);
  }
  for (const rel of alleSeiten().filter((r) => !r.startsWith('lektionen/'))) g.sammle(lies(rel), rel, null);
  return g.liste();
}

/* Eine Station (section.l-task) oder Übung der Theorieseite (section.k-uebung) -> Eintrag für kurs.json. Freiwilliges
   (data-knobel, <Knobel> und <Extra>): pruefbar bleibt leer, die Kennungen stehen in knobel, Minuten entfallen (Sterne
   nur bei <Extra>). Dadurch zählt keine Stelle sie mit (Fortschritt, Heute, Lernpfad, Kursübersicht der Dozierenden),
   denn alle lesen nur pruefbar. ids = alle Kennungen (für den Tutor). */
export function stationDaten(s, seite = 'programmieren') {
  const knobel = s.hasAttribute('data-knobel');
  const ids = s.querySelectorAll('[data-a][data-id]').filter((n) => n.getAttribute('data-count') !== '0').map((n) => n.getAttribute('data-id'));
  const a = {
    id: s.getAttribute('id'), titel: leer(s.getAttribute('data-title')), seite, teil: s.getAttribute('data-part') || null,
    art: s.getAttribute('data-art') || null,
    sterne: zahl(s.getAttribute('data-stars')), minuten: knobel ? null : zahl(s.getAttribute('data-min')),
    extra: leer(s.getAttribute('data-extra')) || null, pruefbar: knobel ? [] : ids, ...(knobel ? { knobel: ids } : {}),
    ...(s.getAttribute('data-gruppe') ? { gruppe: s.getAttribute('data-gruppe') } : {}),
  };
  return { a, ids, knobel };
}

/* Kennung einer „Fehler finden“-Aufgabe, wie sie assets/js/kurs.js (initMirror) aus dem Inhalt bildet; der Hash ist
   KursSpeicher.hash aus assets/js/speicher.js. */
function kurzHash(t) {
  let a = 5381, b = 52711;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = ((a * 33) ^ c) >>> 0; b = ((b * 31 + c) ^ (b >>> 7)) >>> 0; }
  return a.toString(36) + b.toString(36);
}
export function fehlersuchen(dom, ort) {
  return (dom ? dom.querySelectorAll('.k-mirror') : []).map((m) => {
    const kopf = m.querySelector('h3'), zeilen = m.querySelectorAll('.k-line');
    const text = (kopf ? kopf.textContent : '') + '\n' + zeilen.map((l) => l.textContent).join('\n') + '\n' + zeilen.map((l) => l.getAttribute('data-bug') || '').join(',');
    const s = ort === 'labor' ? m.closest('section.l-task') : null;
    const teil = ort === 'lerneinheit' ? 'L' : (s && s.getAttribute('data-part')) || 'A';
    return { id: 'fehler.' + kurzHash(text), titel: 'Fehler finden: ' + leer(kopf?.textContent), teil, ...(s ? { anker: s.getAttribute('id') } : {}) };
  });
}

/* Quizze eines Termins: Kennung, Seite und Titel (ohne Angabe: Auftakt oder „Prüf dich: <Seite>“) */
const SEITENNAME = { theorie: 'Theorie', programmieren: 'Programmieren' };
export function quizListe(theorie, programmieren) {
  return [[theorie, 'theorie'], [programmieren, 'programmieren']].flatMap(([dom, seite]) => (dom ? dom.querySelectorAll('.k-quiz[data-quiz]') : []).map((q) => {
    const id = q.getAttribute('data-quiz');
    return { id, seite, titel: leer(q.getAttribute('data-titel')) || (/-auftakt$/.test(id) ? 'Auftakt' : `Prüf dich: ${SEITENNAME[seite]}`) };
  }));
}

/* Die Ablaufpläne einer Lektion (beide Seiten) als ein HTML. Verweise gelten in lektionen/, gelesen werden sie an der
   Wurzel (dozent.html): umschreiben. */
export function ablaufHtml(bloecke) {
  const anWurzel = (html) => html.replace(/(\b(?:href|src)=")(?:\.\.\/)+/g, '$1').replace(/(\bhref=")(?=[a-z0-9-]+\.html)/g, (m) => m + 'lektionen/');
  if (!bloecke.length) return null;
  const html = bloecke.length > 1 ? bloecke.map((b) => `<h3>${b.titel.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</h3>${b.html}`).join('') : bloecke[0].html;
  return { titel: bloecke[0].titel, html: anWurzel(html) };
}

/* Fragetexte des Selbstchecks {Kennung der Akte: Text}, in der Reihenfolge der Seite */
export function quizFragen(...seiten) {
  const fragen = {};
  for (const dom of seiten) {
    for (const quiz of dom ? dom.querySelectorAll('.k-quiz') : []) {
      for (const q of quiz.querySelectorAll('.k-q[data-id]')) {
        /* Codeblöcke stehen als Rohtext im <pre>: Tags weg, Entitäten auflösen */
        const titel = leer(klartext(q.querySelector('.k-q__text')).replace(/<\/?(pre|code|span)\b[^>]*>/g, ' ')
          .replace(/&(lt|gt|quot|#39|#x27|amp);/g, (_, e) => ({ lt: '<', gt: '>', quot: '"', amp: '&' })[e] || "'"));
        if (titel) fragen[`quiz.${quiz.getAttribute('data-quiz') || 'quiz'}.${q.getAttribute('data-id')}`] = kuerzen(titel, 80);
      }
    }
  }
  return fragen;
}

/* Prüfbare Aufgaben außerhalb der gezählten Stationen (Lerneinheit, Knobelaufgaben, data-count="0"): Auch an ihnen kann
   „Ich hänge“ gedrückt werden (app/protokoll.js, dieselbe Liste der Arten), darum braucht die Dozentenansicht Titel und Ort. */
const PRUEFARTEN = ['code', 'klausur', 'gap', 'trace', 'parsons', 'pap-zeichnen'];
export function weitereAufgaben(le, lab, stationen) {
  const gezaehlt = new Set(stationen.flatMap((s) => s.pruefbar));
  const liste = [];
  const sammle = (dom, ort) => dom && dom.querySelectorAll('[data-a][data-id]').forEach((n) => {
    const id = n.getAttribute('data-id');
    if (!PRUEFARTEN.includes(n.getAttribute('data-a')) || gezaehlt.has(id)) return;
    const s = ort === 'labor' ? n.closest('section.l-task') : null;
    const titel = leer(n.querySelector('.a-task__title')?.textContent) || leer(n.getAttribute('data-title')) || (s && leer(s.getAttribute('data-title'))) || id;
    const teil = ort === 'lerneinheit' ? 'L' : s && s.hasAttribute('data-knobel') ? 'K' : (s && s.getAttribute('data-part')) || 'A';
    gezaehlt.add(id);
    liste.push({ id, titel, teil, ...(s ? { anker: s.getAttribute('id') } : {}) });
  });
  sammle(le, 'lerneinheit');
  liste.push(...fehlersuchen(le, 'lerneinheit'));
  sammle(lab, 'labor');
  liste.push(...fehlersuchen(lab, 'labor'));
  return liste;
}

export default function indexBauen() {
  const { semester, einheiten, termine: plan, lektionen: termine } = ladeKurs();
  const suche = [];
  const glossar = glossarSammler();
  const aufgabenApi = [];
  const kursApi = [];
  const ablauf = {};
  const erlaubtBis = [];

  const begriffe = (dom, rel, lektion) => glossar.sammle(dom, rel, lektion);

  const kursTermine = termine.map((t) => {
    erlaubtBis.push(...t.python);
    const erlaubt = [...erlaubtBis];
    const le = lies(`lektionen/${t.lerneinheit}`);
    const abschnitte = le.querySelectorAll('.k-section[data-section]').map((s) => {
      const h = s.querySelector('h2');
      const titel = h ? leer(h.textContent.replace(/^\s*\d+\s*/, '')) : s.getAttribute('data-section');
      return { id: s.getAttribute('data-section'), anker: s.getAttribute('id') || null, titel };
    });
    const leUrl = `lektionen/${t.lerneinheit}`;
    if (t.aktiv) suche.push({ typ: 'lektion', titel: `${t.terminLang} · ${t.kurz}`, text: t.hook, url: leUrl, lektion: t.nr });
    abschnitte.forEach((a) => { if (a.anker && t.aktiv) suche.push({ typ: 'abschnitt', titel: a.titel, text: `${t.terminLang} · ${t.kurz}`, url: `${leUrl}#${a.anker}`, lektion: t.nr }); });
    if (t.aktiv) begriffe(le, leUrl, t.nr);

    /* Aufgaben der Lerneinheit mit Musterlösung (z. B. Code im Selbstcheck) nur für den Tutor */
    le.querySelectorAll('[data-a][data-id]').forEach((a) => {
      const sol = a.querySelectorAll('script[data-role="solution"]').map((s) => s.textContent.replace(/^\n+|\s+$/g, ''));
      if (!sol.length) return;
      aufgabenApi.push({ lektion: t.nr, seite: 'lerneinheit', id: a.getAttribute('data-id'), ids: [a.getAttribute('data-id')], titel: kuerzen(klartext(a.querySelector('.a-task__text, .k-q__text')) || a.getAttribute('data-id'), 120), text: klartext(a.querySelector('.a-task__text') || a), loesung: sol.join('\n\n'), erlaubt });
    });

    /* Aufgaben beider Seiten in Lesereihenfolge, Theorie zuerst */
    const suchOrt = (a) => `${t.terminLang} ${SEITENNAME[a.seite]}${a.gruppe === 'roboter' ? ' · Roboterwelt' : a.knobel ? ' · Extra' : a.teil === 'B' ? ' · Zu Hause' : ''}`;
    const sucheAufgabe = (a, url) => { if (t.aktiv) suche.push({ typ: 'aufgabe', titel: a.titel, text: suchOrt(a), url: `${url}#${a.id}`, lektion: t.nr }); };
    const aufgaben = le.querySelectorAll('section.k-uebung').map((s) => {
      const { a } = stationDaten(s, 'theorie');
      sucheAufgabe(a, leUrl);
      return a;
    });
    let lab = null;
    if (t.labor) {
      lab = lies(`lektionen/${t.labor}`);
      const labUrl = `lektionen/${t.labor}`;
      if (t.aktiv) begriffe(lab, labUrl, t.nr);
      aufgaben.push(...lab.querySelectorAll('section.l-task').map((s) => {
        const { a, ids } = stationDaten(s);
        sucheAufgabe(a, labUrl);
        const sol = s.querySelectorAll('script[data-role="solution"]').map((x) => x.textContent.replace(/^\n+|\s+$/g, ''));
        if (sol.length) {
          const text = [klartext(s.querySelector('.l-task__intro')), ...s.querySelectorAll('.a-task__text').map(klartext)].filter(Boolean).join('\n\n');
          aufgabenApi.push({ lektion: t.nr, seite: 'labor', id: a.id, ids, titel: a.titel, text, loesung: sol.join('\n\n'), erlaubt });
        }
        return a;
      }));
    }
    const plan = ablaufHtml([t.lerneinheit, t.labor].filter(Boolean).flatMap((d) => ladeMdx(`lektionen/${d}`)?.dozent || []));
    if (plan) ablauf[t.nr] = plan;
    /* Kursstruktur für das Gruppenbild der Dozierenden (api/src/lib/kursstruktur.js) */
    const quizze = quizListe(le, lab);
    const quiz = quizze.length ? quizze[0].id : null;
    if (t.aktiv) kursApi.push({ nr: t.nr, freigabe: t.freigabe || null, quiz, quizze, abschnitte: abschnitte.map((a) => a.id), stationen: aufgaben.map((a) => ({ id: a.id, seite: a.seite, teil: a.teil, art: a.art, pruefbar: a.pruefbar, ...(a.knobel ? { knobel: true } : {}) })) });
    return {
      nr: t.nr, terminNr: t.terminNr, terminLang: t.terminLang, terminKurz: t.terminKurz, aktiv: t.aktiv, titel: t.titel, kurz: t.kurz, hook: t.hook, python: t.python, semester: t.semester, freigabe: t.freigabe,
      lerneinheit: leUrl, labor: t.labor ? `lektionen/${t.labor}` : null, notebook: t.notebook ? `notebooks/${t.notebook}` : null,
      abschnitte, aufgaben, quiz, quizze, weitere: weitereAufgaben(le, lab, aufgaben), fragen: quizFragen(le, lab),
    };
  });

  /* Übrige Seiten: Begriffe ohne Lektion */
  for (const rel of alleSeiten().filter((r) => !r.startsWith('lektionen/'))) begriffe(lies(rel), rel, null);

  /* Bibliothek */
  const bib = JSON.parse(fs.readFileSync(path.join(SITE, 'assets/data/bibliothek.json'), 'utf8'));
  /* Gehört ein Eintrag zu einem Entwurf (aktiv: false), nennt die Suche den Termin noch nicht: bis zur Freischaltung steht dort „einem späteren Termin“ */
  const entwurfsNr = new Set(ladeKurs().lektionen.filter((l) => !l.aktiv).map((l) => l.nr));
  for (const e of bib.eintraege || []) suche.push({ typ: 'bibliothek', titel: e.name, text: kuerzen(leer(e.kurz), 140), url: `bibliothek.html#${encodeURIComponent(e.id)}`, lektion: entwurfsNr.has(e.eingefuehrt) ? 'einem späteren Termin' : (e.eingefuehrt || null) });

  /* Kursbefehle: eigene Datei, in der Bibliothek stehen sie als kurs-<name> (editor.js, kursEintraege) */
  const kurs = JSON.parse(fs.readFileSync(path.join(SITE, 'assets/data/kursbefehle.json'), 'utf8'));
  for (const b of kurs.befehle) suche.push({ typ: 'bibliothek', titel: `${b.name}() (Kursbefehl)`, text: kuerzen(`${b.tut.charAt(0).toUpperCase()}${b.tut.slice(1)}. Nur auf dieser Lernplattform, nicht im normalen Python.`, 140), url: `bibliothek.html#kurs-${b.name}`, lektion: `V${String(b.ab).padStart(2, '0')}` });

  const glossarListe = glossar.liste();
  for (const g of glossarListe) suche.push({ typ: 'glossar', titel: g.begriff, text: (g.formen ? 'Auch: ' + g.formen.join(', ') + '. ' : '') + kuerzen(g.erklaerung, 140), url: `glossar.html#${g.id}`, lektion: g.lektion });

  const daten = path.join(DIST, 'app', 'daten');
  /* termine: die 22 Termine des Plans; lektionen: Seiten, die es gibt, mit Abschnitten und Aufgaben */
  /* abgeschaltete Lektionen (aktiv: false; zurzeit keine) stehen nur in den Tutor-Daten und als entwuerfe in kurs.json
     (Nummer und Adressen, damit Prüfskripte sie finden); Kursstruktur, Suche und Glossar kennen sie nicht.
     Der Plan nennt sie nicht: ein Termin mit Entwurf hat dort lektion: null. */
  const aktive = kursTermine.filter((t) => t.aktiv);
  const entwuerfe = kursTermine.filter((t) => !t.aktiv).map((t) => ({ nr: t.nr, lerneinheit: t.lerneinheit, labor: t.labor }));
  schreibe(path.join(daten, 'kurs.json'), { semester, einheiten, termine: plan.map(({ entwurf, ...t }) => t), lektionen: aktive.map(({ aktiv, ...t }) => t), entwuerfe });
  schreibe(path.join(daten, 'suche.json'), { eintraege: suche });
  schreibe(path.join(daten, 'glossar.json'), { begriffe: glossarListe });
  schreibe(path.join(API_DATEN, 'aufgaben.json'), { erstellt: new Date().toISOString(), aufgaben: aufgabenApi, kurs: kursApi, termine: Object.fromEntries(ladeKurs().lektionen.map((l) => [l.nr, l.terminLang])) });
  schreibe(path.join(API_DATEN, 'ablauf.json'), ablauf);
  const nA = aktive.reduce((s, t) => s + t.aufgaben.length, 0);
  console.log(`index-bauen: ${plan.length} Termine, ${aktive.length} aktive Lektionen (${kursTermine.length - aktive.length} abgeschaltet), ${nA} Aufgaben, ${Object.keys(ablauf).length} Ablaufpläne, ${suche.length} Sucheinträge, ${glossarListe.length} Begriffe, ${aufgabenApi.length} Aufgaben mit Lösung für den Tutor`);
}
