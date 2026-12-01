"""Termin 13, Video 2: Python-Werkzeugkasten: Listen im Griff (Index-Schleife, Zählliste, Funktion mit einer Liste, sum min max).
Aufruf: python render.py [text|zeiten|scan|probe [Ordner]|stills t1 t2 ..]
Vertonung (tts) sowie full und mux startet nur der Orchestrator.
Code und Ausgaben wie im Labor, Station 1 (Zuschnitt briefing/termin-13-zuschnitt.md, Abschnitt F); alles nachgerechnet."""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "v01-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v02-common"))
from b02 import *
from texte import SRC

NAME = "v13-python"; LABEL = "DHBW · Informatik · Termin 13 · Python-Werkzeugkasten: Listen im Griff"
SECS = make_secs(SRC)
AT = {i: zeiten(SECS, i) for i in range(1, len(SECS) + 1)}

# ---------------------------------------------------------------- Fachwerte (nachgerechnet, wie die Karten im Labor)
CODE_K1 = ["temperaturen = [12, 15, 9]", "for i in range(len(temperaturen)):", "    print(i, temperaturen[i])"]
OUT_K1 = run(NL.join(CODE_K1)); assert OUT_K1 == ["0 12", "1 15", "2 9"], OUT_K1
assert list(range(len([12, 15, 9]))) == [0, 1, 2]

CODE_K2 = ["zaehler = [0, 0, 0]", "zaehler[1] = zaehler[1] + 1", "print(zaehler)"]
OUT_K2 = run(NL.join(CODE_K2)); assert OUT_K2 == ["[0, 1, 0]"], OUT_K2

CODE_K3 = ["def summe_liste(werte):", "    summe = 0", "    for w in werte:", "        summe = summe + w", "    return summe", "",
           "print(summe_liste([4, 6, 2]))"]
OUT_K3 = run(NL.join(CODE_K3)); assert OUT_K3 == ["12"], OUT_K3

CODE_K4 = ["print(sum([4, 6, 2]), min([4, 6, 2]), max([4, 6, 2]))"]
OUT_K4 = run(NL.join(CODE_K4)); assert OUT_K4 == ["12 2 6"], OUT_K4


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
    TB(d, x + 80, y + 58, titel, F(24, 700), DARK, w - 100, "lm", "Kartentitel")
    d.rounded_rectangle((x + 16, y + 100, x + w - 16, y + 156), 10, fill=BOX)
    TB(d, x + w / 2, y + 128, code, M(20), CODE_T, w - 44, "mm", "Kartencode")
    TB(d, x + 20, y + 176, untertitel, F(24, 600), GREY, w - 40, "la", "Karten-Untertitel")


def fach_reihe(d, x, y, werte, markiert=None, tin=None, t=0.0, breite=120, h=72, size=36, zeichen_nr=True, col=BLUE, fill=LIGHTB):
    """Eine Liste als Reihe von Faechern: oben der Index, im Fach der Wert. markiert: Index mit Farbe."""
    imbild(y - 36, y + h, "Fachreihe")
    for k, wert in enumerate(werte):
        fx = x + k * (breite + 10)
        an = markiert is not None and k == markiert
        d.rounded_rectangle((fx, y, fx + breite, y + h), 12, fill=fill if an else WHITE, outline=col if an else LINE, width=3 if an else 2)
        TB(d, fx + breite / 2, y + h / 2, str(wert), M(size, True), col if an else DARK, breite - 12, "mm", "Fachwert")
        TB(d, fx + breite / 2, y - 18, str(k), F(22, 600), GREY, breite, "mm", "Fachindex")


# ---------------------------------------------------------------- 1 Vier Karten
def sc1(f, t, ct):
    a = lambda k, fr=0.0: AT[1](ct, k, fr)
    kopf(f, t, "Vier Karten im Werkzeugkasten")
    karten = [(1, "Index-Schleife", "range(len(liste))", "i und liste[i]", a(1, pos(1, 1, "Karte eins"))),
              (2, "Zählliste", "zaehler[1] + 1", "ein Platz zählt", a(1, pos(1, 1, "Karte zwei"))),
              (3, "Funktion + Liste", "summe_liste(werte)", "bekommt eine Liste", a(1, pos(1, 1, "Karte drei"))),
              (4, "sum, min, max", "sum(liste)", "die Abkürzungen", a(1, pos(1, 1, "Karte vier")))]
    for k, (nr, titel, code, unter, tin) in enumerate(karten):
        x = 60 + k * 295
        E(f, t, tin, lambda d, dy, x=x, nr=nr, titel=titel, code=code, unter=unter: kasten(d, x, 170 + dy, 275, 230, nr, titel, code, unter))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 60, 470 + dy, 1160, 60, "Alles aus Termin 02 bis 12 gilt weiter", LIGHTK, DARK, 32, 700, outl=LINE))


# ---------------------------------------------------------------- 2 Karte 1: Index-Schleife
def sc2(f, t, ct):
    a = lambda k, fr=0.0: AT[2](ct, k, fr)
    kopf(f, t, "Karte 1: Index-Schleife")
    x, y, w, size, lh = 60, 116, 640, 26, 46
    tm = [a(0, 0.1), a(1, 0.0), a(2, 0.0)]
    aktiv = aktuell(t, [(a(0, 0.0), {0}), (a(1, 0.0), {1}), (a(2, 0.0), {2}), (a(3, 0.99), None)])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE_K1, t, size, lh, times=tm, aktiv=aktiv))
    g = lambda dy: CodeGeo(x, y + dy, w, size, lh, 3)
    r0, r1 = spalte(CODE_K1[1], "range(len(temperaturen))")
    E(f, t, a(1, pos(2, 1, "range von")), lambda d, dy: code_markiere(d, g(dy), 1, r0, r1, RED), tout=a(2, 0.0))
    E(f, t, a(2, pos(2, 2, "temperaturen, eckige")), lambda d, dy: code_markiere(d, g(dy), 2, *spalte(CODE_K1[2], "temperaturen[i]"), GREEN))
    NX, NW = 740, 480
    E(f, t, a(1, pos(2, 1, "liefert")), lambda d, dy: zeilen_notiz(d, g(dy), 1, NX, NW, "i läuft: 0, 1, 2", LIGHTR, RED, size=22, h=36, outl=RED))
    E(f, t, a(2, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 2, NX, NW, "Index und Wert", LIGHTG, GREEN, size=22, h=36, outl=GREEN))
    E(f, t, a(0, 0.3), lambda d, dy: fach_reihe(d, 60, 400 + dy, [12, 15, 9]))
    zl = [(a(3, 0.05), "0 12", None, None), (a(3, 0.3), "1 15", None, None), (a(3, 0.55), "2 9", None, None)]
    E(f, t, a(3, 0.0), lambda d, dy: lauf_panel(d, 60, 500 + dy, 640, zl, t, 26, 40, "Ausgabe"))
    E(f, t, a(3, pos(2, 3, "i ist die")), lambda d, dy: tag(d, 740, 520 + dy, 480, 64, "i: Nummer, liste[i]: Wert", RED, WHITE, 28))


# ---------------------------------------------------------------- 3 Karte 2: Zaehlliste
def sc3(f, t, ct):
    a = lambda k, fr=0.0: AT[3](ct, k, fr)
    kopf(f, t, "Karte 2: Zählliste")
    x, y, w, size, lh = 60, 116, 640, 26, 46
    tm = [a(0, 0.1), a(1, 0.0), a(2, 0.0)]
    aktiv = aktuell(t, [(a(0, 0.0), {0}), (a(1, 0.0), {1}), (a(2, 0.0), {2}), (a(2, 0.99), None)])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE_K2, t, size, lh, times=tm, aktiv=aktiv))
    g = lambda dy: CodeGeo(x, y + dy, w, size, lh, 3)
    E(f, t, a(0, 0.0), lambda d, dy: fach_reihe(d, 60, 400 + dy, [0, 0, 0]), tout=a(1, pos(3, 1, "erhöht")))
    E(f, t, a(1, pos(3, 1, "erhöht")), lambda d, dy: fach_reihe(d, 60, 400 + dy, [0, 1, 0], markiert=1, col=RED, fill=LIGHTR))
    E(f, t, a(1, 0.0), lambda d, dy: code_markiere(d, g(dy), 1, 0, len(CODE_K2[1]), RED, 4))
    NX, NW = 740, 480
    E(f, t, a(1, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 1, NX, NW, "nur Platz 1 zählt hoch", LIGHTR, RED, size=22, h=36, outl=RED))
    E(f, t, a(0, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 0, NX, NW, "drei Plätze, alle auf 0", LIGHTB, BLUE, size=22, h=36, outl=BLUE))
    E(f, t, a(2, 0.0), lambda d, dy: lauf_panel(d, 60, 520 + dy, 640, [(a(2, 0.3), "[0, 1, 0]", None, None)], t, 26, 40, "Ausgabe"))
    E(f, t, a(2, pos(3, 2, "Ein Platz")), lambda d, dy: tag(d, 740, 520 + dy, 480, 64, "ein Platz zählt, die anderen bleiben", RED, WHITE, 24))


# ---------------------------------------------------------------- 4 Karte 3: Funktion mit einer Liste
def sc4(f, t, ct):
    a = lambda k, fr=0.0: AT[4](ct, k, fr)
    kopf(f, t, "Karte 3: Funktion mit einer Liste")
    x, y, w, size, lh = 60, 116, 660, 24, 42
    n = len(CODE_K3)
    tm = [a(0, 0.0), a(0, 0.5), a(1, 0.0), a(1, 0.2), a(1, 0.5), a(1, 0.6), a(2, 0.0)]
    aktiv = aktuell(t, [(a(0, 0.0), {0}), (a(1, 0.0), {1, 2, 3}), (a(1, pos(4, 1, "Am Ende")), {4}), (a(2, 0.0), {6}), (a(2, 0.99), None)])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE_K3, t, size, lh, times=tm, aktiv=aktiv))
    g = lambda dy: CodeGeo(x, y + dy, w, size, lh, n)
    NX, NW = 760, 460
    E(f, t, a(0, pos(4, 0, "Sie heißt")), lambda d, dy: zeilen_notiz(d, g(dy), 0, NX, NW, "die Liste heißt werte", LIGHTB, BLUE, size=22, h=36, outl=BLUE))
    E(f, t, a(1, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 3, NX, NW, "addiert jeden Wert", LIGHTA, AMB, size=22, h=36, outl=AMB))
    E(f, t, a(1, pos(4, 1, "Am Ende")), lambda d, dy: (code_markiere(d, g(dy), 4, 4, len(CODE_K3[4]), RED, 4), zeilen_notiz(d, g(dy), 4, NX, NW, "return, nicht print", LIGHTR, RED, size=22, h=36, outl=RED)))
    E(f, t, a(2, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 6, NX, NW, "Aufruf mit einer Liste", LIGHTG, GREEN, size=22, h=36, outl=GREEN))
    E(f, t, a(2, pos(4, 2, "ergibt")), lambda d, dy: lauf_panel(d, 60, 460 + dy, 660, [(a(2, 0.5), "12", None, None)], t, 28, 44, "Ausgabe"))
    E(f, t, a(2, pos(4, 2, "Die Funktion bekommt")), lambda d, dy: tag(d, 760, 480 + dy, 460, 64, "Liste hinein, Zahl zurück", RED, WHITE, 28))


# ---------------------------------------------------------------- 5 Karte 4: sum, min, max
def sc5(f, t, ct):
    a = lambda k, fr=0.0: AT[5](ct, k, fr)
    kopf(f, t, "Karte 4: sum, min und max")
    x, y, w, size, lh = 60, 130, 1160, 28, 50
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE_K4, t, size, lh, times=[a(0, 0.3)], aktiv=None))
    c = CODE_K4[0]
    g = lambda dy: CodeGeo(x, y + dy, w, size, lh, 1)
    for k, (wort, col, tin) in enumerate((("sum", BLUE, a(0, pos(5, 0, "sam"))), ("min", GREEN, a(0, pos(5, 0, "minn"))), ("max", RED, a(0, pos(5, 0, "mäx"))))):
        c0, c1 = spalte(c, wort + "(")
        E(f, t, tin, lambda d, dy, c0=c0, c1=c1, col=col, wort=wort: code_markiere(d, g(dy), 0, c0, c0 + len(wort), col, 4))
    zeilen = [("sum", "12", "Summe", BLUE, LIGHTB, a(1, 0.0)), ("min", "2", "kleinster Wert", GREEN, LIGHTG, a(1, 0.35)), ("max", "6", "größter Wert", RED, LIGHTR, a(1, 0.65))]
    for k, (nm, wert, txt, col, fill, tin) in enumerate(zeilen):
        yy = 270 + k * 96
        E(f, t, tin, lambda d, dy, yy=yy, nm=nm, wert=wert, txt=txt, col=col, fill=fill: (
            imbild(yy, yy + 80, "Ergebniszeile"),
            d.rounded_rectangle((60, yy + dy, 520, yy + 80 + dy), 14, fill=fill, outline=col, width=3),
            TB(d, 90, yy + 40 + dy, nm, M(32, True), col, 140, "lm", "Name"),
            TB(d, 270, yy + 40 + dy, txt, F(28, 600), DARK, 190, "lm", "Beschreibung"),
            TB(d, 600, yy + 40 + dy, wert, F(52, 700), col, 120, "lm", "Wert")))
    E(f, t, a(1, pos(5, 1, "Das sind")), lambda d, dy: tag(d, 700, 300 + dy, 520, 60, "dasselbe wie vorher die Schleife", LIGHTK, DARK, 26, 700, outl=LINE))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 60, 590 + dy, 1160, 64, "mindestens ein Element, sonst Fehler", RED, WHITE, 36))


SCENES = {1: sc1, 2: sc2, 3: sc3, 4: sc4, 5: sc5}
assert len(SRC) == len(SCENES) == 5


def poster(path):
    f = Frame()
    def fn(d, dy):
        d.rectangle((0, 0, 24, H), fill=RED)
        T2(d, 90, 110, "Termin 13 · Informatik", F(34, 600), GREY)
        T2(d, 90, 160, "Python-", F(84, 700), DARK)
        T2(d, 90, 256, "Werkzeugkasten", F(84, 700), DARK)
        T2(d, 90, 384, "Listen im Griff", F(34, 400), GREY)
        for k, wort in enumerate(("sum", "min", "max")):
            chip(d, 90 + k * 230, 470, 215, 70, wort, BOX, CODE_K, 32, outl=BOX, mono=True)
        code_n(d, 700, 150, 520, CODE_K1, [1, 2, 3], [-1] * 3, 0, 22, 44)
        T2(d, 1220, 694, LABEL, F(16, 400), GREY, "ra")
    f.el(1, fn); f.img.save(path)


if __name__ == "__main__":
    dispatch(HERE, SRC, SECS, SCENES, LABEL, poster, NAME)
