"""Termin 12, Video 2: Python-Werkzeugkasten: Durch die Liste (Schleife über eine Liste, Durchschnitt, leere Liste und append, Merker für das Minimum).
Aufruf: python render.py [text|zeiten|scan|probe [Ordner]|stills t1 t2 ..]
Vertonung (tts) sowie full und mux startet nur der Orchestrator.
Code und Ausgaben wie im Labor, Station 1 (Zuschnitt briefing/termin-12-zuschnitt.md, Abschnitt F, Station 1); alles mit Python 3.13 nachgerechnet."""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "v01-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v02-common"))
from b02 import *
from texte import SRC

NAME = "v12-python"; LABEL = "DHBW · Informatik · Termin 12 · Python-Werkzeugkasten: Durch die Liste"
SECS = make_secs(SRC)
AT = {i: zeiten(SECS, i) for i in range(1, len(SECS) + 1)}

# ---------------------------------------------------------------- Fachwerte (nachgerechnet, wie die Karten im Labor)
CODE_K1 = ["punkte = [7, 3, 9]", "for p in punkte:", "    print(p + 1)"]
OUT_K1 = run(NL.join(CODE_K1)); assert OUT_K1 == ["8", "4", "10"], OUT_K1

CODE_K2 = ["noten = [2, 1, 3, 2, 4]", "summe = 0", "for n in noten:", "    summe = summe + n", "schnitt = summe / len(noten)", 'print(f"Durchschnitt: {schnitt:.2f}")']
OUT_K2 = run(NL.join(CODE_K2)); assert OUT_K2 == ["Durchschnitt: 2.40"], OUT_K2
NOTEN = [2, 1, 3, 2, 4]; SUMMEN = [sum(NOTEN[:k + 1]) for k in range(5)]
assert SUMMEN == [2, 3, 6, 8, 12] and len(NOTEN) == 5 and 12 / 5 == 2.4

CODE_K3 = ["zahlen = []", "zahlen.append(5)", "zahlen.append(2)", "print(zahlen)"]
OUT_K3 = run(NL.join(CODE_K3)); assert OUT_K3 == ["[5, 2]"], OUT_K3

CODE_K4 = ["werte = [5, 3, 8, 1, 9, 2]", "kleinste = werte[0]", "for w in werte:", "    if w < kleinste:", "        kleinste = w", "print(kleinste)"]
OUT_K4 = run(NL.join(CODE_K4)); assert OUT_K4 == ["1"], OUT_K4
WERTE = [5, 3, 8, 1, 9, 2]; MERKER = []
_m = WERTE[0]
for _w in WERTE:
    if _w < _m: _m = _w
    MERKER.append(_m)
assert MERKER == [5, 3, 3, 1, 1, 1], MERKER
try:
    run(NL.join(["werte = []", "kleinste = werte[0]"])); raise AssertionError("leere Liste muss IndexError geben")
except IndexError as _e:
    assert str(_e) == "list index out of range"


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


def fach(d, x, y, w, h, wert, col=DARK, fill=WHITE, outl=LINE, wd=2, size=40):
    imbild(y, y + h, "Fach")
    d.rounded_rectangle((x, y, x + w, y + h), 12, fill=fill, outline=outl, width=wd)
    TB(d, x + w / 2, y + h / 2, str(wert), M(size, True), col, w - 8, "mm", "Fach")


# ---------------------------------------------------------------- 1 Vier Karten
def sc1(f, t, ct):
    a = lambda k, fr=0.0: AT[1](ct, k, fr)
    kopf(f, t, "Vier Karten für Listen")
    karten = [(1, "Schleife über die Liste", "for p in punkte:", "p ist der Wert", a(1, pos(1, 1, "Karte eins"))),
              (2, "Durchschnitt", "schnitt = summe / len(noten)", "len: Zahl der Elemente", a(1, pos(1, 1, "Karte zwei"))),
              (3, "Liste füllen", "zahlen.append(5)", "append hängt hinten an", a(1, pos(1, 1, "Karte drei"))),
              (4, "Der Merker", "kleinste = werte[0]", "beginnt mit dem ersten Element", a(1, pos(1, 1, "Karte vier")))]
    for k, (nr, titel, code, unter, tin) in enumerate(karten):
        x = 60 + (k % 2) * 600; y = 140 + (k // 2) * 235
        E(f, t, tin, lambda d, dy, x=x, y=y, nr=nr, titel=titel, code=code, unter=unter: kasten(d, x, y + dy, 560, 215, nr, titel, code, unter))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 60, 620 + dy, 1160, 56, "Alles aus Termin 02 bis 11 gilt weiter", LIGHTK, DARK, 30, 700, outl=LINE))


# ---------------------------------------------------------------- 2 Karte 1: for über die Liste
def sc2(f, t, ct):
    a = lambda k, fr=0.0: AT[2](ct, k, fr)
    kopf(f, t, "Karte 1: Schleife über die Liste")
    x, y, w, size, lh = 60, 116, 560, 26, 46
    tp = [a(1, pos(2, 1, "Beim ersten")), a(1, pos(2, 1, "dann die drei")), a(1, pos(2, 1, "dann die neun"))]
    ta = [a(1, pos(2, 1, "erst acht")), a(1, pos(2, 1, "dann vier")), a(1, pos(2, 1, "dann zehn"))]
    tm = [a(0, 0.2), a(0, pos(2, 0, "Die Schleife")), a(1, 0.0)]
    aktiv = aktuell(t, [(a(0, 0.0), {0}), (a(0, pos(2, 0, "Die Schleife")), {1}), (tp[0], {1, 2}), (a(2, 0.0), None)])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE_K1, t, size, lh, times=tm, aktiv=aktiv))
    # die Liste als drei Faecher mit Platz darunter
    FX, FY, FW, FG = 680, 140, 150, 20
    def liste(d, dy):
        for k, v in enumerate((7, 3, 9)):
            cur = aktuell(t, [(tp[0], 0), (tp[1], 1), (tp[2], 2), (a(2, 0.0), None)]) == k
            fach(d, FX + k * (FW + FG), FY + dy, FW, 100, v, RED if cur else DARK, LIGHTR if cur else WHITE, RED if cur else LINE, 4 if cur else 2, 52)
            TB(d, FX + k * (FW + FG) + FW / 2, FY + 126 + dy, f"Platz {k}", F(22, 600), GREY, FW, "mm", "Platz")
    E(f, t, a(0, 0.35), liste)
    E(f, t, a(0, 0.35), lambda d, dy: TB(d, FX, 118 + dy, "punkte", M(24, True), CODE_T, 200, "lm", "Name"))
    def pmarke(d, dy):
        k = aktuell(t, [(tp[0], 0), (tp[1], 1), (tp[2], 2), (a(2, 0.0), None)])
        if k is None: return
        v = (7, 3, 9)[k]
        tag(d, FX + k * (FW + FG) + 10, 280 + dy, FW - 20, 50, f"p = {v}", RED, WHITE, 26)
    E(f, t, tp[0], pmarke)
    zl = [(ta[0], "8", None, None), (ta[1], "4", None, None), (ta[2], "10", None, None)]
    E(f, t, ta[0], lambda d, dy: lauf_panel(d, FX, 370 + dy, 540, zl, t, 28, 44, "Ausgabe"))
    E(f, t, a(1, pos(2, 1, "Der Rumpf")), lambda d, dy: tag(d, 60, 460 + dy, 560, 52, "der Rumpf läuft dreimal", LIGHTA, AMB, 26, 700, outl=AMB))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 60, 612 + dy, 1160, 64, "p ist der Wert, nicht der Platz", RED, WHITE, 40))


# ---------------------------------------------------------------- 3 Karte 2: Durchschnitt
def sc3(f, t, ct):
    a = lambda k, fr=0.0: AT[3](ct, k, fr)
    kopf(f, t, "Karte 2: Durchschnitt")
    x, y, w, size, lh = 60, 116, 720, 24, 44
    tm = [a(0, 0.0), a(0, pos(3, 0, "Vor der")), a(0, pos(3, 0, "In jedem")), a(0, pos(3, 0, "In jedem") + 0.05), a(1, 0.0), a(2, pos(3, 2, "Die Ausgabe"))]
    aktiv = aktuell(t, [(a(0, pos(3, 0, "Vor der")), {1}), (a(0, pos(3, 0, "In jedem")), {2, 3}), (a(1, 0.0), {4}), (a(2, pos(3, 2, "Die Ausgabe")), {5}), (a(2, 0.99), None)])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE_K2, t, size, lh, times=tm, aktiv=aktiv))
    g = lambda dy: CodeGeo(x, y + dy, w, size, lh, len(CODE_K2))
    E(f, t, a(0, pos(3, 0, "Vor der")), lambda d, dy: zeilen_notiz(d, g(dy), 1, 840, 380, "Start: Summe ist 0", LIGHTB, BLUE, size=22, h=36, outl=BLUE))
    E(f, t, a(0, pos(3, 0, "In jedem")), lambda d, dy: zeilen_notiz(d, g(dy), 3, 840, 380, "n ist das aktuelle Element", LIGHTA, AMB, size=22, h=36, outl=AMB))
    E(f, t, a(1, pos(3, 1, "len ist")), lambda d, dy: code_markiere(d, g(dy), 4, *spalte(CODE_K2[4], "len(noten)"), RED))
    E(f, t, a(1, pos(3, 1, "len ist")), lambda d, dy: zeilen_notiz(d, g(dy), 4, 840, 380, "len(noten) ist 5", LIGHTR, RED, size=22, h=36, outl=RED))
    # Notenreihe und wachsende Summe
    NX, NY = 60, 476
    E(f, t, a(0, 0.2), lambda d, dy: [fach(d, NX + k * 90, NY + dy, 78, 70, v, DARK, WHITE, LINE, 2, 34) for k, v in enumerate(NOTEN)])
    ts = [a(0, pos(3, 0, "In jedem") + 0.05 * k + 0.05) for k in range(5)]
    def summen(d, dy):
        for k in range(5):
            if t >= ts[k]:
                fach(d, NX + k * 90, NY + 100 + dy, 78, 60, SUMMEN[k], RED, LIGHTR, RED, 2, 30)
        TB(d, NX, NY + 172 + dy, "Summe nach jedem Durchlauf", F(22, 600), GREY, 440, "lm", "Summe")
    E(f, t, a(0, pos(3, 0, "In jedem")), summen)
    E(f, t, a(2, pos(3, 2, "Die Summe")), lambda d, dy: monobox(d, 840, 476 + dy, 380, 70, "12 / 5 = 2.4", 38))
    E(f, t, a(2, pos(3, 2, "Die Ausgabe")), lambda d, dy: lauf_panel(d, 840, 560 + dy, 380, [(a(2, pos(3, 2, "Die Ausgabe")) + 0.3, OUT_K2[0], None, None)], t, 24, 40, "Ausgabe"))


# ---------------------------------------------------------------- 4 Karte 3: append
def sc4(f, t, ct):
    a = lambda k, fr=0.0: AT[4](ct, k, fr)
    kopf(f, t, "Karte 3: Liste füllen")
    x, y, w, size, lh = 60, 116, 560, 26, 46
    t1, t2 = a(1, pos(4, 1, "kommt die fünf")), a(1, pos(4, 1, "Dann kommt"))
    tm = [a(0, 0.0), t1 - 0.3, t2 - 0.3, a(2, 0.0)]
    aktiv = aktuell(t, [(a(0, 0.0), {0}), (t1 - 0.3, {1}), (t2 - 0.3, {2}), (a(2, 0.0), {3}), (a(2, 0.99), None)])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE_K3, t, size, lh, times=tm, aktiv=aktiv))
    g = lambda dy: CodeGeo(x, y + dy, w, size, lh, len(CODE_K3))
    E(f, t, a(0, pos(4, 0, "legt eine leere")), lambda d, dy: code_markiere(d, g(dy), 0, *spalte(CODE_K3[0], "[]"), RED, 4))
    E(f, t, a(0, pos(4, 0, "legt eine leere")), lambda d, dy: zeilen_notiz(d, g(dy), 0, 660, 360, "leere Liste", LIGHTR, RED, size=22, h=36, outl=RED))
    E(f, t, t1, lambda d, dy: zeilen_notiz(d, g(dy), 1, 660, 360, "5 kommt hinten dran", LIGHTG, GREEN, size=22, h=36, outl=GREEN))
    E(f, t, t2, lambda d, dy: zeilen_notiz(d, g(dy), 2, 660, 360, "2 kommt hinten dran", LIGHTG, GREEN, size=22, h=36, outl=GREEN))
    # die Liste waechst
    LX, LY = 60, 450
    def wachsen(d, dy):
        n = 0 if t < t1 else (1 if t < t2 else 2)
        TB(d, LX, LY - 30 + dy, "zahlen", M(24, True), CODE_T, 200, "lm", "Name")
        d.rounded_rectangle((LX, LY + dy, LX + 400, LY + 90 + dy), 14, fill=WHITE, outline=LINE, width=2)
        if n == 0: TB(d, LX + 200, LY + 45 + dy, "leer", F(30, 600), GREY, 380, "mm", "leer")
        for k in range(n):
            fach(d, LX + 20 + k * 100, LY + 12 + dy, 80, 66, (5, 2)[k], RED if k == n - 1 else DARK, LIGHTR if k == n - 1 else WHITE, RED if k == n - 1 else LINE, 3, 36)
    E(f, t, a(0, 0.2), wachsen)
    E(f, t, a(2, 0.0), lambda d, dy: lauf_panel(d, 660, 440 + dy, 560, [(a(2, 0.3), OUT_K3[0], None, None)], t, 30, 48, "Ausgabe"))
    E(f, t, a(2, pos(4, 2, "Ein Aufruf")), lambda d, dy: tag(d, 60, 600 + dy, 1160, 64, "ein Aufruf: genau ein Wert, hinten", RED, WHITE, 38))


# ---------------------------------------------------------------- 5 Karte 4: Merker
def sc5(f, t, ct):
    a = lambda k, fr=0.0: AT[5](ct, k, fr)
    kopf(f, t, "Karte 4: der Merker")
    x, y, w, size, lh = 60, 116, 600, 24, 44
    t3, t1 = a(2, pos(5, 2, "erst drei")), a(2, pos(5, 2, "dann eins"))
    tm = [a(0, 0.0), a(1, 0.0), a(1, 0.3), a(2, 0.0), a(2, 0.0) + 0.2, a(2, pos(5, 2, "Am Ende"))]
    aktiv = aktuell(t, [(a(0, 0.0), {1}), (a(1, 0.0), {1}), (a(2, 0.0), {2, 3, 4}), (a(2, pos(5, 2, "Am Ende")), {5}), (a(3, 0.0), None)])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE_K4, t, size, lh, times=tm, aktiv=aktiv))
    g = lambda dy: CodeGeo(x, y + dy, w, size, lh, len(CODE_K4))
    E(f, t, a(1, pos(5, 1, "beginnt mit")), lambda d, dy: (code_markiere(d, g(dy), 1, *spalte(CODE_K4[1], "werte[0]"), GREEN, 4), zeilen_notiz(d, g(dy), 1, 700, 520, "Start: das erste Element, nie 0", LIGHTG, GREEN, size=22, h=36, outl=GREEN)))
    E(f, t, a(2, pos(5, 2, "In der Schleife")), lambda d, dy: (code_markiere(d, g(dy), 3, *spalte(CODE_K4[3], "w < kleinste"), RED), zeilen_notiz(d, g(dy), 3, 700, 520, "nur wenn kleiner: ersetzen", LIGHTR, RED, size=22, h=36, outl=RED)))
    # Werte und Merker
    WX, WY = 700, 380
    def reihe(d, dy):
        for k, v in enumerate(WERTE): fach(d, WX + k * 86, WY + dy, 76, 64, v, DARK, WHITE, LINE, 2, 32)
    E(f, t, a(1, 0.0), reihe)
    def merker(d, dy):
        m = 5 if t < t3 else (3 if t < t1 else 1)
        TB(d, WX, WY + 96 + dy, "Merker kleinste", F(24, 700), GREY, 260, "lm", "Merker")
        fach(d, WX + 270, WY + 74 + dy, 100, 70, m, RED, LIGHTR, RED, 3, 40)
    E(f, t, a(1, pos(5, 1, "Der Merker")), merker)
    E(f, t, a(2, pos(5, 2, "Am Ende")), lambda d, dy: lauf_panel(d, WX, 540 + dy, 520, [(a(2, pos(5, 2, "Am Ende")) + 0.3, OUT_K4[0], None, None)], t, 28, 44, "Ausgabe"))
    E(f, t, a(3, pos(5, 3, "sonst meldet")), lambda d, dy: tag(d, 60, 500 + dy, 600, 56, "leere Liste: IndexError", LIGHTR, RED, 28, 700, outl=RED))
    E(f, t, a(3, pos(5, 3, "Den größten")), lambda d, dy: tag(d, 60, 580 + dy, 600, 56, "größten Wert: gespiegelt mit >", LIGHTK, DARK, 26, 700, outl=LINE))


SCENES = {1: sc1, 2: sc2, 3: sc3, 4: sc4, 5: sc5}
assert len(SRC) == len(SCENES) == 5


def poster(path):
    f = Frame()
    def fn(d, dy):
        d.rectangle((0, 0, 24, H), fill=RED)
        T2(d, 90, 110, "Termin 12 · Informatik", F(34, 600), GREY)
        T2(d, 90, 160, "Python-", F(84, 700), DARK)
        T2(d, 90, 256, "Werkzeugkasten", F(84, 700), DARK)
        T2(d, 90, 384, "Durch die Liste", F(34, 400), GREY)
        for k, wort in enumerate(("for", "append", "len")):
            chip(d, 90 + k * 230, 470, 215, 70, wort, BOX, CODE_K, 32, outl=BOX, mono=True)
        code_n(d, 780, 150, 440, CODE_K4, [1, 2, 3, 4, 5, 6], [-1] * 6, 0, 22, 44)
        T2(d, 1220, 694, LABEL, F(16, 400), GREY, "ra")
    f.el(1, fn); f.img.save(path)


if __name__ == "__main__":
    dispatch(HERE, SRC, SECS, SCENES, LABEL, poster, NAME)
