'use strict';
// Ablage: EINE Schnittstelle, zwei Umsetzungen.
//
//   ablage()  → Objekt mit den fachlichen Operationen (unten "Fachliche Schnittstelle").
//               Wählt beim ersten Aufruf die Umsetzung:
//               - COSMOS_VERBINDUNG gesetzt          → Cosmos DB (Datenbank COSMOS_DATENBANK, Standard 'lernapp')
//               - sonst lokal (siehe umgebung.js) und ABLAGE=datei|speicher → Datei bzw. Arbeitsspeicher
//               - sonst                               → wirft 503 'ablage-fehlt' (nie stiller Arbeitsspeicher)
//
// Die Umsetzungen ("Backends") bieten nur wenige primitive Operationen mit optimistischer
// Sperre (ETag) bzw. atomarem, bedingtem Patch. Die Regel "neuester gewinnt" und die
// Obergrenzen stecken einmal hier oben und gelten für beide.
//
// Dokumente:
//   eintraege  (Partition /benutzerId)  {id: pfad mit '/'→'|', benutzerId, pfad, wert?, groesse, geaendert,
//                                        geschrieben, geloescht, ttl?}   Löschmarken verfallen nach 180 Tagen (ttl),
//                                        Akten, Startcheck-Antworten und Wettbewerbsabgaben am 30.09.2027 (ttl)
//                                        Wettbewerb je Konto unter 'inf-mb/wettbewerb/lichtspur', nur vom Server
//                                        geschrieben, nie an den Browser abgeglichen:
//                                        wert {zustimmung:{version, am}, gewaehlt, naechste, fassungen:[{nr, satz, am, code}]}
//   benutzer   (Partition /id)          {id: benutzerId, anzeigename, angelegt, letzterZugriff,
//                                        kursname?, zustimmung?: {version, am}, widerrufen?, loeschenOffen?}
//                                       dazu 'kurs-einstellung' {aktuell, loesungen, termine, kursgroesse?},
//                                       'startcheck' {offen, termin, fragen, gestellt, durchgang, seit},
//                                       'konto-nummern' {nummern, hoechste} und 'hilfe-erledigt' {eintraege}
//                                       'wettbewerb-lichtspur' {offen, seit, namen:{<benutzerId>:{name, gesperrt?}},
//                                       gesperrt:[Vergleichsform], ergebnis: null|{am, fahrten, von, feld}, ttl} (verfällt am 30.09.2027)
//   geteilt    (Partition /id)          {id, benutzerId, titel, code, lektion, autor, erstellt}
//   zaehler    (Partition /id)          Tageszähler {id, benutzerId|null, n}  (verfallen über die Container-TTL, 8 Tage)
//                                       Kontozähler {id: 'konto:<benutzerId>', n, b, g, geprueft, ttl: -1, geloeschtAm?}
//
// Kontozähler: n = lebende Einträge (ohne Löschmarken), b = Bytes aller Eintragswerte, g = geteilte
// Programme. Grenzen werden VOR dem Schreiben atomar reserviert (bedingtes Patch mit incr), bei
// Misserfolg des Schreibens zurückgegeben und beim Löschen freigegeben. Weicht der Zähler durch einen
// Abbruch zwischen beiden Schritten ab, zählt der Server höchstens alle 10 Minuten nach, sobald die
// Grenze erreicht scheint. Nach dem Löschen eines Kontos bleibt der Kontozähler 30 Tage als
// Löschvermerk (geloeschtAm) stehen: Einträge, die vor dem Löschen geändert wurden (alte Geräte),
// werden abgelehnt statt das Konto neu zu füllen.
//
// Abgleich 'seit': gefiltert wird nach _ts (Zeitpunkt des Commits in Cosmos, Sekunden), nicht nach
// einer vor dem Schreiben gesetzten Zeit. serverzeit liegt SEIT_SICHERHEIT_MS zurück (Replikatverzug,
// Uhrenabweichung zwischen Function und Datenbank); Doppelte sind möglich und harmlos.

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { wirf, cosmosStatus } = require('./antwort');
const { istLokal, ablageWunsch } = require('./umgebung');
const { GRENZEN, bytes } = require('./pruefen');
const wettbewerb = require('./wettbewerb');

const MAX_EINTRAEGE = 5000;
const MAX_GETEILT = 50;
const MAX_KONTO_BYTES = GRENZEN.KONTO_BYTES;
const PARALLEL = 10;                         // gleichzeitige Schreibvorgänge je Anfrage
const LOESCHMARKE_TTL_S = 180 * 24 * 3600;   // Löschmarken verfallen nach 180 Tagen
const KONTO_VERMERK_TTL_S = 30 * 24 * 3600;  // Löschvermerk eines gelöschten Kontos
const NACHZAEHLEN_MS = 10 * 60 * 1000;
const AUFZEICHNUNG_ENDE_MS = Date.parse('2027-09-30T00:00:00Z');   // dann verfallen Akten, Startcheck-Antworten und Wettbewerbsabgaben
const ZUSTIMMUNG_VERSION = 1;
const FEHLT = Symbol('fehlt');

function seitSicherheitMs() {
  const n = Number.parseInt(process.env.ABGLEICH_SICHERHEIT_MS, 10);
  return Number.isFinite(n) && n >= 0 ? n : 5000;
}

class Konflikt extends Error {
  constructor() { super('Konflikt'); this.name = 'Konflikt'; }
}

// ---------------------------------------------------------------- Hilfen

function idAusPfad(p) { return p.replace(/\//g, '|'); }
/** Akte je Aufgabe und Gerät: inf-mb/<lektion>/akte:<aufgabenId>:<geraet> */
const istAkte = (p) => String(p).split('/')[2]?.startsWith('akte:') === true;
/** Startcheck-Antworten: schreibt und liest nur der Server, sie gehen nie an den Browser der Studierenden. */
const istStartcheck = (p) => String(p).startsWith('inf-mb/startcheck/');
/** Pfade, die nur der Server führt: Sie gehen nie in den Abgleich mit dem Browser. */
const istServerpfad = (p) => istStartcheck(p) || String(p).startsWith('inf-mb/wettbewerb/');
const restTtlSekunden = () => Math.max(1, Math.floor((AUFZEICHNUNG_ENDE_MS - Date.now()) / 1000));
function kontoId(bid) { return `konto:${bid}`; }

function ohneSystemfelder(doc) {
  if (!doc) return doc;
  const o = {};
  for (const k of Object.keys(doc)) if (!k.startsWith('_')) o[k] = doc[k];
  return o;
}

function kopie(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
const sekunden = (ms) => Math.floor(ms / 1000);

async function parallel(liste, n, fn) {
  const erg = new Array(liste.length);
  let i = 0;
  async function arbeiter() {
    while (i < liste.length) { const k = i++; erg[k] = await fn(liste[k], k); }
  }
  await Promise.all(Array.from({ length: Math.min(n, liste.length) }, arbeiter));
  return erg;
}

/** Eintrag für Antworten: {pfad, wert, geaendert, geloescht}; Löschmarken ohne wert. */
function eintragAusgabe(doc) {
  if (doc.geloescht) return { pfad: doc.pfad, geaendert: doc.geaendert, geloescht: true };
  return { pfad: doc.pfad, wert: doc.wert, geaendert: doc.geaendert, geloescht: false };
}

function wertGroesse(wert) { return bytes(JSON.stringify(wert)); }
function docGroesse(doc) {
  if (!doc || doc.geloescht) return 0;
  return Number.isFinite(doc.groesse) ? doc.groesse : wertGroesse(doc.wert);
}

function neueGeteiltId() {
  // 8 Byte Zufall → base64url (11 Zeichen) → erste 10 Zeichen = 60 Bit, URL-sicher
  return crypto.randomBytes(8).toString('base64url').slice(0, 10);
}

/** Bedingung und Operationen für eine Kontozähler-Änderung (gemeinsam für beide Backends). */
function kontoPatch(aend, grenzen) {
  const felder = Object.entries(aend).filter(([, v]) => v !== 0);
  const plus = felder.filter(([, v]) => v > 0);
  const bedingung = plus.length
    ? 'FROM c WHERE ' + plus.map(([k, v]) => `c.${k} <= ${Math.trunc(grenzen[k] - v)}`).join(' AND ')
    : null;
  const operationen = felder.map(([k, v]) => ({ op: 'incr', path: '/' + k, value: Math.trunc(v) }));
  return { bedingung, operationen, plus };
}

// ---------------------------------------------------------------- Backend: Arbeitsspeicher / Datei

function speicherBackend({ datei = null } = {}) {
  let stand = { eintraege: {}, benutzer: {}, geteilt: {}, zaehler: {} };
  let etagZaehler = 0;
  if (datei && fs.existsSync(datei)) {
    try { stand = JSON.parse(fs.readFileSync(datei, 'utf8')); } catch { /* kaputte Datei: neu beginnen */ }
    for (const k of ['eintraege', 'benutzer', 'geteilt', 'zaehler']) stand[k] = stand[k] || {};
  }
  function sichern() {
    if (!datei) return;
    fs.mkdirSync(path.dirname(datei), { recursive: true });
    const tmp = datei + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(stand));
    // Windows: Virenscanner oder Indexdienst halten die Zieldatei kurz offen (EPERM/EBUSY/EACCES beim
    // Umbenennen, gesehen im Emulator als 500 auf /api/abgleich). Kurz wiederholen, zuletzt direkt schreiben.
    for (let versuch = 0; ; versuch++) {
      try { fs.renameSync(tmp, datei); return; } catch (e) {
        if (!['EPERM', 'EBUSY', 'EACCES'].includes(e && e.code)) throw e;
        if (versuch >= 5) { fs.writeFileSync(datei, fs.readFileSync(tmp)); fs.rmSync(tmp, { force: true }); return; }
        const bis = Date.now() + 20 * (versuch + 1);
        while (Date.now() < bis) { /* kurz warten (synchron, nur lokale Datei-Ablage) */ }
      }
    }
  }
  const neuesEtag = () => `"e${++etagZaehler}-${Date.now()}"`;
  const mitSystem = (doc) => ({ ...kopie(doc), _etag: neuesEtag(), _ts: sekunden(Date.now()) });
  const part = (bid) => (stand.eintraege[bid] = stand.eintraege[bid] || {});

  return {
    art: datei ? 'datei' : 'speicher',

    async eLesenViele(bid, pfade) {
      const p = stand.eintraege[bid] || {};
      const m = new Map();
      for (const pf of pfade) {
        const d = p[idAusPfad(pf)];
        if (d) m.set(pf, { doc: kopie(ohneSystemfelder(d)), etag: d._etag });
      }
      return m;
    },
    async eSeit(bid, seitMs) {
      const p = stand.eintraege[bid] || {};
      const ab = seitMs === null ? null : sekunden(seitMs);
      return Object.values(p).filter((d) => ab === null || d._ts >= ab).map((d) => kopie(ohneSystemfelder(d)));
    },
    async eSchreiben(bid, doc, etag) {
      const p = part(bid);
      const cur = p[doc.id];
      if (etag === null ? cur : !cur || cur._etag !== etag) throw new Konflikt();
      p[doc.id] = mitSystem(doc);
      sichern();
    },
    async eZaehlen(bid) {
      const leb = Object.values(stand.eintraege[bid] || {}).filter((d) => !d.geloescht);
      return { n: leb.length, b: leb.reduce((s, d) => s + (Number(d.groesse) || 0), 0) };
    },
    async eAlleLoeschen(bid) {
      const n = Object.keys(stand.eintraege[bid] || {}).length;
      delete stand.eintraege[bid];
      sichern();
      return n;
    },
    async eNachPfaden(pfade) {
      const menge = new Set(pfade);
      const treffer = [];
      for (const p of Object.values(stand.eintraege)) {
        for (const d of Object.values(p)) {
          if (!d.geloescht && menge.has(d.pfad)) treffer.push({ benutzerId: d.benutzerId, pfad: d.pfad, wert: kopie(d.wert) });
        }
      }
      return treffer;
    },
    async eNachIds(pfade) { return this.eNachPfaden(pfade); },
    async eNachPraefix(praefix, bids) {
      const treffer = [];
      for (const bid of bids) {
        for (const d of Object.values(stand.eintraege[bid] || {})) {
          if (!d.geloescht && d.pfad.startsWith(praefix)) treffer.push({ benutzerId: d.benutzerId, pfad: d.pfad, wert: kopie(d.wert) });
        }
      }
      return treffer;
    },

    async bMitZustimmung() {
      return Object.values(stand.benutzer).filter((d) => d.zustimmung && typeof d.zustimmung === 'object')
        .map((d) => kopie({ id: d.id, kursname: d.kursname, zustimmung: d.zustimmung, angelegt: d.angelegt }));
    },
    async bLesen(id) {
      const d = stand.benutzer[id];
      return d ? { doc: kopie(ohneSystemfelder(d)), etag: d._etag } : null;
    },
    async bAnlegen(doc) {
      if (stand.benutzer[doc.id]) throw new Konflikt();
      stand.benutzer[doc.id] = mitSystem(doc);
      sichern();
    },
    async bErsetzen(doc, etag) {
      const cur = stand.benutzer[doc.id];
      if (!cur || cur._etag !== etag) throw new Konflikt();
      stand.benutzer[doc.id] = mitSystem(doc);
      sichern();
    },
    async bLoeschen(id) { delete stand.benutzer[id]; sichern(); },

    async gAnlegen(doc) {
      if (stand.geteilt[doc.id]) throw new Konflikt();
      stand.geteilt[doc.id] = kopie(doc);
      sichern();
    },
    async gLesen(id) { const d = stand.geteilt[id]; return d ? kopie(d) : null; },
    async gVonBenutzer(bid) { return Object.values(stand.geteilt).filter((d) => d.benutzerId === bid).map(kopie); },
    async gLoeschen(id) {
      if (!stand.geteilt[id]) return false;
      delete stand.geteilt[id];
      sichern();
      return true;
    },

    async zAendern(id, benutzerId, delta, grenze) {
      const cur = stand.zaehler[id];
      const n = cur ? cur.n : 0;
      if (delta > 0 && n + delta > grenze) return null;
      if (delta < 0 && (!cur || n + delta < 0)) return null;
      stand.zaehler[id] = { id, benutzerId, n: n + delta };
      sichern();
      return n + delta;
    },
    async zLesen(id) { const d = stand.zaehler[id]; return d ? d.n : 0; },

    async kLesen(bid) {
      const d = stand.zaehler[kontoId(bid)];
      return d ? { doc: kopie(ohneSystemfelder(d)), etag: d._etag } : null;
    },
    async kAendern(bid, aend, grenzen) {
      const id = kontoId(bid);
      const cur = stand.zaehler[id];
      if (!cur) return FEHLT;
      const { plus, operationen } = kontoPatch(aend, grenzen);
      for (const [k, v] of plus) if (!(cur[k] <= grenzen[k] - v)) return null;
      const neu = kopie(ohneSystemfelder(cur));
      for (const op of operationen) {
        const f = op.path.slice(1);
        neu[f] = op.op === 'incr' ? (neu[f] || 0) + op.value : op.value;
      }
      stand.zaehler[id] = mitSystem(neu);
      sichern();
      return kopie(neu);
    },
    async kSetzen(doc, etag) {
      const cur = stand.zaehler[doc.id];
      if (etag === null ? cur : !cur || cur._etag !== etag) throw new Konflikt();
      stand.zaehler[doc.id] = mitSystem(doc);
      sichern();
    },
    async kUeberschreiben(doc) { stand.zaehler[doc.id] = mitSystem(doc); sichern(); },
    async kDauerhaft(bid) {
      const cur = stand.zaehler[kontoId(bid)];
      if (cur) { stand.zaehler[kontoId(bid)] = mitSystem({ ...ohneSystemfelder(cur), ttl: -1 }); sichern(); }
    },

    // nur für Tests
    _stand: () => stand,
  };
}

// ---------------------------------------------------------------- Backend: Cosmos DB

/**
 * @param {import('@azure/cosmos').CosmosClient} client
 * @param {string} datenbank
 */
function cosmosBackend(client, datenbank = 'lernapp') {
  const db = client.database(datenbank);
  const cE = db.container('eintraege');
  const cB = db.container('benutzer');
  const cG = db.container('geteilt');
  const cZ = db.container('zaehler');

  const istKonflikt = (err) => { const s = cosmosStatus(err); return s === 409 || s === 412; };

  async function punktLesen(container, id, pk) {
    try {
      const r = await container.item(id, pk).read();
      if (!r || !r.resource || r.statusCode === 404) return null;
      return r.resource;
    } catch (err) {
      if (cosmosStatus(err) === 404) return null;
      throw err;
    }
  }
  /** → true, wenn dieser Aufruf das Dokument gelöscht hat (404: schon weg → false). */
  async function punktLoeschen(container, id, pk) {
    try { await container.item(id, pk).delete(); return true; } catch (err) { if (cosmosStatus(err) !== 404) throw err; return false; }
  }
  async function abfrage(container, query, parameters, partitionKey) {
    const opt = partitionKey === undefined ? {} : { partitionKey };
    const { resources } = await container.items.query({ query, parameters: parameters || [] }, opt).fetchAll();
    return resources || [];
  }
  async function ersetzenOderAnlegen(container, doc, etag, pk) {
    try {
      if (etag === null) await container.items.create(doc);
      else await container.item(doc.id, pk).replace(doc, { accessCondition: { type: 'IfMatch', condition: etag } });
    } catch (err) {
      if (istKonflikt(err) || (etag !== null && cosmosStatus(err) === 404)) throw new Konflikt();
      throw err;
    }
  }

  return {
    art: 'cosmos',

    async eLesenViele(bid, pfade) {
      const m = new Map();
      if (pfade.length === 0) return m;
      if (pfade.length === 1) {
        const d = await punktLesen(cE, idAusPfad(pfade[0]), bid);       // 1 RU
        if (d) m.set(d.pfad, { doc: ohneSystemfelder(d), etag: d._etag });
        return m;
      }
      // eine Abfrage in der Partition des Benutzers (id ist immer indiziert)
      const docs = await abfrage(cE, 'SELECT * FROM c WHERE ARRAY_CONTAINS(@ids, c.id)',
        [{ name: '@ids', value: pfade.map(idAusPfad) }], bid);
      for (const d of docs) m.set(d.pfad, { doc: ohneSystemfelder(d), etag: d._etag });
      return m;
    },
    async eSeit(bid, seitMs) {
      // _ts ist immer indiziert und wird beim Commit gesetzt
      const docs = seitMs !== null
        ? await abfrage(cE, 'SELECT * FROM c WHERE c._ts >= @s', [{ name: '@s', value: sekunden(seitMs) }], bid)
        : await abfrage(cE, 'SELECT * FROM c', [], bid);
      return docs.map(ohneSystemfelder);
    },
    async eSchreiben(bid, doc, etag) { await ersetzenOderAnlegen(cE, doc, etag, bid); },
    async eZaehlen(bid) {
      const r = await abfrage(cE, 'SELECT c.groesse FROM c WHERE c.geloescht = false', [], bid);
      return { n: r.length, b: r.reduce((s, d) => s + (Number(d.groesse) || 0), 0) };
    },
    async eAlleLoeschen(bid) {
      const ids = await abfrage(cE, 'SELECT VALUE c.id FROM c', [], bid);
      await parallel(ids, 20, (id) => punktLoeschen(cE, id, bid));
      return ids.length;
    },
    async eNachPfaden(pfade) {
      // partitionsübergreifend, nur für das Gruppenbild (Dozent): feste Pfadliste; /pfad ist laut cosmos.bicep nicht indiziert
      if (pfade.length === 0) return [];
      return abfrage(cE, 'SELECT c.benutzerId, c.pfad, c.wert FROM c WHERE c.geloescht = false AND ARRAY_CONTAINS(@pfade, c.pfad)',
        [{ name: '@pfade', value: pfade }]);
    },
    async eNachIds(pfade) {
      // wie eNachPfaden, aber über die id (immer indiziert): die Dozentenseite fragt alle 20 s
      if (pfade.length === 0) return [];
      return abfrage(cE, 'SELECT c.benutzerId, c.pfad, c.wert FROM c WHERE ARRAY_CONTAINS(@ids, c.id) AND c.geloescht = false',
        [{ name: '@ids', value: pfade.map(idAusPfad) }]);
    },
    async eNachPraefix(praefix, bids) {
      // partitionsübergreifend, Präfix auf der id (indiziert), nur die genannten Konten
      if (bids.length === 0) return [];
      return abfrage(cE, 'SELECT c.benutzerId, c.pfad, c.wert FROM c WHERE STARTSWITH(c.id, @p) AND c.geloescht = false AND ARRAY_CONTAINS(@b, c.benutzerId)',
        [{ name: '@p', value: idAusPfad(praefix) }, { name: '@b', value: bids }]);
    },

    async bMitZustimmung() {
      return abfrage(cB, 'SELECT c.id, c.kursname, c.zustimmung, c.angelegt FROM c WHERE IS_OBJECT(c.zustimmung)', []);
    },

    async bLesen(id) {
      const d = await punktLesen(cB, id, id);
      return d ? { doc: ohneSystemfelder(d), etag: d._etag } : null;
    },
    async bAnlegen(doc) { await ersetzenOderAnlegen(cB, doc, null, doc.id); },
    async bErsetzen(doc, etag) { await ersetzenOderAnlegen(cB, doc, etag, doc.id); },
    async bLoeschen(id) { await punktLoeschen(cB, id, id); },

    async gAnlegen(doc) {
      try { await cG.items.create(doc); } catch (err) { if (istKonflikt(err)) throw new Konflikt(); throw err; }
    },
    async gLesen(id) { const d = await punktLesen(cG, id, id); return d ? ohneSystemfelder(d) : null; },
    async gVonBenutzer(bid) {
      // partitionsübergreifend, aber klein (höchstens 50 Treffer); /benutzerId ist indiziert
      const docs = await abfrage(cG, 'SELECT * FROM c WHERE c.benutzerId = @b', [{ name: '@b', value: bid }]);
      return docs.map(ohneSystemfelder);
    },
    async gLoeschen(id) { return punktLoeschen(cG, id, id); },

    async zAendern(id, benutzerId, delta, grenze) {
      const d = Math.trunc(delta);
      const g = Math.trunc(grenze);
      if (!Number.isFinite(d) || !Number.isFinite(g) || d === 0) throw new Error('zAendern: ungültige Zahl');
      // atomar: bedingtes Patch (Filter-Prädikat) mit incr; schlägt die Bedingung fehl → 412
      const bedingung = d > 0 ? `FROM c WHERE c.n <= ${g - d}` : `FROM c WHERE c.n >= ${-d}`;
      for (let versuch = 0; versuch < 5; versuch++) {
        try {
          const r = await cZ.item(id, id).patch({ condition: bedingung, operations: [{ op: 'incr', path: '/n', value: d }] });
          return Number(r.resource && r.resource.n);
        } catch (err) {
          const s = cosmosStatus(err);
          if (s === 412) return null;
          if (s !== 404) throw err;
        }
        // Dokument fehlt noch
        if (d < 0 || d > g) return null;
        try {
          await cZ.items.create({ id, benutzerId, n: d });
          return d;
        } catch (err) {
          if (cosmosStatus(err) !== 409) throw err; // gleichzeitig angelegt → erneut patchen
        }
      }
      wirf(503, 'ueberlastet', 'Der Zähler konnte nicht aktualisiert werden. Bitte versuche es gleich noch einmal.');
    },
    async zLesen(id) { const d = await punktLesen(cZ, id, id); return d ? Number(d.n) || 0 : 0; },

    async kLesen(bid) {
      const d = await punktLesen(cZ, kontoId(bid), kontoId(bid));
      return d ? { doc: ohneSystemfelder(d), etag: d._etag } : null;
    },
    async kAendern(bid, aend, grenzen) {
      const id = kontoId(bid);
      const { bedingung, operationen } = kontoPatch(aend, grenzen);
      try {
        const body = bedingung ? { condition: bedingung, operations: operationen } : { operations: operationen };
        const r = await cZ.item(id, id).patch(body);
        return ohneSystemfelder(r.resource) || {};
      } catch (err) {
        const s = cosmosStatus(err);
        if (s === 412) return null;
        if (s === 404) return FEHLT;
        throw err;
      }
    },
    async kSetzen(doc, etag) { await ersetzenOderAnlegen(cZ, doc, etag, doc.id); },
    async kUeberschreiben(doc) { await cZ.items.upsert(doc); },
    async kDauerhaft(bid) {
      try { await cZ.item(kontoId(bid), kontoId(bid)).patch({ operations: [{ op: 'set', path: '/ttl', value: -1 }] }); } catch (err) {
        if (cosmosStatus(err) !== 404) throw err;
      }
    },
  };
}

// ---------------------------------------------------------------- Fachliche Schnittstelle

/** Kurseinstellung aus dem gespeicherten Dokument, auf bekannte Werte beschränkt. */
function einstellung(doc) {
  const loesungen = {};
  for (const [nr, wahl] of Object.entries((doc && doc.loesungen) || {})) {
    if (wahl === 'frei' || wahl === 'zu') loesungen[nr] = wahl;
  }
  const termine = {};
  for (const [nr, t] of Object.entries((doc && doc.termine) || {})) {
    const sauber = terminDaten(t);
    if (sauber) termine[nr] = sauber;
  }
  const e = { aktuell: doc && typeof doc.aktuell === 'string' ? doc.aktuell : null, loesungen, termine };
  if (doc && Number.isInteger(doc.kursgroesse) && doc.kursgroesse > 0) e.kursgroesse = doc.kursgroesse;
  return e;
}

/** Verschobener Termin: nur die Daten ab und loesungenAb im Format JJJJ-MM-TT; ohne beide null. */
function terminDaten(t) {
  const sauber = {};
  for (const feld of ['ab', 'loesungenAb']) {
    if (t && typeof t[feld] === 'string' && /^\d{4}-\d\d-\d\d$/.test(t[feld])) sauber[feld] = t[feld];
  }
  return Object.keys(sauber).length ? sauber : null;
}

function fachlich(be) {
  const KGRENZEN = { n: MAX_EINTRAEGE, b: MAX_KONTO_BYTES, g: MAX_GETEILT };

  // ---- Kontozähler

  /** Zählt lebende Einträge, Bytes und geteilte Programme neu (höchstens alle 10 Minuten). → geändert? */
  async function nachzaehlen(bid) {
    const cur = await be.kLesen(bid);
    if (cur && Date.now() - Date.parse(cur.doc.geprueft || 0) < NACHZAEHLEN_MS) return false;
    const e = await be.eZaehlen(bid);
    const g = (await be.gVonBenutzer(bid)).length;
    const basis = cur ? cur.doc : { id: kontoId(bid) };
    const doc = { ...basis, n: e.n, b: e.b, g, geprueft: new Date().toISOString(), ttl: -1 };
    try { await be.kSetzen(doc, cur ? cur.etag : null); return true; } catch (err) {
      if (!(err instanceof Konflikt)) throw err;
      return Boolean(!cur); // gleichzeitig angelegt: erneut versuchen
    }
  }

  /** Reserviert {n, b, g} (nicht negativ) atomar. → Kontozähler-Dokument oder null (Grenze). */
  async function reservieren(bid, bedarf) {
    let nachgezaehlt = false;
    for (let versuch = 0; versuch < 4; versuch++) {
      const r = await be.kAendern(bid, bedarf, KGRENZEN);
      if (r === FEHLT) { await nachzaehlen(bid); continue; }
      if (r === null) {
        if (!nachgezaehlt) { nachgezaehlt = true; if (await nachzaehlen(bid)) continue; }
        return null;
      }
      return r;
    }
    return null;
  }

  async function freigeben(bid, menge) {
    const neg = {};
    for (const [k, v] of Object.entries(menge)) if (v > 0) neg[k] = -v;
    if (!Object.keys(neg).length) return;
    try { await be.kAendern(bid, neg, KGRENZEN); } catch { /* Abweichung heilt das Nachzählen */ }
  }

  const leer = () => ({ n: 0, b: 0, g: 0 });
  const istLeer = (x) => !x.n && !x.b && !x.g;
  const plus = (a, x) => { for (const k of Object.keys(a)) a[k] += x[k] || 0; };

  /** Kontingent einer Anfrage: Vorab-Reservierung, Entnahme je Eintrag, Abschluss gibt Unbenutztes frei. */
  function kontingent(bid) {
    const pool = leer();
    const frei = leer();
    let geloeschtAm = null;
    let verfaellt = false;      // Kontozähler ist noch ein Löschvermerk mit TTL
    let geschrieben = false;
    const merke = (d) => {
      if (d && d.geloeschtAm) geloeschtAm = d.geloeschtAm;
      if (d && d.ttl > 0) verfaellt = true;
    };
    return {
      get geloeschtAm() { return geloeschtAm; },
      geschrieben() { geschrieben = true; },
      async vorab(bedarf) {
        if (istLeer(bedarf)) return;
        const d = await reservieren(bid, bedarf);
        if (d) { plus(pool, bedarf); merke(d); }
      },
      async nehmen(bedarf) {
        if (Object.keys(bedarf).every((k) => pool[k] >= (bedarf[k] || 0))) {
          for (const k of Object.keys(bedarf)) pool[k] -= bedarf[k] || 0;
          return true;
        }
        const d = await reservieren(bid, { n: 0, b: 0, g: 0, ...bedarf });
        if (!d) return false;
        merke(d);
        return true;
      },
      zurueck(bedarf) { plus(pool, bedarf); },
      freigeben(menge) { plus(frei, menge); },
      async abschliessen() {
        plus(frei, pool);
        await freigeben(bid, frei);
        // nach einem gelöschten Konto wieder Daten: Vermerk darf nicht mehr verfallen (Zähler bleiben gültig)
        if (verfaellt && geschrieben) { try { await be.kDauerhaft(bid); } catch { /* nächstes Mal */ } }
      },
    };
  }

  /** Änderung der Kontozähler, wenn 'ein' über 'cur' geschrieben wird. */
  function bedarf(cur, ein) {
    const alt = cur && !cur.doc.geloescht;
    const neu = !ein.geloescht;
    return {
      n: (neu ? 1 : 0) - (alt ? 1 : 0),
      b: (neu ? wertGroesse(ein.wert) : 0) - (alt ? docGroesse(cur.doc) : 0),
    };
  }
  const positiv = (x) => ({ n: Math.max(x.n, 0), b: Math.max(x.b, 0) });
  const negativ = (x) => ({ n: Math.max(-x.n, 0), b: Math.max(-x.b, 0) });

  /** Würde 'ein' gegenüber 'cur' geschrieben? (ohne Löschmarken für Unbekanntes) */
  function wuerdeSchreiben(cur, ein) {
    if (!cur) return !ein.geloescht;
    return Date.parse(ein.geaendert) > Date.parse(cur.doc.geaendert);
  }

  /**
   * Wendet einen Eintrag nach "neuester gewinnt" an, konfliktsicher über ETag.
   * @param {string} bid
   * @param {{pfad, wert?, geaendert, geloescht}} ein  bereits geprüft und normalisiert
   * @param {{doc, etag}|null|undefined} vorhanden     bekannter Serverstand (undefined = selbst lesen)
   * @param {ReturnType<kontingent>} k                 Kontingent der Anfrage
   * @returns {Promise<{status: 'uebernommen'|'gleich'|'server-neuer'|'grenze'|'konto-geloescht', eintrag: object|null}>}
   */
  async function eintragAnwenden(bid, ein, vorhanden, k) {
    for (let versuch = 0; versuch < 6; versuch++) {
      const cur = vorhanden !== undefined ? vorhanden : (await be.eLesenViele(bid, [ein.pfad])).get(ein.pfad) || null;
      vorhanden = undefined;
      if (cur) {
        const neu = Date.parse(ein.geaendert);
        const alt = Date.parse(cur.doc.geaendert);
        if (neu < alt) return { status: 'server-neuer', eintrag: cur.doc };
        if (neu === alt) {
          const gleich = Boolean(cur.doc.geloescht) === Boolean(ein.geloescht)
            && (ein.geloescht || JSON.stringify(cur.doc.wert) === JSON.stringify(ein.wert));
          return { status: gleich ? 'gleich' : 'server-neuer', eintrag: cur.doc };
        }
      } else if (ein.geloescht) {
        // Löschung eines Pfads, den der Server nicht kennt: nichts zu speichern (keine Löschmarke)
        return { status: 'gleich', eintrag: { pfad: ein.pfad, geaendert: ein.geaendert, geloescht: true } };
      }
      const bed = bedarf(cur, ein);
      const noetig = positiv(bed);
      if (noetig.n || noetig.b) {
        if (!(await k.nehmen(noetig))) return { status: 'grenze', eintrag: null };
        if (k.geloeschtAm && Date.parse(ein.geaendert) <= Date.parse(k.geloeschtAm)) {
          k.zurueck(noetig);
          return { status: 'konto-geloescht', eintrag: null };
        }
      }
      const doc = {
        id: idAusPfad(ein.pfad),
        benutzerId: bid,
        pfad: ein.pfad,
        geaendert: ein.geaendert,
        geschrieben: new Date().toISOString(),
        geloescht: Boolean(ein.geloescht),
      };
      if (ein.geloescht) { doc.groesse = 0; doc.ttl = LOESCHMARKE_TTL_S; } else { doc.wert = ein.wert; doc.groesse = wertGroesse(ein.wert); }
      if (!ein.geloescht && (istAkte(ein.pfad) || istStartcheck(ein.pfad))) doc.ttl = restTtlSekunden();
      try {
        await be.eSchreiben(bid, doc, cur ? cur.etag : null);
        k.freigeben(negativ(bed));
        if (noetig.n || noetig.b) k.geschrieben();
        return { status: 'uebernommen', eintrag: doc };
      } catch (err) {
        k.zurueck(noetig);
        if (!(err instanceof Konflikt)) throw err;
        // jemand anderes hat gleichzeitig geschrieben → neu lesen und Regel erneut anwenden
      }
    }
    wirf(503, 'konflikt', 'Der Eintrag wird gerade gleichzeitig geändert. Bitte versuche es noch einmal.');
  }

  function serverzeitJetzt() {
    return new Date(Date.now() - seitSicherheitMs()).toISOString();
  }
  const seitMs = (seit) => (seit ? Date.parse(seit) : null);

  return {
    art: be.art,
    MAX_EINTRAEGE,
    MAX_GETEILT,
    MAX_KONTO_BYTES,
    eintragAusgabe,

    /** Ein Eintrag anwenden (PUT/DELETE). */
    async eintragSetzen(bid, ein) {
      const k = kontingent(bid);
      try {
        return await eintragAnwenden(bid, ein, undefined, k);
      } finally {
        await k.abschliessen();
      }
    },

    /** Alle Einträge bzw. die seit 'seit' (Commit-Zeit auf dem Server) geänderten. */
    async eintraegeSeit(bid, seit) {
      const serverzeit = serverzeitJetzt();
      const docs = await be.eSeit(bid, seitMs(seit));
      return { eintraege: docs.filter((d) => !istServerpfad(d.pfad)).map(eintragAusgabe), serverzeit };
    },

    /**
     * Abgleich: wendet bis zu 500 Einträge an (eine Leseabfrage, begrenzt parallele Schreibvorgänge)
     * und liefert, was auf dem Server neuer ist bzw. seit 'seit' geändert wurde.
     * Idempotent: Wiederholung derselben Liste ändert nichts und meldet dieselbe Zahl 'uebernommen'.
     * @param {Array<{pfad, wert?, geaendert, geloescht, ersetzt?}>} liste  geprüfte Einträge
     * @param {string|null} seit
     * @param {Array<{pfad, fehler, meldung}>} [abgelehntVorab]  bei der Prüfung abgelehnte Einträge
     */
    async abgleich(bid, liste, seit, abgelehntVorab = []) {
      // doppelte Pfade: neuester gewinnt schon in der Anfrage
      const proPfad = new Map();
      for (const e of liste) {
        const v = proPfad.get(e.pfad);
        if (!v || Date.parse(e.geaendert) > Date.parse(v.geaendert)) proPfad.set(e.pfad, e);
      }
      const eintraege = [...proPfad.values()];
      const vorhanden = await be.eLesenViele(bid, eintraege.map((e) => e.pfad));

      const k = kontingent(bid);
      let ergebnisse;
      try {
        const vorabBedarf = { n: 0, b: 0, g: 0 };
        for (const e of eintraege) {
          const cur = vorhanden.get(e.pfad) || null;
          if (wuerdeSchreiben(cur, e)) plus(vorabBedarf, positiv(bedarf(cur, e)));
        }
        await k.vorab(vorabBedarf);
        ergebnisse = await parallel(eintraege, PARALLEL, (e) => eintragAnwenden(bid, e, vorhanden.get(e.pfad) || null, k));
      } finally {
        await k.abschliessen();
      }

      let uebernommen = 0;
      const abgelehnt = [...abgelehntVorab];
      const zurueck = new Map();        // pfad → doc (Serverstand, den der Client übernehmen soll)
      const erledigt = new Set();       // Pfade, deren Serverstand jetzt dem Client entspricht
      ergebnisse.forEach((r, i) => {
        const e = eintraege[i];
        if (r.status === 'uebernommen' || r.status === 'gleich') {
          uebernommen++;
          // vom Server ersetzter Zeitstempel (Zukunft): gespeicherten Stand zurückmelden
          if (e.ersetzt) zurueck.set(e.pfad, r.eintrag); else erledigt.add(e.pfad);
        } else if (r.status === 'server-neuer') zurueck.set(e.pfad, r.eintrag);
        else if (r.status === 'konto-geloescht') {
          abgelehnt.push({ pfad: e.pfad, fehler: 'konto-geloescht', meldung: 'Das Konto wurde gelöscht; ältere Stände werden nicht wieder aufgenommen.' });
        } else {
          abgelehnt.push({ pfad: e.pfad, fehler: 'grenze-erreicht', meldung: `Je Konto sind höchstens ${MAX_EINTRAEGE} Einträge und 10 MB möglich.` });
        }
      });

      const serverzeit = serverzeitJetzt();
      for (const d of await be.eSeit(bid, seitMs(seit))) {
        if (istServerpfad(d.pfad)) continue;
        if (erledigt.has(d.pfad)) {
          // nur zurückgeben, wenn inzwischen jemand anderes Neueres geschrieben hat
          const gesendet = proPfad.get(d.pfad);
          if (Date.parse(d.geaendert) <= Date.parse(gesendet.geaendert)) continue;
        }
        zurueck.set(d.pfad, d);
      }
      const antwort = { uebernommen, eintraege: [...zurueck.values()].map(eintragAusgabe), serverzeit };
      if (abgelehnt.length) antwort.abgelehnt = abgelehnt;
      return antwort;
    },

    /**
     * Lebende Einträge ALLER Konten zu einer festen Pfadliste: [{benutzerId, pfad, wert}].
     * Nur für das Gruppenbild (lib/gruppenbild.js); die Kennungen verlassen den Server nie.
     */
    async eintraegeNachPfaden(pfade) { return be.eNachPfaden(pfade); },

    // ---- Benutzer

    /** Profil holen, beim ersten Aufruf anlegen. → {profil, neu} */
    async benutzerHolenOderAnlegen(bid) {
      for (let versuch = 0; versuch < 4; versuch++) {
        const cur = await be.bLesen(bid);
        const jetzt = new Date().toISOString();
        if (!cur) {
          const doc = { id: bid, anzeigename: '', angelegt: jetzt, letzterZugriff: jetzt };
          try { await be.bAnlegen(doc); return { profil: doc, neu: true }; } catch (err) {
            if (!(err instanceof Konflikt)) throw err;
            continue;
          }
        }
        // letzten Zugriff höchstens einmal am Tag schreiben (spart Schreibvorgänge)
        if (Date.now() - Date.parse(cur.doc.letzterZugriff || 0) > 24 * 3600 * 1000) {
          const doc = { ...cur.doc, letzterZugriff: jetzt };
          try { await be.bErsetzen(doc, cur.etag); return { profil: doc, neu: false }; } catch (err) {
            if (!(err instanceof Konflikt)) throw err;
          }
        }
        return { profil: cur.doc, neu: false };
      }
      return { profil: (await be.bLesen(bid)).doc, neu: false };
    },

    async benutzerLesen(bid) {
      const cur = await be.bLesen(bid);
      return cur ? cur.doc : null;
    },

    async anzeigenameSetzen(bid, name) {
      return this.profilSetzen(bid, { anzeigename: name });
    },

    // Tutor-Freischaltung (lib/zugang.js): nur das Merkmal, nie der Code
    async freischalten(bid) {
      return this.profilSetzen(bid, { freigeschaltet: true });
    },

    async profilSetzen(bid, felder) {
      for (let versuch = 0; versuch < 5; versuch++) {
        const cur = await be.bLesen(bid);
        if (!cur) { await this.benutzerHolenOderAnlegen(bid); continue; }
        const doc = { ...cur.doc, ...felder, letzterZugriff: new Date().toISOString() };
        try { await be.bErsetzen(doc, cur.etag); return doc; } catch (err) {
          if (!(err instanceof Konflikt)) throw err;
        }
      }
      wirf(503, 'konflikt', 'Das Profil wird gerade gleichzeitig geändert. Bitte versuche es noch einmal.');
    },

    // ---- Kurseinstellung (eine Zeile für alle): der aktuelle Termin, vom Dozenten gesetzt.
    // Liegt als Dokument 'kurs-einstellung' im Container benutzer (keine 32 Hex-Zeichen, kollidiert mit keinem Konto).

    /** → {aktuell: 'V03' | null, loesungen: {V04: 'frei'|'zu'}} */
    async kursEinstellungLesen() {
      const cur = await be.bLesen('kurs-einstellung');
      return einstellung(cur && cur.doc);
    },

    /** Ändert nur die genannten Felder. loesungen: {V04: 'frei'|'zu'|null}; null = wieder nach Datum.
        termine: {V04: {ab?, loesungenAb?}|null} ersetzt den Eintrag der Lektion; null = wieder wie in kurs.yaml. */
    async kursEinstellungSetzen({ aktuell, loesungen, termine, kursgroesse }) {
      const doc = await this.dokumentAendern('kurs-einstellung', (alt) => {
        const neu = einstellung(alt);
        if (aktuell !== undefined) neu.aktuell = aktuell;
        if (kursgroesse === null) delete neu.kursgroesse;
        else if (kursgroesse !== undefined) neu.kursgroesse = kursgroesse;
        for (const [nr, wahl] of Object.entries(loesungen || {})) {
          if (wahl === null) delete neu.loesungen[nr]; else neu.loesungen[nr] = wahl;
        }
        for (const [nr, t] of Object.entries(termine || {})) {
          const sauber = terminDaten(t);
          if (sauber) neu.termine[nr] = sauber; else delete neu.termine[nr];
        }
        return neu;
      });
      return einstellung(doc);
    },

    /** Ein Dokument im Container benutzer konfliktsicher ändern: bauen(alt|null) → neue Felder. */
    async dokumentAendern(id, bauen, versuche = 5) {
      for (let versuch = 0; versuch < versuche; versuch++) {
        const cur = await be.bLesen(id);
        const doc = { ...bauen(cur ? cur.doc : null), id, geaendert: new Date().toISOString() };
        try {
          if (cur) await be.bErsetzen(doc, cur.etag); else await be.bAnlegen(doc);
          return doc;
        } catch (err) {
          if (!(err instanceof Konflikt)) throw err;
        }
      }
      wirf(503, 'konflikt', 'Die Einstellung wird gerade gleichzeitig geändert. Bitte versuche es noch einmal.');
    },

    // ---- Zustimmung zur Auswertung je Person (docs/app/FORTSCHRITT.md, Abschnitt 2)

    /** Setzt den Namen; der Zeitpunkt der Zustimmung bleibt beim ersten Mal stehen. → {kursname, zustimmung} */
    async zustimmungSetzen(bid, kursname) {
      await this.benutzerHolenOderAnlegen(bid);
      // Nach einem Widerruf kann ein gleichzeitig laufender Abgleich noch eine Akte angelegt haben: weg damit,
      // bevor die Zustimmung wieder gilt und der alte Stand bei den Dozierenden auftauchen könnte.
      const vorher = await be.bLesen(bid);
      if (vorher && !vorher.doc.zustimmung && vorher.doc.widerrufen) await this.aufzeichnungenLoeschen(bid);
      for (let versuch = 0; versuch < 5; versuch++) {
        const cur = await be.bLesen(bid);
        if (!cur) { await this.benutzerHolenOderAnlegen(bid); continue; }
        const jetzt = new Date().toISOString();
        const zustimmung = cur.doc.zustimmung || { version: ZUSTIMMUNG_VERSION, am: jetzt };
        const doc = { ...cur.doc, kursname, zustimmung, loeschenOffen: undefined, abgelehnt: undefined, letzterZugriff: jetzt };
        try { await be.bErsetzen(doc, cur.etag); return { kursname, zustimmung }; } catch (err) {
          if (!(err instanceof Konflikt)) throw err;
        }
      }
      wirf(503, 'konflikt', 'Das Profil wird gerade gleichzeitig geändert. Bitte versuche es noch einmal.');
    },

    /**
     * Widerruf: erst Name und Zustimmung weg (ab dann gibt es keine Daten je Person mehr), dann Löschmarken
     * über alle Akten und Startcheck-Antworten. Wiederholbar, falls die Anfrage dazwischen abbricht.
     * 'widerrufen' merkt sich den Zeitpunkt, damit alte Geräte ältere Akten nicht wieder hochladen.
     */
    async zustimmungWiderrufen(bid) {
      await this.profilSetzen(bid, { kursname: '', zustimmung: null, widerrufen: new Date().toISOString(), loeschenOffen: true });
      await this.aufzeichnungenLoeschen(bid);
      await this.profilSetzen(bid, { loeschenOffen: undefined });
      return { kursname: '', zustimmung: null };
    },

    /** Löschmarken über alle Akten und Startcheck-Antworten eines Kontos. */
    async aufzeichnungenLoeschen(bid) {
      const docs = (await be.eSeit(bid, null)).filter((d) => !d.geloescht && (istAkte(d.pfad) || istStartcheck(d.pfad)));
      const k = kontingent(bid);
      try {
        await parallel(docs, PARALLEL, (d) => {
          // auch ein Stand mit vordatiertem Zeitstempel muss weg
          const ms = Math.max(Date.now(), Date.parse(d.geaendert) + 1);
          return eintragAnwenden(bid, { pfad: d.pfad, geaendert: new Date(ms).toISOString(), geloescht: true }, undefined, k);
        });
      } finally {
        await k.abschliessen();
      }
    },

    /** Alle Konten mit Zustimmung: [{id, kursname, zustimmung}]. */
    async kontenMitZustimmung() {
      return (await be.bMitZustimmung()).map((d) => ({ id: d.id, kursname: d.kursname || '', zustimmung: d.zustimmung, angelegt: d.angelegt || '' }));
    },

    // ---- Für die Dozentenseite (Dokumente im Container benutzer)

    /**
     * Feste Nummer je Konto („Konto 07“): beim ersten Sehen in der Reihenfolge der Anlage vergeben und
     * gespeichert. Neue Konten verschieben nichts, eine Nummer wird nie zweimal vergeben.
     * @param {Array<{id, angelegt}>} konten
     * @returns {Promise<Object>} benutzerId → Nummer
     */
    async kontonummern(konten) {
      const cur = await be.bLesen('konto-nummern');
      const alt = (cur && cur.doc.nummern) || {};
      if (konten.every((k) => alt[k.id])) return alt;
      const doc = await this.dokumentAendern('konto-nummern', (d) => {
        const nummern = { ...((d && d.nummern) || {}) };
        let hoechste = (d && d.hoechste) || 0;
        konten.filter((k) => !nummern[k.id])
          .sort((x, y) => String(x.angelegt).localeCompare(String(y.angelegt)) || x.id.localeCompare(y.id))
          .forEach((k) => { nummern[k.id] = ++hoechste; });
        return { nummern, hoechste };
      });
      return doc.nummern;
    },

    /** Abgehakte Hilfewünsche: 'benutzerId|V05|aufgabe' → bis zu welchem Zeitpunkt erledigt. */
    async hilfeErledigt() {
      const cur = await be.bLesen('hilfe-erledigt');
      return (cur && cur.doc.eintraege) || {};
    },

    async hilfeErledigen(schluessel, bis) {
      await this.dokumentAendern('hilfe-erledigt', (d) => {
        const eintraege = { ...((d && d.eintraege) || {}) };
        for (const s of schluessel) if (!(eintraege[s] >= bis)) eintraege[s] = bis;
        return { eintraege };
      });
    },

    /** Nimmt ein gelöschtes Konto aus beiden Dokumenten. */
    async dozentenDatenEntfernen(bid) {
      if ((await be.bLesen('konto-nummern'))?.doc.nummern?.[bid]) {
        await this.dokumentAendern('konto-nummern', (d) => {
          const nummern = { ...d.nummern };
          delete nummern[bid];
          return { nummern, hoechste: d.hoechste };
        });
      }
      if (Object.keys(await this.hilfeErledigt()).some((s) => s.startsWith(bid + '|'))) {
        await this.dokumentAendern('hilfe-erledigt', (d) => ({
          eintraege: Object.fromEntries(Object.entries(d.eintraege).filter(([s]) => !s.startsWith(bid + '|'))),
        }));
      }
    },

    /** Lebende Einträge aller Konten zu festen Pfaden, über die id gelesen. */
    async eintraegeNachIds(pfade) { return be.eNachIds(pfade); },

    /** Lebende Einträge der genannten Konten, deren Pfad so beginnt: [{benutzerId, pfad, wert}]. */
    async eintraegeNachPraefix(praefix, bids) { return be.eNachPraefix(praefix, bids); },

    /** Alle lebenden Einträge eines Kontos, auch die Startcheck-Antworten (nur für Server und Dozent). */
    async eintraegeEinesKontos(bid) { return (await be.eSeit(bid, null)).filter((d) => !d.geloescht); },

    // ---- Startcheck

    async startcheckLesen() {
      const cur = await be.bLesen('startcheck');
      return cur ? cur.doc : null;
    },

    /** Lebt die Abgabe dieses Kontos für den Durchgang? */
    async startcheckAbgegeben(bid, durchgang) {
      const pfad = `inf-mb/startcheck/${durchgang}`;
      const d = (await be.eLesenViele(bid, [pfad])).get(pfad);
      return Boolean(d && !d.doc.geloescht);
    },

    /**
     * Speichert die Abgabe genau einmal (Anlegen bzw. Ersetzen einer Löschmarke mit ETag).
     * → 'gespeichert' | 'schon-abgegeben' | 'grenze'
     */
    async startcheckAbgeben(bid, durchgang, wert) {
      const pfad = `inf-mb/startcheck/${durchgang}`;
      const k = kontingent(bid);
      try {
        for (let versuch = 0; versuch < 4; versuch++) {
          const cur = (await be.eLesenViele(bid, [pfad])).get(pfad) || null;
          if (cur && !cur.doc.geloescht) return 'schon-abgegeben';
          const bedarfHier = { n: 1, b: wertGroesse(wert) };
          if (!(await k.nehmen(bedarfHier))) return 'grenze';
          const jetzt = new Date().toISOString();
          const doc = {
            id: idAusPfad(pfad), benutzerId: bid, pfad, wert, groesse: bedarfHier.b,
            geaendert: jetzt, geschrieben: jetzt, geloescht: false, ttl: restTtlSekunden(),
          };
          try {
            await be.eSchreiben(bid, doc, cur ? cur.etag : null);
            k.geschrieben();
            return 'gespeichert';
          } catch (err) {
            k.zurueck(bedarfHier);
            if (!(err instanceof Konflikt)) throw err;
          }
        }
        return 'schon-abgegeben';
      } finally {
        await k.abschliessen();
      }
    },

    // ---- Wettbewerb (Formen und Regeln: lib/wettbewerb.js)

    async wettbewerbDokument() {
      const cur = await be.bLesen(wettbewerb.DOKUMENT);
      return cur ? cur.doc : null;
    },

    /** bauen(dok mit allen Feldern) → dok. Bis 30 Versuche: Der ganze Kurs kann gleichzeitig zum ersten Mal abgeben. */
    async wettbewerbDokumentAendern(bauen) {
      return this.dokumentAendern(wettbewerb.DOKUMENT, (alt) => ({ ...bauen(wettbewerb.dokument(alt)), ttl: restTtlSekunden() }), 30);
    },

    /** Reserviert den Namen; wirft, wenn er gesperrt oder vergeben ist. fehlt(): wirft beim Umbenennen, wenn die Teilnahme inzwischen beendet ist. */
    async wettbewerbNameSetzen(bid, name, fehlt) {
      await this.wettbewerbDokumentAendern((dok) => {
        if (fehlt && !dok.namen[bid]) fehlt();
        wettbewerb.nameFrei(dok, bid, name);
        dok.namen[bid] = { name };
        return dok;
      });
    },

    /** Nimmt eine Reservierung zurück: davor stand 'vorher' (oder nichts). */
    async wettbewerbNameFreigeben(bid, name, vorher) {
      await this.wettbewerbDokumentAendern((dok) => {
        if (dok.namen[bid]?.name !== name) return dok;
        if (vorher) dok.namen[bid] = vorher; else delete dok.namen[bid];
        return dok;
      });
    },

    /** Nimmt Name und Ergebniszeile eines Kontos aus dem Dokument. */
    async wettbewerbEntfernen(bid) {
      const dok = wettbewerb.dokument(await this.wettbewerbDokument());
      if (!dok.namen[bid] && !dok.ergebnis?.feld.some((x) => x.id === bid)) return;
      await this.wettbewerbDokumentAendern((d) => wettbewerb.ohneKonto(d, bid));
    },

    /** Wert des eigenen Eintrags oder null. */
    async wettbewerbEintrag(bid) {
      const d = (await be.eLesenViele(bid, [wettbewerb.PFAD])).get(wettbewerb.PFAD);
      return d && !d.doc.geloescht ? d.doc.wert : null;
    },

    /** Zieht alles zurück. Erst der Name, dann die Fassungen: Eine gleichzeitige Abgabe merkt so immer, dass sie überholt ist. */
    async wettbewerbZurueckziehen(bid) {
      await this.wettbewerbEntfernen(bid);
      await this.wettbewerbAendern(bid, () => null);
    },

    /** Gilt eine eben gespeicherte Abgabe noch? Nein, wenn seit 'beginn' zurückgezogen oder das Konto gelöscht wurde. */
    async wettbewerbGilt(bid, beginn) {
      const [dok, konto] = await Promise.all([this.wettbewerbDokument(), this.kontoStand(bid)]);
      return Boolean(wettbewerb.dokument(dok).namen[bid]) && !(konto?.geloeschtAm > beginn);
    },

    /**
     * Ändert den Eintrag konfliktsicher: bauen(wert|null) → neuer Wert, null = löschen; wirft zum Abbrechen.
     * Die Größe zählt gegen das Kontingent des Kontos. → 'gespeichert' | 'grenze' | 'geloescht' (Konto seit 'beginn' gelöscht: nichts geschrieben,
     * sonst verfiele der Löschvermerk nicht mehr)
     */
    async wettbewerbAendern(bid, bauen, beginn) {
      const pfad = wettbewerb.PFAD;
      const k = kontingent(bid);
      try {
        for (let versuch = 0; versuch < 6; versuch++) {
          const cur = (await be.eLesenViele(bid, [pfad])).get(pfad) || null;
          const alt = cur && !cur.doc.geloescht ? cur.doc.wert : null;
          const wert = bauen(kopie(alt));
          if (!wert && !alt) return 'gespeichert';
          const bed = bedarf(cur, { geloescht: !wert, wert });
          const noetig = positiv(bed);
          if ((noetig.n || noetig.b) && !(await k.nehmen(noetig))) return 'grenze';
          if (beginn && k.geloeschtAm > beginn) { k.zurueck(noetig); return 'geloescht'; }
          const jetzt = new Date().toISOString();
          const doc = { id: idAusPfad(pfad), benutzerId: bid, pfad, geaendert: jetzt, geschrieben: jetzt, geloescht: !wert };
          if (wert) Object.assign(doc, { wert, groesse: wertGroesse(wert), ttl: restTtlSekunden() });
          else Object.assign(doc, { groesse: 0, ttl: LOESCHMARKE_TTL_S });
          try {
            await be.eSchreiben(bid, doc, cur ? cur.etag : null);
            k.freigeben(negativ(bed));
            if (noetig.n || noetig.b) k.geschrieben();
            return 'gespeichert';
          } catch (err) {
            k.zurueck(noetig);
            if (!(err instanceof Konflikt)) throw err;
          }
        }
        wirf(503, 'konflikt', 'Deine Abgabe wird gerade gleichzeitig geändert. Bitte versuche es noch einmal.');
      } finally {
        await k.abschliessen();
      }
    },

    // ---- Geteilt

    /** Legt einen unveränderlichen Schnappschuss an (Grenze 50 atomar). → {id, erstellt} oder null (Grenze) */
    async geteiltAnlegen(bid, { titel, code, eingaben, lektion, autor }) {
      if (!(await reservieren(bid, { n: 0, b: 0, g: 1 }))) return null;
      try {
        for (let versuch = 0; versuch < 5; versuch++) {
          const doc = { id: neueGeteiltId(), benutzerId: bid, titel, code, eingaben: eingaben || '', lektion: lektion || null, autor, erstellt: new Date().toISOString() };
          try { await be.gAnlegen(doc); return doc; } catch (err) {
            if (!(err instanceof Konflikt)) throw err;
          }
        }
        wirf(503, 'ueberlastet', 'Es konnte keine neue Kennung erzeugt werden. Bitte versuche es noch einmal.');
      } catch (err) {
        await freigeben(bid, { g: 1 });
        throw err;
      }
    },
    async geteiltLesen(id) { return be.gLesen(id); },
    async geteiltVonBenutzer(bid) { return be.gVonBenutzer(bid); },
    async geteiltLoeschen(id, bid) {
      // nur freigeben, wenn DIESER Aufruf gelöscht hat: zwei gleichzeitige DELETE dürfen den Zähler
      // nicht zweimal senken (sonst ließe sich die Grenze von 50 durch Löschen in Paaren aushebeln)
      const geloescht = await be.gLoeschen(id);
      if (bid && geloescht) await freigeben(bid, { g: 1 });
    },

    // ---- Zähler (für limits.js)

    zaehlerAendern: (id, benutzerId, delta, grenze) => be.zAendern(id, benutzerId, delta, grenze),
    zaehlerLesen: (id) => be.zLesen(id),
    kontoStand: async (bid) => { const c = await be.kLesen(bid); return c ? c.doc : null; },

    // ---- Konto

    async kontoExport(bid) {
      const profil = await this.benutzerLesen(bid);
      const docs = await be.eSeit(bid, null);
      const geteilt = (await be.gVonBenutzer(bid)).map((g) => ({
        id: g.id, titel: g.titel, code: g.code, lektion: g.lektion, autor: g.autor, erstellt: g.erstellt,
      }));
      return {
        exportiert: new Date().toISOString(),
        profil: profil ? {
          benutzerId: bid, anzeigename: profil.anzeigename, kursname: profil.kursname || '', zustimmung: profil.zustimmung || null,
          angelegt: profil.angelegt, letzterZugriff: profil.letzterZugriff,
        } : { benutzerId: bid },
        wettbewerb: wettbewerb.eigenes(wettbewerb.dokument(await this.wettbewerbDokument()), bid),
        // Startcheck: die eigenen Antworten ja, die Bewertung nicht (Studierende sehen kein Ergebnis)
        eintraege: docs.map((d) => (istStartcheck(d.pfad) && !d.geloescht
          ? eintragAusgabe({ ...d, wert: { termin: d.wert.termin, antworten: d.wert.antworten, am: d.wert.am } })
          : eintragAusgabe(d))),
        geteilt,
      };
    },

    /**
     * Löscht alle Daten des Benutzers (Einträge, geteilte Programme, Profil). Es bleiben nur:
     * der Kontozähler als Löschvermerk (Zeitpunkt, verfällt nach 30 Tagen) und die Tageszähler der
     * Kontingente (Anzahlen, verfallen nach 8 Tagen), damit Löschen kein Kontingent zurücksetzt.
     */
    async kontoLoeschen(bid) {
      const anzahl = await be.eAlleLoeschen(bid);
      const geteilt = await be.gVonBenutzer(bid);
      await parallel(geteilt, 10, (g) => be.gLoeschen(g.id));
      await be.bLoeschen(bid);
      await this.dozentenDatenEntfernen(bid);
      await this.wettbewerbEntfernen(bid);
      const jetzt = new Date().toISOString();
      await be.kUeberschreiben({ id: kontoId(bid), n: 0, b: 0, g: 0, geprueft: jetzt, geloeschtAm: jetzt, ttl: KONTO_VERMERK_TTL_S });
      // was eine gleichzeitige Abgabe inzwischen geschrieben hat; spätere sehen den Vermerk (wettbewerbGilt)
      await this.wettbewerbEntfernen(bid);
      await be.eAlleLoeschen(bid);
      return { eintraege: anzahl, geteilt: geteilt.length };
    },
  };
}

// ---------------------------------------------------------------- Auswahl (Modul-Singleton)

let aktuell = null;

function erzeuge() {
  const verbindung = process.env.COSMOS_VERBINDUNG;
  if (verbindung) {
    const { CosmosClient } = require('@azure/cosmos');
    // kurze Wiederholungen bei 429: die Anfrage soll vor dem 45-s-Limit von SWA antworten (dann 503)
    const client = new CosmosClient({
      connectionString: verbindung,
      connectionPolicy: { requestTimeout: 10000, retryOptions: { maxRetryAttemptCount: 5, fixedRetryIntervalInMilliseconds: 0, maxWaitTimeInSeconds: 8 } },
    });
    return fachlich(cosmosBackend(client, process.env.COSMOS_DATENBANK || 'lernapp'));
  }
  const wunsch = ablageWunsch();
  if (wunsch && istLokal()) {
    if (wunsch === 'speicher') return fachlich(speicherBackend());
    const datei = process.env.ABLAGE_DATEI || path.join(__dirname, '..', '..', '.daten', 'ablage.json');
    return fachlich(speicherBackend({ datei }));
  }
  return null;
}

/** Die Ablage; wirft 503, wenn keine eingerichtet ist. */
function ablage() {
  if (!aktuell) aktuell = erzeuge();
  if (!aktuell) wirf(503, 'ablage-fehlt', 'Der Server ist noch nicht vollständig eingerichtet (Datenbank fehlt).');
  return aktuell;
}

/** Art der Ablage oder null (für /api/status), ohne zu werfen. */
function ablageArt() {
  try { return ablage().art; } catch { return null; }
}

/** Nur für Tests: eigenes Backend setzen (null = neu aus der Umgebung wählen). */
function _setzeBackend(be) { aktuell = be ? fachlich(be) : null; }

module.exports = {
  ablage, ablageArt, speicherBackend, cosmosBackend, Konflikt, idAusPfad, eintragAusgabe, istAkte, istStartcheck,
  MAX_EINTRAEGE, MAX_GETEILT, MAX_KONTO_BYTES, LOESCHMARKE_TTL_S, _setzeBackend,
};
