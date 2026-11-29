"""Termin 11, Video 1: Python-Werkzeugkasten: Eine Variable, viele Werte (Liste anlegen mit print und len, Element lesen und aendern mit dem Index,
das letzte Element und der IndexError). Karte 4 (while mit and, Bestwert) kommt im Video nicht vor.
Aufruf: python render.py [text|zeiten|scan|probe [Ordner]|stills t1 t2 ..]
Vertonung (tts) sowie full und mux startet nur der Orchestrator.
Code und Ausgaben wie im Labor, Station 1 (Zuschnitt briefing/termin-11-zuschnitt.md); alles nachgerechnet."""
import os, sys, math, io, contextlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "v01-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v02-common"))
from b02 import *
from texte import SRC

NAME = "v11-python"; LABEL = "DHBW · Informatik · Termin 11 · Python-Werkzeugkasten: Eine Variable, viele Werte"
SECS = make_secs(SRC)
AT = {i: zeiten(SECS, i) for i in range(1, len(SECS) + 1)}


def lauf(code):
    """Fuehrt den Code aus. Gibt (Ausgabezeilen, Fehlertext oder None) zurueck; Fehlertext wie in Python: 'IndexError: list index out of range'."""
    buf = io.StringIO(); fehler = None
    try:
        with contextlib.redirect_stdout(buf): exec(code, {})
    except Exception as e:
        fehler = f"{type(e).__name__}: {e}"
    return buf.getvalue().splitlines(), fehler


# ---------------------------------------------------------------- Fachwerte (nachgerechnet, wie die Karten im Labor)
CODE_K1 = ["punkte = [7, 3, 9]", "print(punkte)", "print(len(punkte))"]
OUT_K1, FEH_K1 = lauf(NL.join(CODE_K1)); assert OUT_K1 == ["[7, 3, 9]", "3"] and FEH_K1 is None, OUT_K1
CODE_K2 = ["punkte = [7, 3, 9]", "print(punkte[0])", "punkte[1] = 5", "print(punkte)"]
OUT_K2, FEH_K2 = lauf(NL.join(CODE_K2)); assert OUT_K2 == ["7", "[7, 5, 9]"] and FEH_K2 is None, OUT_K2
CODE_K3 = ["punkte = [7, 3, 9]", "print(punkte[len(punkte) - 1])", "print(punkte[3])"]
OUT_K3, FEH_K3 = lauf(NL.join(CODE_K3)); assert OUT_K3 == ["9"] and FEH_K3 == "IndexError: list index out of range", (OUT_K3, FEH_K3)
assert len([7, 3, 9]) - 1 == 2


def pos(i, k, snip, after=None):
    """Anteil (0..1) im Satz k der Szene i, an dem der Sprechtext `snip` beginnt (zeichenproportional, leicht vorgezogen)."""
    s = SECS[i - 1][k][1]; st = s.find(after) if after else 0
    j = s.find(snip, max(st, 0)); assert j >= 0, f"Sprechtext enthaelt nicht: {snip!r}"
    return max(0.0, j / len(s) - 0.02)


def kasten(d, x, y, w, h, nr, titel, code, untertitel, col=RED):
    """Karte des Werkzeugkastens, flach (Zahl, Titel, Beispielcode, Untertitel)."""
    imbild(y, y + h, "Werkzeugkarte")
    card(d, x, y, w, h, stripe=False); d.rounded_rectangle((x, y, x + w, y + 10), 5, fill=col)
    num_circle(d, x + 44, y + 58, 22, nr, col)
    TB(d, x + 80, y + 58, titel, F(30, 700), DARK, w - 100, "lm", "Kartentitel")
    d.rounded_rectangle((x + 20, y + 100, x + w - 20, y + 156), 10, fill=BOX)
    TB(d, x + w / 2, y + 128, code, M(22), CODE_T, w - 64, "mm", "Kartencode")
    TB(d, x + 24, y + 176, untertitel, F(26, 600), GREY, w - 48, "la", "Karten-Untertitel")


def gestrichelt(d, x0, y0, x1, y1, col, w=4, strich=12, luecke=8):
    for x in range(int(x0), int(x1), strich + luecke):
        d.line((x, y0, min(x + strich, x1), y0), fill=col, width=w); d.line((x, y1, min(x + strich, x1), y1), fill=col, width=w)
    for y in range(int(y0), int(y1), strich + luecke):
        d.line((x0, y, x0, min(y + strich, y1)), fill=col, width=w); d.line((x1, y, x1, min(y + strich, y1)), fill=col, width=w)


FW, FH, FG = 100, 84, 20
FBREIT = 3 * FW + 2 * FG


def faecher(d, x, y, werte, nummern=False, hl=None, fill=None):
    """Liste als Faecher nebeneinander. hl: {Index: Farbe}; nummern: Index unter dem Fach; fill: {Index: Hintergrund}."""
    hl = hl or {}; fill = fill or {}
    for i, v in enumerate(werte):
        xx = x + i * (FW + FG); col = hl.get(i, DARK)
        d.rounded_rectangle((xx, y, xx + FW, y + FH), 14, fill=fill.get(i, WHITE), outline=col, width=5 if i in hl else 3)
        T2(d, xx + FW / 2, y + FH / 2, str(v), F(48, 700), col, "mm")
        if nummern: T2(d, xx + FW / 2, y + FH + 30, str(i), F(34, 700), hl.get(i, GREY), "mm")


def luecke_fach(d, x, y, nr, col=RED):
    """Das Fach, das es nicht gibt: gestrichelt, mit Fragezeichen."""
    xx = x + nr * (FW + FG); gestrichelt(d, xx, y, xx + FW, y + FH, col)
    T2(d, xx + FW / 2, y + FH / 2, "?", F(54, 700), col, "mm"); T2(d, xx + FW / 2, y + FH + 30, str(nr), F(34, 700), col, "mm")


def ausgabe(zeilen):
    """Zeilen fuer lauf_panel aus [(zeit, text)] oder [(zeit, text, farbe)]."""
    return [(z[0], z[1], None, None) + ((z[2],) if len(z) > 2 else ()) for z in zeilen]


CX, CY, CW, CS, CLH = 60, 116, 640, 26, 46
FX, FY = 740, 340
NX, NW = 740, 480


def codefenster(f, t, lines, tm, aktiv):
    n = len(lines)
    assert CY + code_h(n, CLH) <= 690
    E(f, t, 0.0, lambda d, dy: code_lauf(d, CX, CY + dy, CW, lines, t, CS, CLH, times=tm, aktiv=aktiv))


def geo(dy, n): return CodeGeo(CX, CY + dy, CW, CS, CLH, n)


# ---------------------------------------------------------------- 1 Drei Karten
def sc1(f, t, ct):
    a = lambda k, fr=0.0: AT[1](ct, k, fr)
    kopf(f, t, "Drei Karten im Werkzeugkasten")

    def vorher(d, dy):
        TB(d, 60, 150 + dy, "bisher", F(28, 700), GREY, 200, "lm", "Beschriftung")
        d.rounded_rectangle((60, 176 + dy, 60 + FW, 176 + FH + dy), 14, fill=WHITE, outline=DARK, width=3)
        T2(d, 60 + FW / 2, 176 + FH / 2 + dy, "7", F(48, 700), DARK, "mm")
        TB(d, 60, 290 + dy, "ein Name, ein Wert", F(26, 600), GREY, 300, "lm", "Beschriftung")
    E(f, t, a(0, 0.0), vorher)

    def nachher(d, dy):
        TB(d, 560, 150 + dy, "jetzt: eine Liste", F(28, 700), RED, 300, "lm", "Beschriftung")
        faecher(d, 560, 176 + dy, [7, 3, 9], hl={0: RED, 1: RED, 2: RED})
        TB(d, 560, 290 + dy, "ein Name, viele Werte", F(26, 600), GREY, 400, "lm", "Beschriftung")
    E(f, t, a(0, pos(1, 0, "Jetzt bekommt")), nachher)
    karten = [(1, "Liste anlegen", "punkte = [7, 3, 9]", "print und len", a(1, pos(1, 1, "Karte eins"))),
              (2, "Lesen und ändern", "punkte[1] = 5", "der Index beginnt bei 0", a(1, pos(1, 1, "Karte zwei"))),
              (3, "Das letzte Element", "punkte[len(punkte) - 1]", "und der IndexError", a(1, pos(1, 1, "Karte drei")))]
    for k, (nr, titel, code, unter, tin) in enumerate(karten):
        x = 60 + k * 395
        E(f, t, tin, lambda d, dy, x=x, nr=nr, titel=titel, code=code, unter=unter: kasten(d, x, 360 + dy, 375, 230, nr, titel, code, unter))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 60, 616 + dy, 1160, 44, "Alles aus Termin 02 bis 10 gilt weiter", LIGHTK, DARK, 26, 700, outl=LINE))


# ---------------------------------------------------------------- 2 Karte 1: Liste anlegen
def sc2(f, t, ct):
    a = lambda k, fr=0.0: AT[2](ct, k, fr)
    kopf(f, t, "Karte 1: Liste anlegen")
    tm = [a(0, 0.0), a(1, 0.0), a(2, 0.0)]
    aktiv = aktuell(t, [(a(0, 0.0), {0}), (a(1, 0.0), {1}), (a(2, 0.0), {2}), (a(3, 0.0), None)])
    codefenster(f, t, CODE_K1, tm, aktiv)
    g = lambda dy: geo(dy, 3)
    l0, l1 = spalte(CODE_K1[0], "[7, 3, 9]")
    E(f, t, a(0, pos(2, 0, "eckigen")), lambda d, dy: code_markiere(d, g(dy), 0, l0, l1, BLUE), tout=a(1, 0.0))
    E(f, t, a(0, pos(2, 0, "eckigen")), lambda d, dy: zeilen_notiz(d, g(dy), 0, NX, NW, "eckige Klammern, Komma dazwischen", LIGHTB, BLUE, size=22, h=36, outl=BLUE), tout=a(1, 0.0))
    E(f, t, a(0, pos(2, 0, "Die Liste heißt")), lambda d, dy: faecher(d, FX, FY + dy, [7, 3, 9]))
    zl = ausgabe([(a(1, 0.55), OUT_K1[0]), (a(2, 0.55), OUT_K1[1])])
    E(f, t, a(1, 0.5), lambda d, dy: lauf_panel(d, 60, 340 + dy, 640, zl, t, 28, 44, "Ausgabe"))
    c0, c1 = spalte(CODE_K1[2], "len(punkte)")
    E(f, t, a(2, 0.0), lambda d, dy: code_markiere(d, g(dy), 2, c0, c1, RED), tout=a(3, 0.0))
    E(f, t, a(1, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 1, NX, NW, "zeigt die ganze Liste", LIGHTG, GREEN, size=22, h=36, outl=GREEN), tout=a(2, 0.0))
    E(f, t, a(2, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 2, NX, NW, "len zählt die Elemente", LIGHTR, RED, size=22, h=36, outl=RED), tout=a(3, 0.0))
    E(f, t, a(2, pos(2, 2, "Das Ergebnis")), lambda d, dy: tag(d, FX, FY + 150 + dy, FBREIT, 52, "3 Elemente", LIGHTR, RED, 28, 700, outl=RED))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 60, 580 + dy, 1160, 64, "Ein Name, mehrere Werte: len zählt sie", RED, WHITE, 38))


# ---------------------------------------------------------------- 3 Karte 2: lesen und aendern
def sc3(f, t, ct):
    a = lambda k, fr=0.0: AT[3](ct, k, fr)
    kopf(f, t, "Karte 2: Element lesen und ändern")
    tm = [a(0, 0.0), a(1, 0.0), a(2, 0.0), a(3, 0.0)]
    aktiv = aktuell(t, [(a(0, 0.0), {0}), (a(1, 0.0), {1}), (a(2, 0.0), {2}), (a(3, 0.0), {3}), (a(3, 0.99), None)])
    codefenster(f, t, CODE_K2, tm, aktiv)
    g = lambda dy: geo(dy, 4)
    t_idx = a(0, pos(3, 0, "Der Index"))
    t_lies = a(1, pos(3, 1, "Darum"))
    t_ae = a(2, pos(3, 2, "schreibt"))
    E(f, t, a(0, 0.0), lambda d, dy: faecher(d, FX, FY + dy, [7, 3, 9]), tout=t_idx)
    E(f, t, t_idx, lambda d, dy: faecher(d, FX, FY + dy, [7, 3, 9], nummern=True), tout=t_lies)
    E(f, t, t_lies, lambda d, dy: faecher(d, FX, FY + dy, [7, 3, 9], nummern=True, hl={0: RED}, fill={0: LIGHTR}), tout=t_ae)
    E(f, t, t_ae, lambda d, dy: faecher(d, FX, FY + dy, [7, 5, 9], nummern=True, hl={1: GREEN}, fill={1: LIGHTG}))
    i0, i1 = spalte(CODE_K2[1], "[0]")
    E(f, t, t_lies, lambda d, dy: code_markiere(d, g(dy), 1, i0, i1, RED, 4), tout=a(2, 0.0))
    E(f, t, a(1, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 1, NX, NW, "der Index beginnt bei 0", LIGHTR, RED, size=22, h=36, outl=RED), tout=a(2, 0.0))
    s0, s1 = spalte(CODE_K2[2], "punkte[1]")
    E(f, t, t_ae, lambda d, dy: code_markiere(d, g(dy), 2, s0, s1, GREEN, 4), tout=a(3, 0.0))
    E(f, t, a(2, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 2, NX, NW, "Fach 1 bekommt die 5", LIGHTG, GREEN, size=22, h=36, outl=GREEN), tout=a(3, 0.0))
    E(f, t, a(2, pos(3, 2, "Die drei ist")), lambda d, dy: tag(d, FX, FY + 150 + dy, FBREIT, 52, "die 3 ist weg", LIGHTK, DARK, 28, 700, outl=LINE), tout=a(3, 0.0))
    zl = ausgabe([(a(1, 0.8), OUT_K2[0]), (a(3, 0.75), OUT_K2[1])])
    E(f, t, a(1, 0.7), lambda d, dy: lauf_panel(d, 60, 380 + dy, 640, zl, t, 28, 44, "Ausgabe"))
    E(f, t, a(3, pos(3, 3, "Links vom")), lambda d, dy: tag(d, 740, 520 + dy, 480, 52, "links vom =: wohin der Wert kommt", LIGHTA, AMB, 24, 700, outl=AMB))
    E(f, t, a(3, pos(3, 3, "Die Liste ist jetzt")), lambda d, dy: tag(d, 60, 600 + dy, 1160, 64, "Index ab 0, ändern mit =", RED, WHITE, 38))


# ---------------------------------------------------------------- 4 Karte 3: das letzte Element und der Fehler
def sc4(f, t, ct):
    a = lambda k, fr=0.0: AT[4](ct, k, fr)
    kopf(f, t, "Karte 3: das letzte Element und der Fehler")
    tm = [a(0, 0.0), a(0, 0.1), a(1, 0.0)]
    aktiv = aktuell(t, [(a(0, 0.0), {1}), (a(1, 0.0), {2}), (a(3, 0.0), None)])
    codefenster(f, t, CODE_K3, tm, aktiv)
    g = lambda dy: geo(dy, 3)
    t_bei = a(0, pos(4, 0, "Bei drei"))
    m0, m1 = spalte(CODE_K3[1], "len(punkte) - 1")
    E(f, t, a(0, pos(4, 0, "Das letzte")), lambda d, dy: code_markiere(d, g(dy), 1, m0, m1, GREEN, 4), tout=a(1, 0.0))
    E(f, t, a(0, 0.0), lambda d, dy: faecher(d, FX, FY + dy, [7, 3, 9], nummern=True), tout=t_bei)
    E(f, t, t_bei, lambda d, dy: faecher(d, FX, FY + dy, [7, 3, 9], nummern=True, hl={2: GREEN}, fill={2: LIGHTG}))
    E(f, t, a(0, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 1, NX, NW, "letzte Nummer: len(punkte) - 1", LIGHTG, GREEN, size=22, h=36, outl=GREEN), tout=a(1, 0.0))
    n0, n1 = spalte(CODE_K3[2], "[3]")
    E(f, t, a(1, 0.0), lambda d, dy: code_markiere(d, g(dy), 2, n0, n1, RED, 4))
    E(f, t, a(1, pos(4, 1, "Sie fragt")), lambda d, dy: luecke_fach(d, FX, FY + dy, 3))
    E(f, t, a(1, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 2, NX, NW, "Fach 3 gibt es nicht", LIGHTR, RED, size=22, h=36, outl=RED))
    zl = ausgabe([(a(0, 0.8), OUT_K3[0]), (a(2, 0.0), FEH_K3, RED)])
    E(f, t, a(0, 0.7), lambda d, dy: lauf_panel(d, 60, 340 + dy, 640, zl, t, 24, 44, "Ausgabe"))
    E(f, t, a(2, pos(4, 2, "Das heißt")), lambda d, dy: tag(d, 740, 520 + dy, 480, 52, "Diese Nummer gibt es nicht", LIGHTR, RED, 26, 700, outl=RED))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 60, 580 + dy, 1160, 64, "Nummern: 0 bis len(punkte) - 1", RED, WHITE, 38))


SCENES = {1: sc1, 2: sc2, 3: sc3, 4: sc4}
assert len(SRC) == len(SCENES) == 4


def poster(path):
    f = Frame()
    def fn(d, dy):
        d.rectangle((0, 0, 24, H), fill=RED)
        T2(d, 90, 110, "Termin 11 · Informatik", F(34, 600), GREY)
        T2(d, 90, 160, "Python-", F(84, 700), DARK)
        T2(d, 90, 256, "Werkzeugkasten", F(84, 700), DARK)
        T2(d, 90, 384, "Eine Variable, viele Werte", F(34, 400), GREY)
        for k, wort in enumerate(("len", "Index", "IndexError")):
            chip(d, 90 + k * 230, 470, 215, 70, wort, BOX, CODE_K, 28, outl=BOX, mono=True)
        faecher(d, 760, 250, [7, 3, 9], nummern=True)
        T2(d, 1220, 694, LABEL, F(16, 400), GREY, "ra")
    f.el(1, fn); f.img.save(path)


if __name__ == "__main__":
    dispatch(HERE, SRC, SECS, SCENES, LABEL, poster, NAME)
