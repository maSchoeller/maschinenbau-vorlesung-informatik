"""Roboter im Lager: ein kleines Lagerfahrzeug, von oben gesehen, das ein Python-Programm steuert.

    from roboter import *
    halle(8, 6)      # leere Halle zum freien Spielen (in Aufgaben steht das Lager schon)
    vor()
    links()

Spalten und Zeilen zählen ab 1, links oben. Nur Standardbibliothek; läuft in Pyodide und in normalem Python.
Im Kurs wird die Fahrt danach gezeichnet (assets/js/roboter.js). Anleitung für Aufgaben: docs/ROBOTER.md.

Welt als Text: '#' Regal, '.' frei, '>' '<' '^' 'v' Start mit Blickrichtung, 'P' Paket, 'Z' Ziel,
'*' Paket auf Ziel, 'C' Rollcontainer; gefärbte Felder: r rot, b blau, y gelb, g gruen, a grau, w weiss.
Unter einer Leerzeile stehen Schilder als 'Spalte,Zeile = Text' und Temperaturen als '~Zeile = 21.5 22.0 - 23.1'
(ein Wert je Spalte, '-' ohne Angabe).
"""
import ast
import json
import sys

__all__ = ["vor", "links", "rechts", "nimm", "ablegen", "frei", "frei_links", "frei_rechts", "paket_da", "am_ziel",
           "container_da", "male", "bodenfarbe", "lies", "messen", "sage", "halle"]

MAX_SPALTEN, MAX_ZEILEN = 12, 10
_MAX_SCHRITTE = 1000
_MAX_FRAGEN = 5000
_FARBEN = ("rot", "blau", "gelb", "gruen", "grau", "weiss")
_BODEN = {"r": "rot", "b": "blau", "y": "gelb", "g": "gruen", "a": "grau", "w": "weiss"}   # vorgefärbte Felder
_PFEILE = "^>v<"
_HIMMEL = ("Norden", "Osten", "Süden", "Westen")
_NACH = ((0, -1), (1, 0), (0, 1), (-1, 0))
_HIER = (lambda: 0).__code__.co_filename
_RAUMTEMPERATUR = 20.0   # Feld ohne Angabe in der Welt
_OHNE_WERT = tuple(n for n in __all__ if n != "halle")


class RoboterFehler(Exception):
    """Der Roboter kann nicht weiter."""


class _Welt:
    def __init__(self, spalten, zeilen):
        self.spalten, self.zeilen = spalten, zeilen
        self.regale, self.pakete, self.ziele, self.container = set(), set(), set(), set()
        self.schilder, self.farben, self.temperaturen = {}, {}, {}
        self.start = (1, 1, 1)   # Spalte, Zeile, Blick (Index in _PFEILE)


def _lies_welt(text):
    alle = str(text).replace("\r", "").split("\n")
    while alle and not alle[0].strip():
        alle.pop(0)
    raster = []
    while alle and alle[0].strip():
        raster.append(alle.pop(0).strip())
    if not raster or len({len(z) for z in raster}) != 1:
        raise ValueError("Welt: Alle Zeilen des Lagers müssen gleich lang sein.")
    w = _Welt(len(raster[0]), len(raster))
    if w.spalten > MAX_SPALTEN or w.zeilen > MAX_ZEILEN:
        raise ValueError("Welt: höchstens %d Spalten und %d Zeilen." % (MAX_SPALTEN, MAX_ZEILEN))
    starts = []
    for z, reihe in enumerate(raster, 1):
        for s, c in enumerate(reihe, 1):
            if c == "#":
                w.regale.add((s, z))
            elif c in _PFEILE:
                starts.append((s, z, _PFEILE.index(c)))
            elif c in "PZ*":
                if c != "Z":
                    w.pakete.add((s, z))
                if c != "P":
                    w.ziele.add((s, z))
            elif c == "C":
                w.container.add((s, z))
            elif c in _BODEN:
                w.farben[(s, z)] = _BODEN[c]
            elif c != ".":
                raise ValueError("Welt: unbekanntes Zeichen „%s“ in Zeile %d." % (c, z))
    if len(starts) != 1:
        raise ValueError("Welt: genau ein Start (> < ^ v), gefunden %d." % len(starts))
    w.start = starts[0]
    for zeile in alle:
        if not zeile.strip():
            continue
        ort, gleich, schild = zeile.partition("=")
        if ort.strip().startswith("~"):
            _lies_temperaturen(w, zeile, ort, schild)
            continue
        try:
            s, z = (int(x) for x in ort.split(","))
        except ValueError:
            gleich = ""
        if not gleich or not (1 <= s <= w.spalten and 1 <= z <= w.zeilen):
            raise ValueError("Welt: Schild als „Spalte,Zeile = Text“, nicht „%s“." % zeile.strip())
        w.schilder[(s, z)] = schild.strip()
    return w


def _lies_temperaturen(w, zeile, ort, werte):
    werte = werte.split()
    try:
        z = int(ort.strip()[1:])
        zahlen = [None if x == "-" else float(x) for x in werte]
    except ValueError:
        z, zahlen = 0, []
    if not 1 <= z <= w.zeilen or len(zahlen) != w.spalten:
        raise ValueError("Welt: Temperaturen als „~Zeile = 21.5 - 23.1“ mit einem Wert je Spalte, nicht „%s“." % zeile.strip())
    for s, x in enumerate(zahlen, 1):
        if x is not None:
            w.temperaturen[(s, z)] = x


def _welt_text(w):
    def zeichen(p):
        if p == w.start[:2]:
            return _PFEILE[w.start[2]]
        if p in w.regale:
            return "#"
        if p in w.ziele:
            return "*" if p in w.pakete else "Z"
        if p in w.container:
            return "C"
        if p in w.farben:
            return next(k for k, f in _BODEN.items() if f == w.farben[p])
        return "P" if p in w.pakete else "."
    teile = ["".join(zeichen((s, z)) for s in range(1, w.spalten + 1)) for z in range(1, w.zeilen + 1)]
    if w.schilder or w.temperaturen:
        teile.append("")
    for z in sorted({z for _, z in w.temperaturen}):
        teile.append("~%d = %s" % (z, " ".join("%.1f" % w.temperaturen[(s, z)] if (s, z) in w.temperaturen else "-"
                                             for s in range(1, w.spalten + 1))))
    if w.schilder:
        teile += ["%d,%d = %s" % (s, z, t) for (s, z), t in sorted(w.schilder.items())]
    return "\n".join(teile)


class _Lage:
    """Der laufende Zustand: wo der Roboter ist, was er getan hat."""

    def __init__(self, welt, fest=False, benutzt=False):
        self.welt, self.fest, self.benutzt = welt, fest, benutzt
        self.spalte, self.zeile, self.blick = welt.start
        self.pakete, self.farben, self.container = set(welt.pakete), dict(welt.farben), set(welt.container)
        self.besucht = {(self.spalte, self.zeile)}
        self.traegt = False
        self.gesagt, self.spur = [], []
        self.fehler = None
        self.fragen = 0


_lage = _Lage(_Welt(6, 4))


def _neu(text):
    """Lädt das Lager einer Aufgabe und stellt den Roboter an den Start."""
    global _lage
    _lage = _Lage(_lies_welt(text), fest=True, benutzt=True)


def _quellzeile():
    """Zeile des Programms, die gerade einen Befehl ruft (bei eigenen Funktionen die Zeile darin)."""
    f = sys._getframe(1)
    while f is not None and f.f_code.co_filename == _HIER:
        f = f.f_back
    return f.f_lineno if f is not None else 0


def _schritt(aktion, **mehr):
    l = _lage
    l.spur.append(dict(a=aktion, z=_quellzeile(), s=l.spalte, y=l.zeile, r=l.blick, **mehr))


def _stopp(text, **mehr):
    _lage.fehler = text
    _schritt("fehler", t=text, **mehr)
    raise RoboterFehler(text)


def _bereit():
    """Vor jeder Aktion: nach einem Fehler geht nichts mehr, und es gibt eine Obergrenze gegen Endlosschleifen."""
    _lage.benutzt = True
    if _lage.fehler:
        raise RoboterFehler(_lage.fehler)
    if len(_lage.spur) >= _MAX_SCHRITTE:
        _stopp("Nach %d Schritten ist der Roboter immer noch nicht fertig. "
               "Ändert sich in deiner Schleife etwas an der Bedingung?" % _MAX_SCHRITTE)


def _frage():
    _lage.benutzt = True
    _lage.fragen += 1
    if _lage.fehler or _lage.fragen > _MAX_FRAGEN:
        _bereit()
        _stopp("Der Roboter fragt immer wieder dasselbe und kommt nicht weiter. "
               "Ändert sich in deiner Schleife etwas an der Bedingung?")


def _ort():
    return "Spalte %d, Reihe %d" % (_lage.spalte, _lage.zeile)


def _voraus(drehung=0):
    ds, dz = _NACH[(_lage.blick + drehung) % 4]
    return (_lage.spalte + ds, _lage.zeile + dz)


def _im_lager(p):
    return 1 <= p[0] <= _lage.welt.spalten and 1 <= p[1] <= _lage.welt.zeilen


def vor():
    """Fährt ein Feld vorwärts."""
    _bereit()
    p = _voraus()
    if not _im_lager(p):
        _stopp("Vor dem Roboter ist die Wand. Er steht in %s." % _ort(), hs=p[0], hy=p[1])
    if p in _lage.welt.regale:
        _stopp("Vor dem Roboter steht ein Regal (Spalte %d, Reihe %d)." % p, hs=p[0], hy=p[1])
    geschoben = {}
    if p in _lage.container:
        ds, dz = _NACH[_lage.blick]
        dahinter = (p[0] + ds, p[1] + dz)
        if not _im_lager(dahinter) or dahinter in _lage.welt.regale:
            grund = "dahinter ist die Wand" if not _im_lager(dahinter) else "dahinter steht ein Regal"
        elif dahinter in _lage.container:
            grund = "dahinter steht noch ein Container"
        elif dahinter in _lage.pakete:
            grund = "dahinter liegt ein Paket"
        else:
            grund = ""
        if grund:
            _stopp("Der Container lässt sich nicht weiterschieben, %s (Spalte %d, Reihe %d)." % ((grund,) + p), hs=p[0], hy=p[1])
        _lage.container.remove(p)
        _lage.container.add(dahinter)
        geschoben = {"c": list(dahinter)}
    _lage.spalte, _lage.zeile = p
    _lage.besucht.add(p)
    _schritt("vor", **geschoben)


def _drehe(aktion, um):
    _bereit()
    _lage.blick = (_lage.blick + um) % 4
    _schritt(aktion)


def links():
    """Vierteldrehung nach links."""
    _drehe("links", -1)


def rechts():
    """Vierteldrehung nach rechts."""
    _drehe("rechts", 1)


def nimm():
    """Nimmt das Paket auf dem eigenen Feld auf."""
    _bereit()
    p = (_lage.spalte, _lage.zeile)
    if p not in _lage.pakete:
        _stopp("Hier liegt kein Paket (%s)." % _ort())
    if _lage.traegt:
        _stopp("Der Roboter trägt schon ein Paket. Erst ablegen(), dann das nächste nehmen (%s)." % _ort())
    _lage.pakete.remove(p)
    _lage.traegt = True
    _schritt("nimm")


def ablegen():
    """Stellt das getragene Paket auf das eigene Feld."""
    _bereit()
    p = (_lage.spalte, _lage.zeile)
    if not _lage.traegt:
        _stopp("Der Roboter trägt kein Paket, er kann nichts abstellen (%s)." % _ort())
    if p in _lage.pakete:
        _stopp("Hier steht schon ein Paket (%s)." % _ort())
    _lage.pakete.add(p)
    _lage.traegt = False
    _schritt("ablegen")


def _feld_frei(p):
    return _im_lager(p) and p not in _lage.welt.regale and p not in _lage.container


def frei():
    """True, wenn das Feld vor dem Roboter frei ist (keine Wand, kein Regal, kein Container)."""
    _frage()
    return _feld_frei(_voraus())


def frei_links():
    """True, wenn das Feld links neben dem Roboter frei ist."""
    _frage()
    return _feld_frei(_voraus(-1))


def frei_rechts():
    """True, wenn das Feld rechts neben dem Roboter frei ist."""
    _frage()
    return _feld_frei(_voraus(1))


def container_da():
    """True, wenn direkt vor dem Roboter ein Rollcontainer steht. Mit vor() schiebt er ihn weiter."""
    _frage()
    return _voraus() in _lage.container


def paket_da():
    """True, wenn auf dem eigenen Feld ein Paket liegt."""
    _frage()
    return (_lage.spalte, _lage.zeile) in _lage.pakete


def am_ziel():
    """True, wenn der Roboter auf einem Zielfeld steht."""
    _frage()
    return (_lage.spalte, _lage.zeile) in _lage.welt.ziele


def male(farbe):
    """Färbt das Feld unter dem Roboter: rot, blau, gelb, gruen, grau oder weiss."""
    _bereit()
    f = str(farbe).strip().lower().replace("ü", "ue").replace("ß", "ss")
    if f not in _FARBEN:
        _stopp("Diese Farbe kennt der Roboter nicht: „%s“. Möglich sind: %s." % (farbe, ", ".join(_FARBEN)))
    _lage.farben[(_lage.spalte, _lage.zeile)] = f
    _schritt("male", f=f)


def bodenfarbe():
    """Farbe des eigenen Feldes als Text, zum Beispiel "rot"; "" ohne Farbe."""
    _frage()
    return _lage.farben.get((_lage.spalte, _lage.zeile), "")


def lies():
    """Text auf dem Schild des eigenen Feldes, "" ohne Schild."""
    _frage()
    return _lage.welt.schilder.get((_lage.spalte, _lage.zeile), "")


def messen():
    """Temperatur auf dem eigenen Feld in Grad Celsius, eine Kommazahl; ohne Angabe im Lager 20.0."""
    _frage()
    return _lage.welt.temperaturen.get((_lage.spalte, _lage.zeile), _RAUMTEMPERATUR)


def sage(text):
    """Zeigt den Text in einer Sprechblase."""
    _bereit()
    _lage.gesagt.append(str(text))
    _schritt("sage", t=str(text)[:80])


def halle(spalten, zeilen):
    """Leere Halle zum freien Spielen; der Roboter steht links oben und schaut nach Osten."""
    global _lage
    if _lage.fest:
        _lage.benutzt = True
        _stopp("In dieser Aufgabe steht das Lager schon. Lösche die Zeile mit halle(...).")
    if not (isinstance(spalten, int) and isinstance(zeilen, int)
            and 1 <= spalten <= MAX_SPALTEN and 1 <= zeilen <= MAX_ZEILEN):
        raise RoboterFehler("halle(spalten, zeilen): 1 bis %d Spalten und 1 bis %d Zeilen." % (MAX_SPALTEN, MAX_ZEILEN))
    _lage = _Lage(_Welt(spalten, zeilen), benutzt=True)


# ------------------------------------------------------------ für die Ansicht

def _ohne_klammern(quelle):
    """[(Zeile, Name)] für Befehle, die ohne () dastehen: `vor` tut nichts, `if frei:` ist immer wahr."""
    try:
        baum = ast.parse(quelle or "")
    except (SyntaxError, ValueError):
        return []
    knoten = list(ast.walk(baum))
    gerufen = {id(k.func) for k in knoten if isinstance(k, ast.Call)}
    eigene = {k.id for k in knoten if isinstance(k, ast.Name) and isinstance(k.ctx, ast.Store)}
    eigene |= {k.name for k in knoten if isinstance(k, ast.FunctionDef)} | {k.arg for k in knoten if isinstance(k, ast.arg)}
    return sorted((k.lineno, k.id) for k in knoten
                  if isinstance(k, ast.Name) and isinstance(k.ctx, ast.Load) and k.id in _OHNE_WERT
                  and k.id not in eigene and id(k) not in gerufen)


def _fahrt(quelle):
    return {"welt": _welt_text(_lage.welt), "schritte": _lage.spur, "klammern": _ohne_klammern(quelle)}


def _abschluss(quelle):
    """Nach einem Lauf im Kurs: die Fahrt an die Seite schicken."""
    if not (_lage.benutzt or _ohne_klammern(quelle)):
        return
    try:
        import kursausgabe
    except ImportError:
        return
    kursausgabe.zeige("roboter", json.dumps(_fahrt(quelle), ensure_ascii=False))


# ------------------------------------------------------------ für tests.py

def _zahl(x):
    try:
        return float(str(x).strip().replace(",", "."))
    except ValueError:
        return None


def _gleich(a, b):
    za, zb = _zahl(a), _zahl(b)
    if za is not None and zb is not None:
        return abs(za - zb) < 1e-9
    return str(a).strip().casefold() == str(b).strip().casefold()


def _feld(p):
    return "Spalte %d, Reihe %d" % p


def _anzahl_befehle(quelle):
    """Befehlszeilen: jede Anweisung zählt, auch zwei in einer Zeile; import, Kommentare und Leerzeilen nicht."""
    try:
        baum = ast.parse(quelle)
    except (SyntaxError, ValueError):
        return 0
    return sum(1 for k in ast.walk(baum)
               if isinstance(k, ast.stmt) and not isinstance(k, (ast.Import, ast.ImportFrom))
               and not (isinstance(k, ast.Expr) and isinstance(k.value, ast.Constant)))


class _Lauf:
    """Ergebnis eines Programmlaufs in einem Lager. `start` ist das Lager vorher, der Rest der Stand danach."""

    def __init__(self, pruefung, nr, abbruch):
        l = _lage
        self._pruefung, self.nr = pruefung, nr
        self.name = "Lager %d" % (nr + 1) if len(pruefung.welten) > 1 else ""
        self.start = l.welt
        self.spalte, self.zeile, self.blick = l.spalte, l.zeile, _HIMMEL[l.blick]
        self.pakete, self.ziele, self.farben = set(l.pakete), set(l.welt.ziele), dict(l.farben)
        self.container = set(l.container)
        self.besucht, self.traegt = set(l.besucht), l.traegt
        self.gesagt, self.spur = list(l.gesagt), list(l.spur)
        self.daten = _fahrt(pruefung.quelle)
        self.abbruch = None
        if l.fehler:
            zeile = l.spur[-1]["z"] if l.spur else 0
            self.abbruch = (l.fehler, "", zeile)
        elif abbruch:
            letzte = abbruch[0].strip().split("\n")[-1]
            self.abbruch = (letzte, abbruch[1], abbruch[2])

    def fehler(self, problem, tipp=None):
        """Die Prüfung scheitert an diesem Lager; die Ansicht zeigt es."""
        if self._pruefung.gescheitert is None:
            self._pruefung.gescheitert = self.nr
        if not self.spur:
            klammern = _ohne_klammern(self._pruefung.quelle)
            if klammern:
                tipp = "Fehlen die Klammern? In Zeile %d steht %s ohne (), so passiert nichts." % klammern[0]
            elif not tipp:
                tipp = "Der Roboter hat nichts getan. Ruf einen Befehl oder deine Funktion auf."
        self._pruefung.melde((self.name + ": " if self.name else "") + problem, tipp=tipp)


class _Pruefung:
    def __init__(self, quelle, welten, fahre, melde):
        self.quelle, self.welten, self.fahre, self.melde = quelle, welten, fahre, melde
        self.laeufe = {}
        self.gescheitert = None

    def lauf(self, nr):
        if nr not in self.laeufe:
            abbruch = self.fahre(nr)
            self.laeufe[nr] = _Lauf(self, nr, abbruch)
        return self.laeufe[nr]

    def fahrten(self):
        """Ein Lauf je Lager, ohne etwas zu prüfen."""
        return [self.lauf(nr) for nr in range(len(self.welten))]

    def ergebnisse(self):
        """Alle Läufe ohne Abbruch; bricht einer ab, scheitert der Test daran."""
        for l in self.fahrten():
            if l.abbruch:
                text, hinweis, zeile = l.abbruch
                text = text.replace("RoboterFehler: ", "")
                l.fehler(("Zeile %d: %s" % (zeile, text)) if zeile else text, tipp=hinweis or None)
            yield l

    def pruefe_ohne_abbruch(self):
        """Das Programm läuft in jedem Lager bis zum Ende, ohne anzustoßen."""
        list(self.ergebnisse())

    def pruefe_pakete(self):
        """Alle Pakete stehen auf Zielen (bei weniger Zielen als Paketen: alle Ziele belegt)."""
        for l in self.ergebnisse():
            if not l.ziele:
                raise AssertionError("Testfehler: In diesem Lager gibt es kein Ziel.")
            soll = min(len(l.start.pakete), len(l.ziele))
            ist = len(l.pakete & l.ziele)
            if ist < soll:
                l.fehler("%d von %d Paketen %s auf einem Ziel." % (ist, soll, "steht" if ist == 1 else "stehen"),
                         tipp="Der Roboter trägt noch eines. Fehlt ein ablegen()?" if l.traegt else None)
            elif l.traegt:
                l.fehler("Der Roboter trägt am Ende noch ein Paket.")

    def pruefe_container(self):
        """Alle Rollcontainer stehen auf Zielen (bei weniger Zielen als Containern: alle Ziele belegt)."""
        for l in self.ergebnisse():
            soll = min(len(l.start.container), len(l.ziele))
            ist = len(l.container & l.ziele)
            if ist < soll:
                l.fehler("Der Container steht noch nicht auf dem Ziel." if soll == 1 else
                         "%d von %d Containern stehen auf einem Ziel." % (ist, soll))

    def pruefe_position(self, spalte=None, zeile=None, am_ziel=False, blick=None):
        """Wo der Roboter am Ende steht. Werte dürfen Funktionen des Lagers sein: spalte=lambda w: w.spalten"""
        for l in self.ergebnisse():
            s, z, b = (v(l.start) if callable(v) else v for v in (spalte, zeile, blick))
            hier = _feld((l.spalte, l.zeile))
            if am_ziel and (l.spalte, l.zeile) not in l.ziele:
                l.fehler("Der Roboter steht am Ende nicht auf dem Ziel, sondern in %s." % hier)
            if (s is not None and s != l.spalte) or (z is not None and z != l.zeile):
                l.fehler("Der Roboter steht am Ende in %s. Dort soll er nicht stehen bleiben." % hier)
            if b is not None and b.casefold() != l.blick.casefold():
                l.fehler("Der Roboter schaut am Ende nach %s, das stimmt noch nicht." % l.blick)

    def pruefe_farben(self, soll):
        """soll: {(spalte, zeile): farbe} oder eine Funktion des Lagers. Andere Felder bleiben ungefärbt."""
        for l in self.ergebnisse():
            ziel = soll(l.start) if callable(soll) else soll
            falsch = sorted((p for p in set(ziel) | set(l.farben) if ziel.get(p) != l.farben.get(p)),
                            key=lambda p: (p[1], p[0]))
            if not falsch:
                continue
            p = falsch[0]
            if p not in l.farben:
                was = "ist noch nicht gefärbt"
            elif p not in ziel:
                was = "soll nicht gefärbt sein"
            else:
                was = "hat die falsche Farbe"
            mehr = "" if len(falsch) == 1 else " (%d Felder stimmen nicht)" % len(falsch)
            l.fehler("Das Feld in %s %s%s." % (_feld(p), was, mehr))

    def pruefe_besucht(self, felder):
        """Der Roboter war auf allen diesen Feldern: Liste von (spalte, zeile) oder eine Funktion des Lagers."""
        for l in self.ergebnisse():
            soll = set(felder(l.start) if callable(felder) else felder)
            fehlt = sorted(soll - l.besucht, key=lambda p: (p[1], p[0]))
            if fehlt:
                l.fehler("Der Roboter war noch nicht überall. Zum Beispiel fehlt %s." % _feld(fehlt[0]))

    def pruefe_gesagt(self, soll):
        """Das zuletzt Gesagte; soll ist ein Wert oder eine Funktion des Lagers (z. B. lambda w: len(w.pakete))."""
        for l in self.ergebnisse():
            ziel = soll(l.start) if callable(soll) else soll
            if not l.gesagt:
                l.fehler("Der Roboter hat nichts gesagt.", tipp="Zum Sprechen gibt es sage(...).")
            elif not _gleich(l.gesagt[-1], ziel):
                l.fehler("Der Roboter sagt „%s“. Das stimmt hier nicht." % l.gesagt[-1][:60])

    def pruefe_zeilen(self, hoechstens, tipp="Was wiederholt sich? Eine Schleife spart Zeilen."):
        """Das Programm kommt mit höchstens so vielen Befehlszeilen aus."""
        n = _anzahl_befehle(self.quelle)
        if n > hoechstens:
            self.melde("Dein Programm hat %d Befehlszeilen, erlaubt sind höchstens %d." % (n, hoechstens),
                       tipp=tipp)

    def spuren(self):
        """Alle Fahrten für die Ansicht."""
        laeufe = self.fahrten()
        nr = self.gescheitert
        if nr is None:
            nr = next((l.nr for l in laeufe if l.abbruch), None)
        return {"fahrten": [l.daten for l in laeufe], "gescheitert": nr}


_pruefung = None


def _pruefhilfen(quelle, welten, fahre, melde):
    """Die Funktionen für tests.py; aufgaben.js legt sie in den Namensraum der Tests."""
    global _pruefung
    _pruefung = _Pruefung(quelle, welten, fahre, melde)
    return {n: getattr(_pruefung, n) for n in
            ("fahrten", "pruefe_ohne_abbruch", "pruefe_pakete", "pruefe_container", "pruefe_position", "pruefe_farben",
             "pruefe_besucht", "pruefe_gesagt", "pruefe_zeilen")}


def _testspuren():
    return _pruefung.spuren()
