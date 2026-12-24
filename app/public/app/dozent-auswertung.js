/* =============================================================
   app/dozent-auswertung.js – Rechenlogik der Dozentenansicht (docs/app/FORTSCHRITT.md).
   Nur reine Funktionen ohne DOM und Netz, je Frage eine: Stand je Aufgabe, Konto × Termin, Handlungsbedarf,
   Kopfzahlen, wer hängt, Aufgaben-Kennzahlen, Zuhause-Einordnung, Termine verschieben, Lösungsdaten, CSV.
   Liegt als globales KursDozentRechnen vor (Browser und node --test). Eingaben sind die Antwort von
   GET /api/dozent/kurs und kurs.json (mit den verschobenen Daten, KursApp.termine.anwenden).
   ============================================================= */
(function (global) {
  'use strict';

  var ZEITZONE = 'Europe/Berlin';
  var SCHAETZUNG = { leicht: 1, ging: 2, schwer: 3 };

  /* ── Zeit ────────────────────────────────────────────────── */
  function teile(iso) {
    var d = new Date(iso);
    if (!iso || isNaN(d)) return null;
    var t = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: ZEITZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(d).forEach(function (p) { t[p.type] = p.value; });
    return t;
  }
  /* Kalendertag 'JJJJ-MM-TT' in Europe/Berlin, sonst null */
  function tag(iso) { var t = teile(iso); return t ? t.year + '-' + t.month + '-' + t.day : null; }
  function zeitpunkt(iso) { var t = teile(iso); return t ? t.year + '-' + t.month + '-' + t.day + ' ' + t.hour + ':' + t.minute : ''; }
  function uhr(iso) { var t = teile(iso); return t ? t.hour + ':' + t.minute : ''; }
  /* 'JJJJ-MM-TT' -> '08.12.' */
  function kurzDatum(t) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(t || ''); return m ? m[3] + '.' + m[2] + '.' : ''; }
  function dauer(sek) {
    if (!(sek > 0)) return '';
    if (sek < 60) return Math.round(sek) + ' s';
    var min = Math.round(sek / 60);
    if (min < 60) return min + ' min';
    return Math.floor(min / 60) + ' h ' + (min % 60) + ' min';
  }

  /* ── Zahlen ──────────────────────────────────────────────── */
  function median(werte) {
    var w = (werte || []).filter(function (x) { return typeof x === 'number' && isFinite(x); }).sort(function (a, b) { return a - b; });
    if (!w.length) return null;
    var m = Math.floor(w.length / 2);
    return w.length % 2 ? w[m] : (w[m - 1] + w[m]) / 2;
  }
  /* häufigster Wert; bei Gleichstand der alphabetisch erste, damit die Anzeige nicht springt */
  function haeufigste(liste) {
    var n = Object.create(null), beste = null;
    (liste || []).forEach(function (x) { if (x) n[x] = (n[x] || 0) + 1; });
    Object.keys(n).sort().forEach(function (k) { if (beste === null || n[k] > n[beste]) beste = k; });
    return beste;
  }

  /* ── Aufgaben aus kurs.json ──────────────────────────────── */
  /* Gezählte Aufgaben beider Seiten mit prüfbaren Teilen, ohne Extra (Teil K, Knobelaufgaben).
     seite: nur im neuen Format von kurs.json; ohne sie steht die Aufgabe auf der Seite „Programmieren“. */
  function stationenVon(lektion) {
    return ((lektion && lektion.aufgaben) || []).filter(function (a) { return !a.knobel && a.teil !== 'K' && a.pruefbar && a.pruefbar.length; })
      .map(function (a) { return { id: a.id, titel: a.titel, teil: a.teil, seite: a.seite || 'programmieren', ids: a.pruefbar.slice() }; });
  }
  /* Pflicht: im Termin (A) und zu Hause (B) */
  function pflichtVon(lektion) {
    return stationenVon(lektion).filter(function (a) { return a.teil === 'A' || a.teil === 'B'; });
  }
  /* titel: kurs.json, fragen ({Kennung: Fragetext}); ohne Eintrag bleibt die Kennung */
  function quizTitel(id, titel) {
    if (titel && titel[id]) return titel[id];
    var m = /^quiz\.[^.]+\.(.+)$/.exec(id);
    return m ? 'Selbstcheck · Frage ' + m[1] : id;
  }
  function aktenIds(daten, nr, anfang) {
    var ids = Object.create(null);
    Object.keys((daten && daten.akten) || {}).forEach(function (s) {
      Object.keys((daten.akten[s] || {})[nr] || {}).forEach(function (id) { if (id.indexOf(anfang) === 0) ids[id] = 1; });
    });
    return Object.keys(ids).sort(function (a, b) { return a.localeCompare(b, 'de', { numeric: true }); });
  }
  /* Selbstcheck: was in den Akten vorkommt, in der Reihenfolge der Seite (kurs.json, fragen) */
  function quizStationen(daten, nr, titel) {
    var reihe = Object.keys(titel || {});
    var ort = function (id) { var i = reihe.indexOf(id); return i < 0 ? reihe.length : i; };
    return aktenIds(daten, nr, 'quiz.').sort(function (a, b) { return ort(a) - ort(b); })
      .map(function (id) { return { id: id, titel: quizTitel(id, titel), teil: 'Q', ids: [id] }; });
  }

  /* Prüfbare Aufgaben außerhalb der Stationen (kurs.json, weitere): die der Lerneinheit immer, Knobel- und nicht gezählte
     Laboraufgaben nur, wenn jemand daran gearbeitet hat */
  function weitereStationen(daten, lektion) {
    var akten = (daten && daten.akten) || {};
    return ((lektion && lektion.weitere) || []).filter(function (a) {
      return a.teil === 'L' || Object.keys(akten).some(function (s) { return !!((akten[s] || {})[lektion.nr] || {})[a.id]; });
    }).map(function (a) { return { id: a.id, titel: a.titel, teil: a.teil, anker: a.anker || null, ids: [a.id] }; });
  }
  /* alles, was in „Jetzt“ und „Aufgaben“ zählt: Lerneinheit, Labor und Training, Freiwilliges, Selbstcheck */
  function alleStationen(daten, lektion) {
    var weitere = weitereStationen(daten, lektion);
    var lerneinheit = weitere.filter(function (a) { return a.teil === 'L'; });
    var rest = weitere.filter(function (a) { return a.teil !== 'L'; });
    /* „Fehler finden“, das es auf der Seite nicht (mehr) gibt: je Lektion durchnummeriert */
    var fehler = aktenIds(daten, lektion && lektion.nr, 'fehler.')
      .filter(function (id) { return !weitere.some(function (a) { return a.id === id; }); })
      .map(function (id, i) { return { id: id, titel: 'Fehler finden ' + (i + 1), teil: 'A', ids: [id] }; });
    return lerneinheit.concat(stationenVon(lektion), rest, fehler, quizStationen(daten, lektion && lektion.nr, lektion && lektion.fragen));
  }

  /* ── Stand einer Person an einer Station ─────────────────── */
  function arten(akte) {
    var f = ((akte && akte.log) || []).filter(function (z) { return !z[1] && z[4]; }).map(function (z) { return z[4]; });
    if (!f.length && akte && akte.e) f.push(akte.e);
    return f;
  }
  function stand(station, akten, geloest) {
    var r = { status: 'offen', n: 0, f: 0, a: 0, t: 0, nl: null, l: null, h: null, s: null, e: null, m: null, fehler: [] };
    var offenIds = 0, aktiv = false, zMax = '', alleL = true, lMax = '', nlSumme = 0, alleNl = true;
    station.ids.forEach(function (id) {
      var x = (akten || {})[id];
      var fertig = (geloest || []).indexOf(id) >= 0 || !!(x && x.l);
      if (fertig) aktiv = true; else offenIds++;
      if (x && x.l) { if (x.l > lMax) lMax = x.l; } else alleL = false;
      if (x && x.nl != null) nlSumme += x.nl; else alleNl = false;
      if (!x) return;
      aktiv = true;
      r.n += x.n || 0; r.f += x.f || 0; r.a += x.a || 0; r.t += x.t || 0;
      if (x.h && !fertig && (!r.h || x.h < r.h)) r.h = x.h;
      if (x.s && (!r.s || x.s < r.s)) r.s = x.s;
      if (x.e && (x.z || '') >= zMax) { r.e = x.e; zMax = x.z || ''; }
      if (x.m && (SCHAETZUNG[x.m] || 0) > (SCHAETZUNG[r.m] || 0)) r.m = x.m;
      r.fehler = r.fehler.concat(arten(x));
    });
    if (!offenIds) {
      r.status = 'geloest';
      r.l = alleL ? lMax : null;   /* ohne Zeit: schon vor dem Mitmachen gelöst */
      r.nl = alleNl ? nlSumme : null;
    } else if (r.h) r.status = 'haengt';
    else if (aktiv) r.status = 'arbeit';
    return r;
  }
  function standVon(daten, id, nr, station) {
    return stand(station, ((daten.akten || {})[id] || {})[nr], ((daten.geloest || {})[id] || {})[nr]);
  }

  /* ── Personen ────────────────────────────────────────────── */
  /* Die feste Nummer (nr) kommt vom Server; ohne sie zählt die Reihenfolge des Beitritts */
  function personen(daten) {
    var liste = ((daten && daten.studierende) || []).slice().sort(function (a, b) {
      return (a.nr || 0) - (b.nr || 0) || String(a.seit || '').localeCompare(String(b.seit || '')) || String(a.id).localeCompare(String(b.id));
    });
    var namen = Object.create(null);
    liste.forEach(function (s) { namen[s.name] = (namen[s.name] || 0) + 1; });
    return liste.map(function (s, i) {
      return { id: s.id, nr: s.nr || i + 1, name: s.name || '', kuerzel: s.kuerzel || '', doppelt: namen[s.name] > 1 };
    });
  }
  function kontoName(nr) { return 'Konto ' + (nr < 10 ? '0' : '') + nr; }
  function anzeigeName(p, zeigen) {
    if (!zeigen || !p.name) return kontoName(p.nr);
    return p.doppelt && p.kuerzel ? p.name + ' (' + p.kuerzel + ')' : p.name;
  }

  /* ── Jetzt (Hörsaal) ─────────────────────────────────────── */
  var HOECHSTENS = 5;
  function jetzt(daten, nr, stationen) {
    var leute = personen(daten);
    var aufgaben = stationen.map(function (s) {
      var z = { station: s, geloest: 0, arbeit: 0, haengt: 0, fehlerart: null }, fehler = [];
      leute.forEach(function (p) {
        var x = standVon(daten, p.id, nr, s);
        if (x.status !== 'offen') z[x.status]++;
        fehler = fehler.concat(x.fehler);
      });
      z.fehlerart = haeufigste(fehler);
      return z;
    });
    var haengen = [], versuche = [];
    leute.forEach(function (p) {
      var h = null, v = null, summe = 0, wartend = [];
      stationen.forEach(function (s) {
        var x = standVon(daten, p.id, nr, s);
        if (x.status === 'geloest' || x.status === 'offen') return;
        summe += x.f;
        if (x.status === 'haengt') wartend.push({ s: s, x: x });
        if (x.status === 'haengt' && (!h || x.h < h.x.h)) h = { s: s, x: x };
        if (x.f > 0 && (!v || x.f > v.x.f)) v = { s: s, x: x };
      });
      if (h) haengen.push({ person: p, station: h.s, art: 'haengt', f: h.x.f, e: h.x.e, h: h.x.h, summe: summe,
        weitere: wartend.filter(function (w) { return w.s !== h.s; }).sort(function (a, b) { return a.x.h.localeCompare(b.x.h); }).map(function (w) { return w.s; }) });
      else if (v) versuche.push({ person: p, station: v.s, art: 'versuche', f: v.x.f, e: v.x.e, h: null, summe: summe, weitere: [] });
    });
    haengen.sort(function (a, b) { return b.h.localeCompare(a.h) || a.person.nr - b.person.nr; });   /* neueste zuerst: Sie darf nicht abgeschnitten werden */
    versuche.sort(function (a, b) { return b.summe - a.summe || a.person.nr - b.person.nr; });
    return { aufgaben: aufgaben, personen: haengen.concat(versuche).slice(0, HOECHSTENS) };
  }

  /* ── Aufgaben („wo hakt es“) ─────────────────────────────── */
  function aufgaben(daten, nr, stationen) {
    var leute = personen(daten);
    var zeilen = stationen.map(function (s, i) {
      var z = { station: s, reihe: i, begonnen: 0, geloest: 0, haengt: 0, schwer: 0, mitTipp: 0, quote: null }, versuche = [], zeit = [], fehler = [];
      leute.forEach(function (p) {
        var x = standVon(daten, p.id, nr, s);
        if (x.status === 'offen') return;
        z.begonnen++;
        if (x.status === 'geloest') z.geloest++;
        if (x.status === 'haengt') z.haengt++;
        if (x.m === 'schwer') z.schwer++;
        if (x.t > 0) z.mitTipp++;
        if (x.n > 0) versuche.push(x.n);
        if (x.a > 0) zeit.push(x.a);
        fehler = fehler.concat(x.fehler);
      });
      z.quote = z.begonnen ? z.geloest / z.begonnen : null;
      z.medianVersuche = median(versuche);
      z.medianZeit = median(zeit);
      z.fehlerart = haeufigste(fehler);
      return z;
    });
    /* zuerst, woran die meisten noch sitzen; dann niedrige Quote, viele Versuche; Unbegonnenes zuletzt */
    return zeilen.sort(function (a, b) {
      return (b.begonnen ? 1 : 0) - (a.begonnen ? 1 : 0)
        || (b.begonnen - b.geloest) - (a.begonnen - a.geloest)
        || (a.quote || 0) - (b.quote || 0)
        || (b.medianVersuche || 0) - (a.medianVersuche || 0)
        || b.schwer - a.schwer
        || a.reihe - b.reihe;
    });
  }

  /* die Aufgaben mit den meisten Schwierigkeiten (für „Vorbereiten“): in der Reihenfolge von aufgaben() */
  function schwierigste(daten, nr, stationen, anzahl) {
    return aufgaben(daten, nr, stationen).filter(function (z) { return z.begonnen > z.geloest; }).slice(0, anzahl || 3);
  }

  /* Stand der Aufgaben an einem Tag: gezählt wird nur, wer an diesem Tag an der Aufgabe gearbeitet hat */
  function standAmTag(daten, nr, stationen, amTag) {
    var leute = personen(daten);
    return stationen.map(function (s) {
      var z = { station: s, geloest: 0, arbeit: 0, haengt: 0, fehlerart: null }, fehler = [];
      leute.forEach(function (p) {
        var akten = ((daten.akten || {})[p.id] || {})[nr] || {};
        if (!s.ids.some(function (id) { return akten[id] && tag(akten[id].z) === amTag; })) return;
        var x = standVon(daten, p.id, nr, s);
        if (x.status !== 'offen') z[x.status]++;
        fehler = fehler.concat(x.fehler);
      });
      z.fehlerart = haeufigste(fehler);
      return z;
    });
  }

  /* ── Wer hängt ───────────────────────────────────────────── */
  /* Offene „Ich hänge“ über alle Termine, neueste zuerst; je Konto und Aufgabe ein Eintrag.
     aufgaben und seit gehen an PUT /api/dozent/erledigt ({id, termin, aufgaben, bis: seit}). */
  function haengt(daten, kurs, jetztMs) {
    var liste = [];
    personen(daten).forEach(function (p) {
      ((kurs && kurs.lektionen) || []).forEach(function (lektion) {
        var akten = ((daten.akten || {})[p.id] || {})[lektion.nr];
        if (!akten) return;
        alleStationen(daten, lektion).forEach(function (s) {
          var x = standVon(daten, p.id, lektion.nr, s);
          if (x.status !== 'haengt') return;
          var offen = s.ids.filter(function (id) { return akten[id] && akten[id].h; });
          var seit = offen.map(function (id) { return akten[id].h; }).sort().pop();
          liste.push({ person: p, nr: lektion.nr, station: s, aufgaben: offen, seit: seit,
            wartet: Math.max(0, Math.round((jetztMs - Date.parse(seit)) / 1000)), f: x.f, e: x.e });
        });
      });
    });
    return liste.sort(function (a, b) { return b.seit.localeCompare(a.seit) || a.person.nr - b.person.nr; });
  }

  /* ── Konto × Termin ──────────────────────────────────────── */
  /* Termine mit Seiten, deren Tag erreicht ist, nach Datum: [{nr, tag}] */
  function gehalten(kurs, heute) {
    return ((kurs && kurs.lektionen) || []).map(function (l) { return { nr: l.nr, tag: terminDaten(kurs, l.nr).vorlesung }; })
      .filter(function (t) { return t.tag && t.tag <= heute; })
      .sort(function (a, b) { return a.tag.localeCompare(b.tag); });
  }
  /* {x, y: Pflicht x von y, zuletzt: ISO|null, aktiv: Sekunden, laeufe: Prüfläufe} eines Kontos in einem Termin */
  function zelle(daten, lektion, id) {
    var akten = ((daten.akten || {})[id] || {})[lektion.nr] || {};
    var pflicht = pflichtVon(lektion);
    var z = { x: 0, y: pflicht.length, zuletzt: null, aktiv: 0, laeufe: 0 };
    pflicht.forEach(function (s) { if (standVon(daten, id, lektion.nr, s).status === 'geloest') z.x++; });
    Object.keys(akten).forEach(function (k) {
      var a = akten[k];
      z.aktiv += a.a || 0;
      z.laeufe += a.n || 0;
      if (a.z && a.z > (z.zuletzt || '')) z.zuletzt = a.z;
    });
    return z;
  }
  /* Tag der letzten Aktivität eines Kontos, egal in welchem Termin: {zuletzt: ISO|null, geloestAm: ISO|null} */
  function spur(daten, id) {
    var r = { zuletzt: null, geloestAm: null };
    var je = (daten.akten || {})[id] || {};
    Object.keys(je).forEach(function (nr) {
      Object.keys(je[nr]).forEach(function (k) {
        var a = je[nr][k];
        if (a.z && a.z > (r.zuletzt || '')) r.zuletzt = a.z;
        if (a.l && a.l > (r.geloestAm || '')) r.geloestAm = a.l;
      });
    });
    return r;
  }
  /* Seit zwei Terminen nichts gelöst: kein Lösen seit dem Tag des vorletzten Termins und in beiden Terminen keine
     gelöste Pflichtaufgabe (die kann ohne Zeit sein, wenn sie vor dem Mitmachen gelöst wurde) */
  function stillSeit(daten, kurs, id, termine) {
    if (termine.length < 2) return false;
    var zwei = termine.slice(-2);
    var am = tag(spur(daten, id).geloestAm);
    if (am && am >= zwei[0].tag) return false;
    return !(kurs.lektionen || []).some(function (l) {
      return zwei.some(function (t) { return t.nr === l.nr; }) && zelle(daten, l, id).x > 0;
    });
  }
  /* Handlungsbedarf zuerst: seit zwei Terminen nichts gelöst, dann kleiner Anteil der Pflicht in den gehaltenen
     Terminen, dann am längsten ohne Aktivität, dann die Nummer */
  function handlungsbedarf(a, b) {
    return (b.still ? 1 : 0) - (a.still ? 1 : 0)
      || (a.y ? a.x / a.y : 1) - (b.y ? b.x / b.y : 1)
      || String(a.zuletzt || '').localeCompare(String(b.zuletzt || ''))
      || a.person.nr - b.person.nr;
  }
  /* {spalten: [nr], zeilen: [{person, termine: {nr: Zelle}, x, y (nur gehaltene Termine), zuletzt, still}]}.
     Spalten: gehaltene Termine und solche, in denen schon jemand gearbeitet hat. */
  function kontoTabelle(daten, kurs, heute) {
    var termine = gehalten(kurs, heute);
    var war = Object.create(null);
    termine.forEach(function (t) { war[t.nr] = true; });
    var leute = personen(daten);
    var lektionen = ((kurs && kurs.lektionen) || []).filter(function (l) {
      return war[l.nr] || leute.some(function (p) { return ((daten.akten || {})[p.id] || {})[l.nr] || ((daten.geloest || {})[p.id] || {})[l.nr]; });
    });
    var zeilen = leute.map(function (p) {
      var z = { person: p, termine: {}, x: 0, y: 0, zuletzt: spur(daten, p.id).zuletzt, still: stillSeit(daten, kurs, p.id, termine) };
      lektionen.forEach(function (l) {
        var c = z.termine[l.nr] = zelle(daten, l, p.id);
        if (war[l.nr]) { z.x += c.x; z.y += c.y; }
      });
      return z;
    });
    return { spalten: lektionen.map(function (l) { return l.nr; }), zeilen: zeilen.sort(handlungsbedarf) };
  }

  /* Klick auf ein Konto: je Aufgabe eines Termins gelöst, Prüfläufe, aktive Zeit, Tipps, häufigster Fehler */
  function kontoAufgaben(daten, lektion, id) {
    return alleStationen(daten, lektion).map(function (s) {
      var x = standVon(daten, id, lektion.nr, s);
      return { station: s, status: x.status, laeufe: x.n, aktiv: x.a, tipps: x.t, fehlerart: haeufigste(x.fehler), loesung: loesungText(x.s) };
    });
  }
  /* Neutral: nur, dass und wann. Ob das vor oder nach einer Freigabe war, sagt nichts über die Arbeit. */
  function loesungText(iso) { var t = tag(iso); return t ? 'Musterlösung geöffnet am ' + kurzDatum(t) : ''; }

  /* ── Kopfzahlen ──────────────────────────────────────────── */
  /* {aktiv: Konten mit Aktivität seit dem letzten Termin, kursgroesse, zuhause: Konten mit allem Zuhause des
     Termins zuhauseTermin (der letzte vor heute), still: seit zwei Terminen nichts gelöst, nichtDabei} */
  function kopfzahlen(daten, kurs, heute, kursgroesse) {
    var termine = gehalten(kurs, heute), leute = personen(daten);
    var letzter = termine[termine.length - 1];
    var vorige = termine.filter(function (t) { return t.tag < heute; }).pop();
    var lektion = vorige && (kurs.lektionen || []).filter(function (l) { return l.nr === vorige.nr; })[0];
    var haus = lektion ? pflichtVon(lektion).filter(function (s) { return s.teil === 'B'; }) : [];
    return {
      aktiv: leute.filter(function (p) {
        var t = tag(spur(daten, p.id).zuletzt);
        return !!t && !!letzter && t >= letzter.tag;
      }).length,
      kursgroesse: kursgroesse || null,
      zuhause: haus.length ? leute.filter(function (p) {
        return haus.every(function (s) { return standVon(daten, p.id, vorige.nr, s).status === 'geloest'; });
      }).length : null,
      zuhauseTermin: haus.length ? vorige.nr : null,
      still: leute.filter(function (p) { return stillSeit(daten, kurs, p.id, termine); }).length,
      nichtDabei: kursgroesse ? Math.max(0, kursgroesse - leute.length) : null
    };
  }

  /* ── Termine und Lösungen ────────────────────────────────── */
  function tagPlus(iso, tage) {
    var d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + tage);
    return d.toISOString().slice(0, 10);
  }
  function planNr(t) { return t.lektion || t.entwurf || 'V' + t.kennung; }
  /* Neues Vorlesungsdatum eines Termins als Körper für PUT /api/kurs/aktuell ({termine: …}).
     kurs: mit verschobenen Daten; geplant: kurs.json; eingestellt: Feld termine aus /api/kurs/aktuell.
     mitziehen: alle folgenden Termine mit Datum rücken um gleich viele Tage mit. Ein leeres Datum stellt
     nur diesen Termin auf den Plan zurück. */
  function verschieben(kurs, geplant, eingestellt, nr, datum, mitziehen) {
    var liste = kurs.termine || [], i, aendern = {};
    for (i = 0; i < liste.length && planNr(liste[i]) !== nr; i++);
    var alt = liste[i] && liste[i].freigabe;
    var tage = alt && datum ? Math.round((Date.parse(datum) - Date.parse(alt)) / 86400000) : 0;
    function eintrag(k, ab, loesungenAb) {
      var t = {}, plan = (geplant.termine || []).filter(function (x) { return planNr(x) === k; })[0];
      if (ab && ab !== (plan && plan.freigabe)) t.ab = ab;
      if (loesungenAb) t.loesungenAb = loesungenAb;
      aendern[k] = t.ab || t.loesungenAb ? t : null;
    }
    eintrag(nr, datum, null);
    if (!mitziehen || !tage) return aendern;
    liste.slice(i + 1).forEach(function (t) {
      var k = planNr(t), loes = ((eingestellt || {})[k] || {}).loesungenAb;
      if (t.freigabe) eintrag(k, tagPlus(t.freigabe, tage), loes && tagPlus(loes, tage));
    });
    return aendern;
  }
  /* Ab wann die Lösungen eines Termins sichtbar sind: {ab (im Termin und Extra), zuhause}; null = gesperrt.
     Dieselbe Regel wie app/loesungen.js: Zuhause ab dem nächsten Termin, für Termin 01 bis 04 ab dem Folgetag. */
  function loesungsDaten(kurs, eingestellt, nr) {
    var vorlesung = terminDaten(kurs, nr).vorlesung;
    var ab = ((eingestellt || {})[nr] || {}).loesungenAb || (vorlesung ? tagPlus(vorlesung, 1) : null);
    if (/^V0[1-4]$/.test(nr)) return { ab: ab, zuhause: ab };
    var folge = terminDaten(kurs, nr).folge;
    return { ab: ab, zuhause: ab && folge ? (folge > ab ? folge : ab) : null };
  }

  /* ── Hausaufgaben ────────────────────────────────────────── */
  /* Vorlesungsdatum des Termins und des Folgetermins (kurs.json, Plan; sonst null) */
  function terminDaten(kurs, nr) {
    var plan = (kurs && kurs.termine) || [], lektionen = (kurs && kurs.lektionen) || [], i, k;
    for (i = 0; i < plan.length; i++) {
      if (plan[i].lektion === nr) return { vorlesung: plan[i].freigabe || null, folge: (plan[i + 1] && plan[i + 1].freigabe) || null };
    }
    for (k = 0; k < lektionen.length; k++) {
      if (lektionen[k].nr === nr) return { vorlesung: lektionen[k].freigabe || null, folge: (lektionen[k + 1] && lektionen[k + 1].freigabe) || null };
    }
    return { vorlesung: null, folge: null };
  }
  function einordnung(x, daten) {
    if (!x || x.status !== 'geloest') return { art: 'offen', tag: null };
    var t = tag(x.l);
    if (!t) return { art: 'ohne-zeit', tag: null };
    var v = daten && daten.vorlesung, f = daten && daten.folge;
    if (!v) return { art: 'ohne-datum', tag: t };
    if (t < v) return { art: 'vorher', tag: t };
    if (t === v) return { art: 'vorlesung', tag: t };
    if (f && t > f) return { art: 'nach', tag: t };
    return { art: 'zwischen', tag: t };
  }
  function einordnungText(e) {
    switch (e.art) {
      case 'vorher': return 'vor der Vorlesung (' + kurzDatum(e.tag) + ')';
      case 'vorlesung': return 'am Vorlesungstag';
      case 'zwischen': return 'zwischen den Terminen (' + kurzDatum(e.tag) + ')';
      case 'nach': return 'erst nach dem Folgetermin (' + kurzDatum(e.tag) + ')';
      case 'ohne-datum': return 'gelöst am ' + kurzDatum(e.tag);
      case 'ohne-zeit': return 'gelöst, Zeitpunkt unbekannt';
      default: return 'offen';
    }
  }

  /* ── CSV ─────────────────────────────────────────────────── */
  /* Tabellenprogramme führen Zellen aus, die mit = + - @ Tab oder CR beginnen: Hochkomma davor */
  function csvZelle(wert) {
    var s = wert === null || wert === undefined ? '' : String(wert);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[";\r\n\t]/.test(s) || /^\s|\s$/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function csv(zeilen) {
    return zeilen.map(function (z) { return z.map(csvZelle).join(';'); }).join('\r\n') + '\r\n';
  }
  var TEIL_NAME = { L: 'Theorie', A: 'Im Termin', B: 'Zu Hause', K: 'Extra', Q: 'Prüf dich' };
  function teilName(teil) { return TEIL_NAME[teil] || ''; }
  var STATUS_TEXT = { geloest: 'gelöst', haengt: 'hängt', arbeit: 'in Arbeit', offen: 'offen' };
  var CSV_KOPF = ['Konto', 'Name', 'Kürzel', 'Termin', 'Teil', 'Aufgabe', 'Kennung', 'Stand', 'Prüfläufe', 'Nicht bestanden',
    'Erstmals gelöst', 'Versuche bis gelöst', 'Aktive Sekunden', 'Tipps', 'Musterlösung geöffnet', 'Fehlerart', 'Einschätzung', 'Zuhause'];
  /* eine Zeile je Konto und Aufgabe, an der gearbeitet wurde oder die für zu Hause ist */
  function csvZeilen(daten, kurs) {
    var zeilen = [CSV_KOPF];
    var leute = personen(daten);
    ((kurs && kurs.lektionen) || []).forEach(function (lektion) {
      var nr = lektion.nr, termin = terminDaten(kurs, nr);
      var stationen = alleStationen(daten, lektion);
      leute.forEach(function (p) {
        stationen.forEach(function (s) {
          var x = standVon(daten, p.id, nr, s);
          if (x.status === 'offen' && s.teil !== 'B') return;
          zeilen.push([kontoName(p.nr), p.name, p.kuerzel, lektion.terminLang || nr, teilName(s.teil),
            s.titel, s.id, STATUS_TEXT[x.status], x.n, x.f, x.l ? zeitpunkt(x.l) : '', x.nl === null ? '' : x.nl, x.a, x.t,
            x.s ? zeitpunkt(x.s) : '',
            x.e || '', x.m || '', s.teil === 'B' ? einordnungText(einordnung(x, termin)) : '']);
        });
      });
    });
    return zeilen;
  }

  /* ── Startcheck ──────────────────────────────────────────── */
  var FRAGEN_MAX = 5, TEXT_MAX = 500, CODE_MAX = 2000, ANTWORT_MAX = 200;
  /* null, wenn die Fragen gespeichert werden können, sonst ein Satz für die Oberfläche */
  function pruefeFragen(fragen) {
    if (!fragen || !fragen.length) return 'Lege mindestens eine Frage an.';
    if (fragen.length > FRAGEN_MAX) return 'Höchstens ' + FRAGEN_MAX + ' Fragen.';
    for (var i = 0; i < fragen.length; i++) {
      var f = fragen[i], nr = 'Frage ' + (i + 1) + ': ';
      if (!String(f.text || '').trim()) return nr + 'Der Fragetext fehlt.';
      if (String(f.text).length > TEXT_MAX) return nr + 'Der Fragetext ist länger als ' + TEXT_MAX + ' Zeichen.';
      if (String(f.code || '').length > CODE_MAX) return nr + 'Der Code ist länger als ' + CODE_MAX + ' Zeichen.';
      if (!String(f.antwort || '').trim()) return nr + 'Die richtige Antwort fehlt.';
      if (String(f.antwort).length > ANTWORT_MAX) return nr + 'Die Antwort ist länger als ' + ANTWORT_MAX + ' Zeichen.';
    }
    return null;
  }

  /* Zeilen des Codefelds im Startcheck-Editor: so viele wie der Code, mindestens 4, höchstens 14 */
  function codeZeilen(code) { return Math.min(14, Math.max(4, String(code || '').split('\n').length)); }
  /* Beginnt das Speichern einen neuen Durchgang? Wie naechster() in api/src/lib/startcheck.js */
  function neuerDurchgang(doc, offen, termin, fragen) {
    var gestellt = function (liste) { return JSON.stringify((liste || []).map(function (f) { return [f.id, f.text, f.code || '']; })); };
    return !!offen && (!doc || !doc.offen || doc.termin !== termin || gestellt(doc.fragen) !== gestellt(fragen));
  }

  global.KursDozentRechnen = {
    tag: tag, zeitpunkt: zeitpunkt, uhr: uhr, kurzDatum: kurzDatum, dauer: dauer,
    median: median, haeufigste: haeufigste,
    schwierigste: schwierigste, standAmTag: standAmTag, haengt: haengt, kontoTabelle: kontoTabelle, kontoAufgaben: kontoAufgaben,
    kopfzahlen: kopfzahlen, verschieben: verschieben, loesungsDaten: loesungsDaten, loesungText: loesungText, kontoName: kontoName,
    stationenVon: stationenVon, pflichtVon: pflichtVon, weitereStationen: weitereStationen, alleStationen: alleStationen, teilName: teilName,
    quizStationen: quizStationen, quizTitel: quizTitel,
    stand: stand, standVon: standVon, STATUS_TEXT: STATUS_TEXT,
    personen: personen, anzeigeName: anzeigeName,
    jetzt: jetzt, aufgaben: aufgaben,
    terminDaten: terminDaten, einordnung: einordnung, einordnungText: einordnungText,
    csvZelle: csvZelle, csv: csv, csvZeilen: csvZeilen,
    pruefeFragen: pruefeFragen, codeZeilen: codeZeilen, neuerDurchgang: neuerDurchgang, FRAGEN_MAX: FRAGEN_MAX, TEXT_MAX: TEXT_MAX, CODE_MAX: CODE_MAX, ANTWORT_MAX: ANTWORT_MAX
  };
})(typeof window !== 'undefined' ? window : globalThis);
