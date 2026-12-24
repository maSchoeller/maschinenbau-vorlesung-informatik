'use strict';
const { app } = require('@azure/functions');
const { ok, sicher, wirf } = require('../lib/antwort');
const { benutzerOderNull, verlangeBenutzer, principal } = require('../lib/auth');
const pruefen = require('../lib/pruefen');
const { ablage } = require('../lib/ablage');
const limits = require('../lib/limits');
const { gebremst } = limits;
const zugang = require('../lib/zugang');
const { istDozent } = require('../lib/dozent');
const { kursstruktur } = require('../lib/kursstruktur');
const termine = require('../lib/termine');

/** GitHub-Name aus dem Anmeldeprofil als Vorschlag für den Kursnamen, '' wenn er nicht passt. Wird nicht gespeichert. */
function nameVorschlag(request) {
  try { return pruefen.kursname(principal(request).userDetails); } catch { return ''; }
}

const berlinTag = (iso) => limits.tag(new Date(iso));

/** Startdialog zeigen? Nicht zugestimmt und seit dem letzten Termin weder abgelehnt noch aufgehört. */
async function fragen(profil) {
  const nein = [profil.abgelehnt, profil.widerrufen].filter(Boolean).sort().pop();
  if (!nein) return true;
  const g = termine.gehalten(kursstruktur() || [], await ablage().kursEinstellungLesen(), limits.tag());
  return g.length > 0 && berlinTag(nein) < g[g.length - 1].tag;
}

// GET /api/ich: ohne Login {angemeldet:false}; mit Login {angemeldet:true, benutzerId, anzeigename, neu, freigeschaltet, dozent, kursname, zustimmung, loeschenOffen,
// fragen (Startdialog zeigen?), nameVorschlag (GitHub-Name, nur ohne Zustimmung)}
async function ichLesen(request) {
  const b = benutzerOderNull(request);
  if (!b) return ok({ angemeldet: false });
  return gebremst(b.benutzerId, request, async () => {
    const { profil, neu } = await ablage().benutzerHolenOderAnlegen(b.benutzerId);
    const dozent = istDozent(b.benutzerId);
    const offen = !profil.zustimmung && !dozent;
    return ok({ angemeldet: true, benutzerId: b.benutzerId, anzeigename: profil.anzeigename || '', neu, freigeschaltet: zugang.freigeschaltet(profil), dozent, kursname: profil.kursname || '', zustimmung: profil.zustimmung || null, loeschenOffen: Boolean(profil.loeschenOffen), fragen: offen && await fragen(profil), nameVorschlag: offen ? nameVorschlag(request) : '' });
  });
}

// PUT /api/ich {anzeigename}
async function ichAendern(request) {
  const b = verlangeBenutzer(request);
  return gebremst(b.benutzerId, request, async () => {
    const body = await pruefen.body(request);
    const name = pruefen.anzeigename(body.anzeigename);
    const profil = await ablage().anzeigenameSetzen(b.benutzerId, name);
    return ok({ angemeldet: true, benutzerId: b.benutzerId, anzeigename: profil.anzeigename });
  });
}

// PUT /api/ich/zustimmung {kursname} → {kursname, zustimmung} · PUT {ablehnen:true} → {fragen:false} · DELETE → Widerruf, löscht Akten und Startcheck
async function zustimmung(request) {
  const b = verlangeBenutzer(request);
  return gebremst(b.benutzerId, request, async () => {
    if (request.method === 'DELETE') {
      pruefen.aenderndeAnfrage(request);
      return ok(await ablage().zustimmungWiderrufen(b.benutzerId));
    }
    const body = await pruefen.body(request);
    if (body.ablehnen === true) {
      await ablage().profilSetzen(b.benutzerId, { abgelehnt: new Date().toISOString() });
      return ok({ fragen: false });
    }
    return ok(await ablage().zustimmungSetzen(b.benutzerId, pruefen.kursname(body.kursname)));
  });
}

// POST /api/ich/freischalten {code}: Tutor mit dem Kurscode freischalten (lib/zugang.js).
// 200 {freigeschaltet:true} · 403 code-falsch · 429 zu-viele-versuche. Ohne KURS_CODE immer 200.
async function freischalten(request) {
  const b = verlangeBenutzer(request);
  return gebremst(b.benutzerId, request, async () => {
    const body = await pruefen.body(request);
    if (!zugang.freischaltungNoetig()) return ok({ freigeschaltet: true });
    const v = await limits.pruefeUndZaehle({ benutzerId: b.benutzerId, art: 'freischalten', limitNutzer: zugang.FREISCHALTEN_VERSUCHE, limitKurs: 1e9 });
    if (!v.erlaubt) wirf(429, 'zu-viele-versuche', 'Zu viele Versuche für heute. Frag in der Vorlesung nach dem Kurscode und versuche es morgen wieder.');
    if (!zugang.codePasst(body.code)) wirf(403, 'code-falsch', 'Dieser Kurscode stimmt nicht. Du findest ihn in den Unterlagen der Vorlesung.');
    await ablage().freischalten(b.benutzerId);
    return ok({ freigeschaltet: true });
  });
}

async function ich(request, context) {
  return request.method === 'PUT' ? ichAendern(request, context) : ichLesen(request, context);
}

app.http('ich', { methods: ['GET', 'PUT'], authLevel: 'anonymous', route: 'ich', handler: sicher(ich) });
app.http('ichZustimmung', { methods: ['PUT', 'DELETE'], authLevel: 'anonymous', route: 'ich/zustimmung', handler: sicher(zustimmung) });
app.http('ichFreischalten', { methods: ['POST'], authLevel: 'anonymous', route: 'ich/freischalten', handler: sicher(freischalten) });

module.exports = { ich, freischalten, zustimmung };
