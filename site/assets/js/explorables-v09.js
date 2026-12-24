/* =============================================================
   explorables-v09.js – interaktive Bausteine für Termin 09 (Rechneraufbau, Programm zerlegen, Spielzeug-Rechner)
     data-explorable="bauteile"  „Rechner-Baukasten“: Schema mit Prozessor, Arbeitsspeicher, SSD, Eingabe und Ausgabe und einem Bus;
                                 sechs Knöpfe (Spiel starten, Taste drücken, Rechnen, Ergebnis zeigen, Spielstand speichern, Strom aus),
                                 je Knopf leuchten die beteiligten Bauteile und Pfeile am Bus auf, ein Satz sagt, was passiert
     data-explorable="zerlegen"  „Programm zerlegen“: Getränkeautomat (Getränk 1 bis 3, Geld 0 bis 5 Euro in halben Euro),
                                 langes Programm mit drei Gruppen, „Zerlegen“ bildet die Funktionen preis_von und antwort,
                                 „Beide laufen lassen“ zeigt unter beiden Fassungen die Ausgabe, beim zerlegten Programm die nächste Zeile
     data-explorable="zufall"    „Würfelbecher“: random.randint(1, 6) einmal oder 60-mal, je Augenzahl ein Zähler
     data-explorable="tipp"      „Zahl erraten“: ein Tipp von 1 bis 100, Antwort „Zu klein“, „Zu groß“ oder „Richtig!“
     data-explorable="spielzeug" „Spielzeug-Rechner“: vier Zellen A bis D, Rechenplatz, vier Befehle (LADE, ADDIERE, SPEICHERE, STOPP),
                                 zwei feste Programme, Knöpfe „Ein Takt“, „Ein Befehl“, „Von vorn“, drei Lämpchen für holen, entschlüsseln, ausführen
   Eigenständig wie alle explorables-vNN.js: keine Bibliothek, Texte per textContent.
   Der Rechenkern steht oben und ist ohne Browser prüfbar (module.exports, app/skripte/tests/explorables-v09.test.mjs).
   Im Ausgangszustand steht keine Lösung: Ergebnisse erscheinen erst nach dem Ausprobieren.
   Meldungstexte ohne Gedankenstrich. Zustand steht immer auch als Wort, Zeichen oder Linienstärke da, nie nur als Farbe.
   ============================================================= */
(function () {
  'use strict';

  /* ── Rechenkern: bauteile ─────────────────────────────────── */
  var BAUTEIL_NAMEN = { prozessor: 'Prozessor', ram: 'Arbeitsspeicher', ssd: 'SSD', ea: 'Eingabe und Ausgabe' };
  /* Kanten: Richtung 'zum_bus' (vom Bauteil auf den Bus), 'vom_bus' (vom Bus zum Bauteil) oder 'beide' */
  var SZENARIEN = [
    { id: 'starten', knopf: 'Spiel starten' },
    { id: 'taste', knopf: 'Taste drücken' },
    { id: 'rechnen', knopf: 'Rechnen' },
    { id: 'ergebnis', knopf: 'Ergebnis zeigen' },
    { id: 'speichern', knopf: 'Spielstand speichern' },
    { id: 'strom_aus', knopf: 'Strom aus' }
  ];
  var MELDUNG_AUS = 'Der Rechner ist aus und der Arbeitsspeicher ist leer. Drück „Spiel starten“, dann geht der Rechner wieder an.';
  /* Ausgangszustand: Auf der SSD liegt Level 3, im Arbeitsspeicher läuft das Spiel bei Level 5 */
  function startBau() { return { ssd: 3, ram: 5 }; }
  function laeuft(z) { return z.ram !== null; }
  function stromAus(z) { return { ssd: z.ssd, ram: null }; }
  function speichern(z) { return laeuft(z) ? { ssd: z.ram, ram: z.ram } : { ssd: z.ssd, ram: z.ram }; }
  function laden(z) { return laeuft(z) ? { ssd: z.ssd, ram: z.ram } : { ssd: z.ssd, ram: z.ssd }; }
  function ssdText(z) { return 'Spielstand: Level ' + z.ssd; }
  function ramText(z) { return laeuft(z) ? 'Spiel läuft: Level ' + z.ram : 'leer'; }
  function kanten(spec) { return spec; }
  /* Ein Knopf: neuer Zustand, beteiligte Bauteile, Kanten am Bus, Satz */
  function anwenden(z, id) {
    var aus = { zustand: z, boxen: [], kanten: [], satz: MELDUNG_AUS, geaendert: false };
    if (id === 'starten') {
      if (laeuft(z)) return {
        zustand: z, boxen: ['ssd', 'ram'], kanten: kanten([{ box: 'ssd', richtung: 'zum_bus' }, { box: 'ram', richtung: 'vom_bus' }]),
        satz: 'Beim Start kam das Spiel von der SSD über den Bus in den Arbeitsspeicher. Es läuft schon.', geaendert: false
      };
      var n = laden(z);
      return {
        zustand: n, boxen: ['ssd', 'ram'], kanten: kanten([{ box: 'ssd', richtung: 'zum_bus' }, { box: 'ram', richtung: 'vom_bus' }]),
        satz: 'Das Spiel wird von der SSD in den Arbeitsspeicher geladen. Es startet bei Level ' + n.ram + '.', geaendert: true
      };
    }
    if (id === 'strom_aus') {
      var s = stromAus(z);
      return {
        zustand: s, boxen: [], kanten: [],
        satz: laeuft(z) ? 'Strom aus. Der Arbeitsspeicher ist leer. Die SSD zeigt weiter: ' + ssdText(s) + '.' : 'Der Strom war schon aus. Die SSD zeigt weiter: ' + ssdText(s) + '.',
        geaendert: laeuft(z)
      };
    }
    if (!laeuft(z)) return aus;
    if (id === 'taste') {
      return { zustand: z, boxen: ['ea', 'prozessor'], kanten: kanten([{ box: 'ea', richtung: 'zum_bus' }, { box: 'prozessor', richtung: 'vom_bus' }]), satz: 'Die Taste geht über die Eingabe und den Bus zum Prozessor.', geaendert: false };
    }
    if (id === 'rechnen') {
      return {
        zustand: z, boxen: ['prozessor', 'ram'], kanten: kanten([{ box: 'prozessor', richtung: 'beide' }, { box: 'ram', richtung: 'beide' }]),
        satz: 'Der Prozessor holt Befehle und Daten aus dem Arbeitsspeicher, rechnet und legt Zwischenergebnisse dort wieder ab.', geaendert: false
      };
    }
    if (id === 'ergebnis') {
      return {
        zustand: z, boxen: ['prozessor', 'ram', 'ea'], kanten: kanten([{ box: 'prozessor', richtung: 'zum_bus' }, { box: 'ram', richtung: 'vom_bus' }, { box: 'ea', richtung: 'vom_bus' }]),
        satz: 'Das Ergebnis geht über den Bus zum Arbeitsspeicher und weiter zur Ausgabe.', geaendert: false
      };
    }
    if (id === 'speichern') {
      var g = speichern(z);
      return {
        zustand: g, boxen: ['ram', 'ssd'], kanten: kanten([{ box: 'ram', richtung: 'zum_bus' }, { box: 'ssd', richtung: 'vom_bus' }]),
        satz: 'Der Spielstand Level ' + g.ssd + ' wird vom Arbeitsspeicher auf die SSD kopiert.', geaendert: g.ssd !== z.ssd
      };
    }
    return aus;
  }

  /* ── Rechenkern: zerlegen ─────────────────────────────────── */
  var GRUPPEN = { eingabe: 'Eingabe', preis: 'Preis bestimmen', antwort: 'Antwort bilden' };
  var GRUPPEN_KURZ = { eingabe: 'Eingabe', preis: 'Preis', antwort: 'Antwort' };
  var GRUPPEN_ID = ['eingabe', 'preis', 'antwort'];
  var Z_WAHL = 'wahl = int(input("Getränk 1-3: "))';
  var Z_GELD = 'geld = float(input("Geld: "))';
  var Z_BITTE = 'f"Rest: {rest:.2f}"';
  var Z_FEHLT = 'f"Fehlt: {fehlt:.2f}"';
  /* Das lange Programm (14 Zeilen ohne Kommentar) */
  var LANG = [
    { ein: 0, text: Z_WAHL, gruppe: 'eingabe' },
    { ein: 0, text: Z_GELD, gruppe: 'eingabe' },
    { ein: 0, text: 'if wahl == 1:', gruppe: 'preis' },
    { ein: 1, text: 'preis = 2.5', gruppe: 'preis' },
    { ein: 0, text: 'elif wahl == 2:', gruppe: 'preis' },
    { ein: 1, text: 'preis = 1.0', gruppe: 'preis' },
    { ein: 0, text: 'else:', gruppe: 'preis' },
    { ein: 1, text: 'preis = 2.0', gruppe: 'preis' },
    { ein: 0, text: 'if geld >= preis:', gruppe: 'antwort' },
    { ein: 1, text: 'rest = geld - preis', gruppe: 'antwort' },
    { ein: 1, text: 'print(' + Z_BITTE + ')', gruppe: 'antwort' },
    { ein: 0, text: 'else:', gruppe: 'antwort' },
    { ein: 1, text: 'fehlt = preis - geld', gruppe: 'antwort' },
    { ein: 1, text: 'print(' + Z_FEHLT + ')', gruppe: 'antwort' }
  ];
  /* Das zerlegte Programm; teil: wohin die Zeile gehört (preis_von, antwort, haupt); leer: Leerzeile */
  var ZERLEGT = [
    { ein: 0, text: 'def preis_von(nr):', gruppe: 'preis', teil: 'preis_von' },
    { ein: 1, text: 'if nr == 1:', gruppe: 'preis', teil: 'preis_von' },
    { ein: 2, text: 'return 2.5', gruppe: 'preis', teil: 'preis_von' },
    { ein: 1, text: 'elif nr == 2:', gruppe: 'preis', teil: 'preis_von' },
    { ein: 2, text: 'return 1.0', gruppe: 'preis', teil: 'preis_von' },
    { ein: 1, text: 'else:', gruppe: 'preis', teil: 'preis_von' },
    { ein: 2, text: 'return 2.0', gruppe: 'preis', teil: 'preis_von' },
    { ein: 0, text: '', leer: true, teil: 'trenn' },
    { ein: 0, text: 'def antwort(geld, preis):', gruppe: 'antwort', teil: 'antwort' },
    { ein: 1, text: 'if geld >= preis:', gruppe: 'antwort', teil: 'antwort' },
    { ein: 2, text: 'rest = geld - preis', gruppe: 'antwort', teil: 'antwort' },
    { ein: 2, text: 'return ' + Z_BITTE, gruppe: 'antwort', teil: 'antwort' },
    { ein: 1, text: 'else:', gruppe: 'antwort', teil: 'antwort' },
    { ein: 2, text: 'fehlt = preis - geld', gruppe: 'antwort', teil: 'antwort' },
    { ein: 2, text: 'return ' + Z_FEHLT, gruppe: 'antwort', teil: 'antwort' },
    { ein: 0, text: '', leer: true, teil: 'trenn' },
    { ein: 0, text: Z_WAHL, gruppe: 'eingabe', teil: 'haupt' },
    { ein: 0, text: Z_GELD, gruppe: 'eingabe', teil: 'haupt' },
    { ein: 0, text: 'preis = preis_von(wahl)', gruppe: 'preis', teil: 'haupt' },
    { ein: 0, text: 'print(antwort(geld, preis))', gruppe: 'antwort', teil: 'haupt' }
  ];
  var TEIL_NAMEN = { preis_von: 'Funktion preis_von', antwort: 'Funktion antwort', haupt: 'Hauptprogramm' };
  var GETRAENKE = [{ wert: 1, text: '1 Cola' }, { wert: 2, text: '2 Wasser' }, { wert: 3, text: '3 Saft' }];
  var GELD_WERTE = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  function pyFloat(x) { return Number.isInteger(x) ? x.toFixed(1) : String(x); }
  function anzahlCode(zeilen) { return zeilen.filter(function (z) { return !z.leer; }).length; }
  function hauptZeilen() { return ZERLEGT.filter(function (z) { return z.teil === 'haupt'; }).length; }
  function einr(z) { return new Array(z.ein + 1).join('    ') + z.text; }
  function codeText(zeilen) { return zeilen.map(einr).join('\n'); }
  function preisLang(wahl) { if (wahl === 1) return 2.5; if (wahl === 2) return 1.0; return 2.0; }
  /* Das lange Programm: nur das, was print ausgibt */
  function ausgabeLang(wahl, geld) {
    var preis = preisLang(wahl);
    if (geld >= preis) { var rest = geld - preis; return 'Rest: ' + rest.toFixed(2); }
    var fehlt = preis - geld; return 'Fehlt: ' + fehlt.toFixed(2);
  }
  /* Das zerlegte Programm mit echten Funktionen */
  function preisVon(nr) { if (nr === 1) return 2.5; else if (nr === 2) return 1.0; else return 2.0; }
  function antwortVon(geld, preis) {
    if (geld >= preis) { var rest = geld - preis; return 'Rest: ' + rest.toFixed(2); }
    var fehlt = preis - geld; return 'Fehlt: ' + fehlt.toFixed(2);
  }
  function ausgabeZerlegt(wahl, geld) { var preis = preisVon(wahl); return antwortVon(geld, preis); }
  /* Ablauf des zerlegten Programms: welche Zeile (Index in ZERLEGT) als Nächstes dran ist */
  function ablauf(wahl, geld) {
    var preis = preisVon(wahl), s = [];
    function add(zeile, satz) { s.push({ zeile: zeile, wo: ZERLEGT[zeile].teil, satz: satz }); }
    add(16, 'Hauptprogramm: wahl wird eingelesen.');
    add(17, 'Hauptprogramm: geld wird eingelesen.');
    add(18, 'Hauptprogramm: Der Aufruf preis_von(wahl) springt in die Funktion.');
    add(1, 'In preis_von: Ist nr gleich 1?');
    if (wahl === 1) add(2, 'In preis_von: return gibt ' + pyFloat(preis) + ' zurück.');
    else {
      add(3, 'In preis_von: Ist nr gleich 2?');
      add(wahl === 2 ? 4 : 6, 'In preis_von: return gibt ' + pyFloat(preis) + ' zurück.');
    }
    add(18, 'Zurück im Hauptprogramm: preis ist jetzt ' + pyFloat(preis) + '.');
    add(19, 'Hauptprogramm: print ruft antwort(geld, preis) auf.');
    add(9, 'In antwort: Ist geld >= preis?');
    if (geld >= preis) {
      add(10, 'In antwort: rest wird ausgerechnet.');
      add(11, 'In antwort: return gibt den Text zurück.');
    } else {
      add(13, 'In antwort: fehlt wird ausgerechnet.');
      add(14, 'In antwort: return gibt den Text zurück.');
    }
    add(19, 'Zurück im Hauptprogramm: print gibt den Text aus.');
    return s;
  }
  function satzAblauf(s, p) {
    if (p >= s.length) return 'Das Programm ist zu Ende.';
    return 'Als Nächstes: ' + s[p].satz;
  }
  function geldText(g) { return pyFloat(g) + ' Euro'; }
  function eingabeText(wahl, geld) { return 'Eingabe: Getränk ' + wahl + ', Geld ' + geldText(geld); }

  /* ── Rechenkern: spielzeug ────────────────────────────────── */
  var ZELLEN = ['A', 'B', 'C', 'D'];
  var LAMPEN = ['holen', 'entschlüsseln', 'ausführen'];
  var PROGRAMME = {
    beispiel: { name: 'Beispiel (Summe)', zellen: { A: 5, B: 3, C: 0, D: 0 }, zeilen: ['LADE A', 'ADDIERE B', 'SPEICHERE C', 'STOPP'] },
    vermutung: { name: 'Vermutungsprogramm', zellen: { A: 4, B: 0, C: 0, D: 0 }, zeilen: ['LADE A', 'ADDIERE A', 'SPEICHERE B', 'ADDIERE B', 'SPEICHERE D', 'STOPP'] }
  };
  var PROGRAMM_IDS = ['beispiel', 'vermutung'];
  var TAKTE_PRO_BEFEHL = 3;
  function kopie(o) { var n = {}; Object.keys(o).forEach(function (k) { n[k] = o[k]; }); return n; }
  function neuSpielzeug(id) {
    var p = PROGRAMME[id];
    return { id: id, pc: 0, aktiv: -1, phase: -1, takte: 0, platz: 0, zellen: kopie(p.zellen), geholt: '', halt: false };
  }
  function teile(befehl) { var t = befehl.split(' '); return { op: t[0], zelle: t[1] }; }
  function bedeutung(befehl) {
    var b = teile(befehl);
    if (b.op === 'LADE') return 'Der Rechenplatz bekommt den Wert der Zelle ' + b.zelle + '.';
    if (b.op === 'ADDIERE') return 'Zum Rechenplatz kommt der Wert der Zelle ' + b.zelle + ' dazu.';
    if (b.op === 'SPEICHERE') return 'Die Zelle ' + b.zelle + ' bekommt den Wert des Rechenplatzes.';
    return 'Der Rechner hält an.';
  }
  /* Ein Takt: holen, entschlüsseln oder ausführen. Der Pfeil „nächster Befehl“ rückt beim Holen weiter. */
  function takt(z) {
    if (z.halt) return { zustand: z, satz: 'Der Rechner hat angehalten. Mit „Von vorn“ startet das Programm neu.', getan: false };
    var zeilen = PROGRAMME[z.id].zeilen;
    var n = kopie(z); n.zellen = kopie(z.zellen);
    var ph = (z.phase + 1) % 3, satz, b;
    n.phase = ph; n.takte = z.takte + 1;
    var vorn = 'Takt ' + n.takte + ', ' + LAMPEN[ph] + ': ';
    if (ph === 0) {
      n.aktiv = z.pc; n.geholt = zeilen[z.pc]; n.pc = z.pc + 1;
      satz = vorn + 'Der Prozessor holt den Befehl ' + n.geholt + '.';
    } else if (ph === 1) {
      satz = vorn + n.geholt + ' heißt: ' + bedeutung(n.geholt);
    } else {
      b = teile(z.geholt);
      if (b.op === 'LADE') { n.platz = z.zellen[b.zelle]; satz = vorn + 'Der Rechenplatz bekommt ' + n.platz + '.'; }
      else if (b.op === 'ADDIERE') { n.platz = z.platz + z.zellen[b.zelle]; satz = vorn + 'Der Rechenplatz ist jetzt ' + n.platz + '.'; }
      else if (b.op === 'SPEICHERE') { n.zellen[b.zelle] = z.platz; satz = vorn + 'Die Zelle ' + b.zelle + ' bekommt ' + z.platz + '.'; }
      else { n.halt = true; satz = vorn + 'Der Rechner hält an. Das Programm ist zu Ende.'; }
    }
    return { zustand: n, satz: satz, getan: true };
  }
  /* Ein Befehl: bis zum Ende des Dreischritts (mitten im Befehl wird er zu Ende geführt) */
  function befehl(z) {
    var r = takt(z), n = r.zustand, saetze = [r.satz];
    if (!r.getan) return { zustand: z, satz: r.satz, getan: false };
    while (n.phase !== 2 && !n.halt) { r = takt(n); n = r.zustand; saetze.push(r.satz); }
    return { zustand: n, satz: saetze[saetze.length - 1], getan: true };
  }
  function laufen(z) {
    var n = z, guard = 0;
    while (!n.halt && guard++ < 200) n = takt(n).zustand;
    return n;
  }
  function schlussSatz(z) {
    if (!z.halt) return '';
    return z.id === 'beispiel' ? 'Das Programm hat C aus A und B berechnet, so wie die Python-Zeile c = a + b.' : 'Das Programm ist zu Ende.';
  }

  /* ── Rechenkern: zufall und tipp ──────────────────────────── */
  /* rand() liefert eine Zahl von 0 bis unter 1, wie Math.random */
  function ganz(a, b, rand) { return a + Math.floor(rand() * (b - a + 1)); }
  function startWuerfel() { return { letzter: null, anzahl: 0, zaehler: [0, 0, 0, 0, 0, 0] }; }
  function wuerfle(z, mal, rand) {
    var n = { letzter: z.letzter, anzahl: z.anzahl, zaehler: z.zaehler.slice() };
    for (var i = 0; i < mal; i++) { n.letzter = ganz(1, 6, rand); n.zaehler[n.letzter - 1]++; n.anzahl++; }
    return n;
  }
  function tippText(geraten, geheim) { return geraten < geheim ? 'Zu klein' : geraten > geheim ? 'Zu groß' : 'Richtig!'; }
  function tippGueltig(text) { return /^\s*\d{1,3}\s*$/.test(text) && Number(text) >= 1 && Number(text) <= 100; }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      BAUTEIL_NAMEN: BAUTEIL_NAMEN, SZENARIEN: SZENARIEN, MELDUNG_AUS: MELDUNG_AUS, startBau: startBau, laeuft: laeuft, stromAus: stromAus, speichern: speichern,
      laden: laden, ssdText: ssdText, ramText: ramText, anwenden: anwenden,
      GRUPPEN: GRUPPEN, GRUPPEN_KURZ: GRUPPEN_KURZ, LANG: LANG, ZERLEGT: ZERLEGT, TEIL_NAMEN: TEIL_NAMEN, GETRAENKE: GETRAENKE, GELD_WERTE: GELD_WERTE,
      pyFloat: pyFloat, anzahlCode: anzahlCode, hauptZeilen: hauptZeilen, einr: einr, codeText: codeText,
      ausgabeLang: ausgabeLang, ausgabeZerlegt: ausgabeZerlegt, ablauf: ablauf, satzAblauf: satzAblauf, geldText: geldText, eingabeText: eingabeText,
      ganz: ganz, startWuerfel: startWuerfel, wuerfle: wuerfle, tippText: tippText, tippGueltig: tippGueltig,
      ZELLEN: ZELLEN, LAMPEN: LAMPEN, PROGRAMME: PROGRAMME, PROGRAMM_IDS: PROGRAMM_IDS, TAKTE_PRO_BEFEHL: TAKTE_PRO_BEFEHL,
      neuSpielzeug: neuSpielzeug, bedeutung: bedeutung, takt: takt, befehl: befehl, laufen: laufen, schlussSatz: schlussSatz
    };
  }
  if (typeof document === 'undefined') return;

  /* ── DOM-Hilfen ───────────────────────────────────────────── */
  var nr = 0;
  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, kinder) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kinder || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function sv(tag, attrs, text) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function aktion(text, haupt) { return el('button', { type: 'button', class: 'b-knopf' + (haupt ? ' b-knopf--haupt' : ''), text: text }); }
  function sperre(b, aus) { b.setAttribute('aria-disabled', aus ? 'true' : 'false'); }
  /* Gesperrte Knöpfe bleiben im Tab-Fluss, tun aber nichts */
  function klick(b, fn) { b.addEventListener('click', function () { if (b.getAttribute('aria-disabled') === 'true') return; fn(); }); }
  /* Kartenfuß: links die Rückmeldung (zugleich die Ansage für Vorleseprogramme), rechts die Knöpfe */
  function fuss(sag, knoepfe) { return el('div', { class: 'k-karte__fuss k-karte__fuss--hoch' }, [sag, knoepfe.length ? el('div', { class: 'k-karte__knoepfe' }, knoepfe) : null]); }
  function sagEl(klasse) { return el('p', { class: 'k-karte__sag' + (klasse ? ' ' + klasse : ''), role: 'status', 'aria-live': 'polite' }); }
  /* Umschalter: eins von mehreren, das gewählte ist „gedrückt“, Pfeiltasten wechseln */
  function wahl(label, optionen, fn) {
    var knoepfe = [], host = el('div', { class: 'b-seg', role: 'group', 'aria-label': label });
    optionen.forEach(function (o, k) {
      var b = el('button', { type: 'button', 'aria-pressed': 'false', text: o.text });
      b.addEventListener('click', function () { setze(o.wert); fn(o.wert); });
      b.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var m = (k + d + optionen.length) % optionen.length;
        setze(optionen[m].wert); fn(optionen[m].wert); knoepfe[m].focus();
      });
      knoepfe.push(b); host.appendChild(b);
    });
    function setze(w) { optionen.forEach(function (o, k) { knoepfe[k].setAttribute('aria-pressed', o.wert === w ? 'true' : 'false'); }); }
    return { host: host, setze: setze };
  }

  /* ── bauteile ─────────────────────────────────────────────── */
  var BOX = {
    ea: { x: 10, y: 4, b: 190, h: 78, oben: true },
    prozessor: { x: 265, y: 4, b: 190, h: 78, oben: true },
    ram: { x: 520, y: 4, b: 190, h: 78, oben: true },
    ssd: { x: 265, y: 158, b: 190, h: 78, oben: false }
  };
  var BUS_Y = 110, BUS_H = 20;
  function initBauteile(host) {
    var z = startBau(), aktivBoxen = [], aktivKanten = [], gedrueckt = null;
    host.textContent = '';
    var svg = sv('svg', { class: 'v09-bau__svg', viewBox: '0 0 720 240', role: 'img' });
    var sag = sagEl('v09-satz');
    var knoepfe = {};
    function dreieck(cx, cy, nachUnten) {
      var d = nachUnten ? [[cx - 7, cy - 6], [cx + 7, cy - 6], [cx, cy + 6]] : [[cx - 7, cy + 6], [cx + 7, cy + 6], [cx, cy - 6]];
      return sv('polygon', { points: d.map(function (p) { return p.join(','); }).join(' '), class: 'v09-pfeil' });
    }
    function baue() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var busAktiv = aktivKanten.length > 0;
      svg.setAttribute('aria-label', 'Schema eines Rechners: Prozessor, Arbeitsspeicher, SSD sowie Eingabe und Ausgabe, verbunden durch den Bus. Arbeitsspeicher: ' + ramText(z) + '. SSD: ' + ssdText(z) + '.');
      /* Leitungen zwischen Boxen und Bus */
      Object.keys(BOX).forEach(function (id) {
        var b = BOX[id], cx = b.x + b.b / 2, kante = null;
        aktivKanten.forEach(function (k) { if (k.box === id) kante = k; });
        var y1 = b.oben ? b.y + b.h : BUS_Y + BUS_H, y2 = b.oben ? BUS_Y : b.y;
        svg.appendChild(sv('line', { x1: cx, y1: y1, x2: cx, y2: y2, class: 'v09-leitung' + (kante ? ' is-aktiv' : '') }));
        if (kante) {
          var my = (y1 + y2) / 2, r = kante.richtung;
          /* zum_bus: bei oberen Boxen nach unten, bei der unteren nach oben */
          if (r === 'zum_bus' || r === 'beide') svg.appendChild(dreieck(cx - (r === 'beide' ? 12 : 0), my, b.oben));
          if (r === 'vom_bus' || r === 'beide') svg.appendChild(dreieck(cx + (r === 'beide' ? 12 : 0), my, !b.oben));
        }
      });
      svg.appendChild(sv('rect', { x: 10, y: BUS_Y, width: 700, height: BUS_H, rx: 4, class: 'v09-bus' + (busAktiv ? ' is-aktiv' : '') }));
      svg.appendChild(sv('text', { x: 490, y: BUS_Y + 15, class: 'v09-bus__text', 'text-anchor': 'middle' }, busAktiv ? 'Bus (in Benutzung)' : 'Bus'));
      Object.keys(BOX).forEach(function (id) {
        var b = BOX[id], an = aktivBoxen.indexOf(id) >= 0, leer = id === 'ram' && !laeuft(z);
        svg.appendChild(sv('rect', { x: b.x, y: b.y, width: b.b, height: b.h, rx: 6, class: 'v09-box' + (an ? ' is-aktiv' : '') + (leer ? ' is-leer' : '') }));
        svg.appendChild(sv('text', { x: b.x + b.b / 2, y: b.y + 22, class: 'v09-box__name', 'text-anchor': 'middle' }, BAUTEIL_NAMEN[id]));
        var inhalt = id === 'ram' ? ramText(z) : id === 'ssd' ? ssdText(z) : id === 'ea' ? 'Tastatur, Bildschirm' : '';
        if (inhalt) svg.appendChild(sv('text', { x: b.x + b.b / 2, y: b.y + 47, class: 'v09-box__inhalt', 'text-anchor': 'middle' }, inhalt));
        if (an) svg.appendChild(sv('text', { x: b.x + b.b / 2, y: b.y + b.h - 9, class: 'v09-box__marke', 'text-anchor': 'middle' }, 'beteiligt'));
      });
    }
    function zeige(satz) {
      baue();
      SZENARIEN.forEach(function (s) { knoepfe[s.id].setAttribute('aria-pressed', gedrueckt === s.id ? 'true' : 'false'); });
      sperre(zurueck, gedrueckt === null);
      sag.textContent = satz;
    }
    var reihe = el('div', { class: 'b-wahl v09-was', role: 'group', 'aria-label': 'Was der Rechner tun soll' });
    SZENARIEN.forEach(function (s) {
      var b = el('button', { type: 'button', 'aria-pressed': 'false', text: s.knopf });
      b.addEventListener('click', function () {
        var r = anwenden(z, s.id);
        z = r.zustand; aktivBoxen = r.boxen; aktivKanten = r.kanten; gedrueckt = s.id; zeige(r.satz);
      });
      knoepfe[s.id] = b; reihe.appendChild(b);
    });
    var zurueck = aktion('Von vorn');
    klick(zurueck, function () { z = startBau(); aktivBoxen = []; aktivKanten = []; gedrueckt = null; zeige('Von vorn. Der Rechner steht wieder wie am Anfang.'); });
    zeige('Drück einen Knopf. Hier steht, was im Rechner passiert.');
    [reihe, el('div', { class: 'v09-bau__bild' }, [svg]), fuss(sag, [zurueck])].forEach(function (x) { host.appendChild(x); });
  }

  /* ── zerlegen ─────────────────────────────────────────────── */
  function codeZeile(z, k, extra) {
    return el('div', { class: 'b-zeile v09-zeile' + (extra ? ' ' + extra : ''), 'data-zeile': String(k) }, [
      el('span', { class: 'b-zeile__nr v09-zeile__nr', 'aria-hidden': 'true', text: String(k + 1) }),
      el('span', { class: 'v09-zeile__text', text: einr(z) }),
      el('span', { class: 'v09-zeile__tag', text: z.gruppe ? GRUPPEN_KURZ[z.gruppe] : '' })
    ]);
  }
  function initZerlegen(host) {
    var id = 'v09-zerlegen-' + (++nr);
    var gw = 1, gg = 3, zerlegt = false, gelaufen = false, ap = 0, folge = [];
    host.textContent = '';
    var getrWahl = wahl('Getränk', GETRAENKE, function (w) { gw = w; reset(); });
    getrWahl.setze(gw);
    var geldSel = el('select', { id: id + '-geld', class: 'b-feld' });
    GELD_WERTE.forEach(function (g) { geldSel.appendChild(el('option', { value: String(g), text: geldText(g) })); });
    geldSel.value = String(gg);
    geldSel.addEventListener('change', function () { gg = Number(geldSel.value); reset(); });
    var zerlegeKnopf = aktion('Zerlegen'), laufKnopf = aktion('Beide laufen lassen'), einer = aktion('Ein Schritt', true), zurueckSchritt = aktion('Ablauf von vorn'), vonVorn = aktion('Von vorn');
    var sag = sagEl();
    klick(zerlegeKnopf, function () { zerlegt = true; gelaufen = false; zeige('Zerlegt. Die Zeilen stehen jetzt in den Funktionen preis_von und antwort.'); });
    klick(laufKnopf, function () {
      var fokus = document.activeElement === laufKnopf;
      gelaufen = true; ap = 0; folge = ablauf(gw, gg); zeige('Beide Fassungen gelaufen. ' + satzAblauf(folge, ap));
      if (fokus) einer.focus();
    });
    klick(vonVorn, function () { zerlegt = false; gelaufen = false; ap = 0; zeige('Von vorn. Es steht wieder nur das lange Programm da.'); });
    klick(einer, function () { if (ap >= folge.length) return; ap++; zeige(satzAblauf(folge, ap)); });
    klick(zurueckSchritt, function () { if (ap === 0) return; ap = 0; zeige('Ablauf von vorn. ' + satzAblauf(folge, ap)); });
    function programm(label) {
      var zeilen = el('div', { class: 'b-code__zeilen v09-prog', role: 'region', 'aria-label': label, tabindex: '0' });
      var aus = el('pre', { class: 'b-aus v09-ausgabe', 'aria-label': 'Ausgabe: ' + label });
      return { zeilen: zeilen, aus: aus, host: el('div', { class: 'b-code v09-code' }, [zeilen, aus]) };
    }
    var lang = programm('Das lange Programm'), neu = programm('Das zerlegte Programm');
    LANG.forEach(function (z, k) { lang.zeilen.appendChild(codeZeile(z, k)); });
    var jetztZeilen = {};
    /* Die Leerzeilen tragen die Überschrift des nächsten Teils, die erste Überschrift steht davor */
    function teilkopf(t) { return el('div', { class: 'v09-teilkopf', text: TEIL_NAMEN[t] + (t === 'haupt' ? ' (' + hauptZeilen() + ' Zeilen)' : '') }); }
    neu.zeilen.appendChild(teilkopf(ZERLEGT[0].teil));
    ZERLEGT.forEach(function (z, k) {
      if (z.leer) { neu.zeilen.appendChild(teilkopf(ZERLEGT[k + 1].teil)); return; }
      jetztZeilen[k] = codeZeile(z, k); neu.zeilen.appendChild(jetztZeilen[k]);
    });
    var leerEl = el('p', { class: 'b-feldtext b-leer v09-leer', text: 'Noch nicht zerlegt. Drück „Zerlegen“.' });
    var legende = el('ul', { class: 'v09-legende', 'aria-labelledby': id + '-gruppen' });
    GRUPPEN_ID.forEach(function (g) { legende.appendChild(el('li', { class: 'v09-legende__punkt', text: GRUPPEN[g] })); });
    function reset() { gelaufen = false; ap = 0; zeige('Eingabe geändert. ' + (zerlegt ? 'Jetzt kannst du beide Fassungen laufen lassen.' : 'Zum Laufenlassen zerlege zuerst das Programm.')); }
    function zeige(satz) {
      var aktuell = (gelaufen && ap < folge.length) ? folge[ap].zeile : -1;
      Object.keys(jetztZeilen).forEach(function (k) {
        var row = jetztZeilen[k], an = Number(k) === aktuell, z = ZERLEGT[k], tag = row.querySelector('.v09-zeile__tag'), zahl = row.querySelector('.v09-zeile__nr');
        row.classList.toggle('is-jetzt', an);
        /* Die Zeile, die dran ist, trägt statt der Nummer den Pfeil und für Vorleseprogramme das Wort */
        zahl.textContent = an ? '▶' : String(Number(k) + 1);
        tag.textContent = GRUPPEN_KURZ[z.gruppe];
        if (an) { row.setAttribute('aria-current', 'step'); tag.appendChild(el('span', { class: 'k-sr', text: ' als Nächstes' })); } else row.removeAttribute('aria-current');
      });
      neu.host.classList.toggle('is-unsichtbar', !zerlegt); leerEl.classList.toggle('is-unsichtbar', zerlegt);
      [[lang, gelaufen, ausgabeLang], [neu, zerlegt && gelaufen, ausgabeZerlegt]].forEach(function (x) {
        var p = x[0], an = x[1];
        p.aus.textContent = an ? 'Ausgabe: ' + x[2](gw, gg) : ' ';
        p.aus.classList.toggle('is-unsichtbar', !an);
      });
      sperre(zerlegeKnopf, zerlegt); sperre(laufKnopf, !zerlegt); sperre(vonVorn, !zerlegt);
      zerlegeKnopf.classList.toggle('b-knopf--haupt', !zerlegt); laufKnopf.classList.toggle('b-knopf--haupt', zerlegt);
      zerlegeKnopf.hidden = gelaufen; laufKnopf.hidden = gelaufen; einer.hidden = !gelaufen; zurueckSchritt.hidden = !gelaufen;
      if (gelaufen) { sperre(einer, ap >= folge.length); sperre(zurueckSchritt, ap === 0); }
      sag.textContent = satz;
    }
    zeige('Zum Laufenlassen zerlege zuerst das Programm.');
    [
      el('div', { class: 'b-reihe', role: 'group', 'aria-label': 'Eingaben für den Getränkeautomaten' }, [
        el('div', { class: 'b-angabe' }, [el('span', { 'aria-hidden': 'true', text: 'Getränk' }), getrWahl.host]),
        el('div', { class: 'b-angabe' }, [el('label', { for: id + '-geld', text: 'Geld in Euro' }), geldSel])
      ]),
      el('div', { class: 'b-zwei v09-zerl' }, [
        el('div', { class: 'b-spalte' }, [el('p', { class: 'b-titel', text: 'Langes Programm' }), lang.host, el('p', { class: 'b-titel', id: id + '-gruppen', text: 'Die drei Gruppen von Zeilen' }), legende]),
        el('div', { class: 'b-spalte' }, [el('p', { class: 'b-titel', text: 'Zerlegtes Programm' }), el('div', { class: 'v09-stapel' }, [neu.host, leerEl])])
      ]),
      fuss(sag, [zerlegeKnopf, laufKnopf, einer, zurueckSchritt, vonVorn])
    ].forEach(function (x) { host.appendChild(x); });
  }

  /* ── spielzeug ────────────────────────────────────────────── */
  function initSpielzeug(host) {
    var pid = 'beispiel', z = neuSpielzeug(pid);
    host.textContent = '';
    var progWahl = wahl('Programm', PROGRAMM_IDS.map(function (k) { return { wert: k, text: PROGRAMME[k].name }; }), function (w) {
      pid = w; z = neuSpielzeug(pid); zeige(PROGRAMME[pid].name + ' geladen. ' + START);
    });
    var START = 'Noch kein Takt gelaufen. Drück „Ein Takt“.';
    progWahl.setze(pid);
    var knopfTakt = aktion('Ein Takt', true), knopfBefehl = aktion('Ein Befehl'), knopfVorn = aktion('Von vorn');
    function nach(r) {
      z = r.zustand;
      var schluss = schlussSatz(z);
      zeige(r.satz + (schluss && r.satz.indexOf(schluss) < 0 ? ' ' + schluss : ''));
    }
    klick(knopfTakt, function () { nach(takt(z)); });
    klick(knopfBefehl, function () { nach(befehl(z)); });
    klick(knopfVorn, function () { z = neuSpielzeug(pid); zeige('Von vorn. ' + START); });
    var progEl = el('div', { class: 'b-code__zeilen v09-prog v09-prog--spiel', role: 'region', 'aria-label': 'Das Programm', tabindex: '0' });
    var lampenEl = el('ul', { class: 'b-streifen', 'aria-label': 'Die drei Schritte eines Befehls' });
    var lampen = LAMPEN.map(function (n) {
      var li = el('li', { class: 'b-kasten v09-lampe' }, [el('span', { class: 'v09-lampe__punkt', 'aria-hidden': 'true' }), el('span', { class: 'v09-lampe__wort', text: n })]);
      lampenEl.appendChild(li); return li;
    });
    function wert(name, label) {
      var w = el('span', { class: 'v09-feldwert', 'aria-label': label });
      return { w: w, host: el('div', { class: 'b-kasten' }, [el('small', { text: name }), w]) };
    }
    var geholt = wert('geholt', 'geholter Befehl'), platz = wert('Rechenplatz', 'Rechenplatz'), takte = wert('Takte', 'Takte bisher');
    var zellenEl = el('div', { class: 'b-streifen', role: 'group', 'aria-label': 'Die vier Zellen' });
    var zellen = ZELLEN.map(function (n) {
      var w = el('span', { class: 'v09-zelle__wert' });
      zellenEl.appendChild(el('div', { class: 'b-kasten v09-zelle' }, [el('small', { class: 'v09-zelle__name', text: n }), w])); return w;
    });
    var sag = sagEl();
    function zeige(satz) {
      var zeilen = PROGRAMME[pid].zeilen, k;
      progEl.textContent = '';
      for (k = 0; k < zeilen.length; k++) {
        var istAktiv = k === z.aktiv && !z.halt, istNaechst = k === z.pc && !z.halt;
        var row = el('div', { class: 'b-zeile v09-zeile' + (istAktiv ? ' is-jetzt' : '') }, [
          el('span', { class: 'b-zeile__nr', 'aria-hidden': 'true', text: String(k + 1) }),
          el('span', { class: 'v09-zeile__pfeil', 'aria-hidden': 'true', text: istNaechst ? '▶' : '' }),
          el('span', { class: 'v09-zeile__text', text: zeilen[k] }),
          el('span', { class: 'v09-zeile__tag', text: istNaechst ? 'nächster Befehl' : (istAktiv ? 'wird bearbeitet' : '') })
        ]);
        if (istNaechst) row.setAttribute('aria-current', 'step');
        progEl.appendChild(row);
      }
      geholt.w.textContent = z.geholt || 'noch nichts geholt';
      geholt.w.classList.toggle('is-leer', !z.geholt);
      platz.w.textContent = String(z.platz);
      takte.w.textContent = String(z.takte);
      lampen.forEach(function (li, j) {
        var an = z.phase === j && z.takte > 0;
        li.classList.toggle('is-an', an);
        li.querySelector('.v09-lampe__punkt').textContent = an ? '●' : '○';
        if (an) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current');
      });
      ZELLEN.forEach(function (n, j) { zellen[j].textContent = String(z.zellen[n]); });
      sperre(knopfTakt, z.halt); sperre(knopfBefehl, z.halt); sperre(knopfVorn, z.takte === 0);
      sag.textContent = satz;
    }
    zeige(START);
    [
      el('div', { class: 'b-reihe' }, [progWahl.host]),
      el('div', { class: 'b-zwei' }, [
        el('div', { class: 'b-spalte' }, [
          el('p', { class: 'b-titel', text: 'Programm (ein Befehl je Zeile)' }), el('div', { class: 'b-code' }, [progEl]),
          el('p', { class: 'b-klein', text: 'Im Spielzeug braucht jeder Befehl drei Takte. Im echten Rechner ist das je nach Befehl verschieden.' })
        ]),
        el('div', { class: 'b-spalte v09-innen' }, [
          el('p', { class: 'b-titel', text: 'Prozessor' }), lampenEl,
          el('div', { class: 'b-streifen v09-werte' }, [geholt.host, platz.host, takte.host]),
          el('p', { class: 'b-titel', text: 'Speicher' }), zellenEl
        ])
      ]),
      fuss(sag, [knopfTakt, knopfBefehl, knopfVorn])
    ].forEach(function (x) { host.appendChild(x); });
  }

  /* ── zufall ───────────────────────────────────────────────── */
  function initZufall(host) {
    var z = startWuerfel();
    host.textContent = '';
    var einmal = aktion('Einmal würfeln', true), viele = aktion('60-mal würfeln'), vorn = aktion('Von vorn');
    var letzte = el('strong', { class: 'v09-wurf', 'aria-label': 'letzter Wurf' });
    var werte = [], kaesten = [], augen = el('div', { class: 'b-streifen', role: 'group', 'aria-label': 'Zähler je Augenzahl' });
    for (var i = 1; i <= 6; i++) {
      var w = el('span', { class: 'v09-zelle__wert' });
      werte.push(w);
      var kasten = el('div', { class: 'b-kasten v09-zelle' }, [el('small', { class: 'v09-zelle__name', text: 'Augen ' + i }), w]);
      kaesten.push(kasten); augen.appendChild(kasten);
    }
    var sag = sagEl();
    function zeige(satz) {
      letzte.textContent = z.letzter === null ? '?' : String(z.letzter);
      z.zaehler.forEach(function (n, k) { werte[k].textContent = String(n); kaesten[k].classList.toggle('is-an', z.letzter === k + 1); });
      sperre(vorn, z.anzahl === 0);
      sag.textContent = satz;
    }
    function gewuerfelt(mal) { z = wuerfle(z, mal, Math.random); zeige('Zuletzt ' + z.letzter + '. Würfe bisher: ' + z.anzahl + '.'); }
    klick(einmal, function () { gewuerfelt(1); });
    klick(viele, function () { gewuerfelt(60); });
    klick(vorn, function () { z = startWuerfel(); zeige('Von vorn. Würfe bisher: 0.'); });
    zeige('Würfe bisher: 0.');
    [
      el('div', { class: 'b-mitwert' }, [augen, el('div', { class: 'b-wert' }, [el('small', { text: 'Letzter Wurf' }), letzte])]),
      fuss(sag, [einmal, viele, vorn])
    ].forEach(function (x) { host.appendChild(x); });
  }

  /* ── tipp ─────────────────────────────────────────────────── */
  function initTipp(host) {
    var id = 'v09-tipp-' + (++nr);
    var geheim = ganz(1, 100, Math.random), tipps = [];
    host.textContent = '';
    var feld = el('input', { id: id, class: 'b-feld b-feld--zahl', type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '3' });
    var los = aktion('Tippen', true), neu = aktion('Neue Zahl');
    var sag = sagEl('v09-satz');
    var liste = el('p', { class: 'b-klein v09-verlauf', tabindex: '0' });
    function zeige(text, falsch) {
      sag.textContent = text;
      sag.classList.toggle('v09-meldung', !!falsch);
      liste.textContent = tipps.length ? 'Tipps (' + tipps.length + '): ' + tipps.join(', ') : 'Noch kein Tipp.';
      liste.scrollTop = liste.scrollHeight;
    }
    function tippe() {
      if (!tippGueltig(feld.value)) { feld.setAttribute('aria-invalid', 'true'); zeige('Tipp eine ganze Zahl von 1 bis 100.', true); return; }
      feld.removeAttribute('aria-invalid');
      var t = Number(feld.value);
      tipps.push(t);
      zeige(t + ': ' + tippText(t, geheim));
      feld.select();
    }
    klick(los, tippe);
    feld.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); tippe(); } });
    feld.addEventListener('input', function () { feld.removeAttribute('aria-invalid'); sag.classList.remove('v09-meldung'); });
    klick(neu, function () { geheim = ganz(1, 100, Math.random); tipps = []; feld.value = ''; feld.removeAttribute('aria-invalid'); zeige('Eine neue Zahl steht fest.'); });
    zeige('Die Zahl steht fest. Was tippst du?');
    [
      el('div', { class: 'b-reihe' }, [el('div', { class: 'b-angabe' }, [el('label', { for: id, text: 'Dein Tipp' }), feld]), liste]),
      fuss(sag, [los, neu])
    ].forEach(function (x) { host.appendChild(x); });
  }

  function init() {
    var map = { bauteile: initBauteile, zerlegen: initZerlegen, zufall: initZufall, tipp: initTipp, spielzeug: initSpielzeug };
    Object.keys(map).forEach(function (k) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-explorable="' + k + '"]'), function (hostEl) {
        if (hostEl._v09) return;
        hostEl._v09 = true;
        map[k](hostEl);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
