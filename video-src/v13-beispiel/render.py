"""Termin 13, Video 3: Würfelstatistik Schritt für Schritt (Liste und Zählliste, der Plan, der Code, von Hand gezählt, die Falle haeufigkeit[w] mit IndexError,
die Ausgabe mit i + 1).
Aufruf: python render.py [text|zeiten|scan|probe [Ordner]|stills t1 t2 ..]
Vertonung (tts) sowie full und mux startet nur der Orchestrator.
Der Code muss zeichengleich mit der Musterlösung der Station 3 im Zuschnitt sein (briefing/termin-13-zuschnitt.md, Abschnitt F, Station 3)
und mit der vorgerechneten Seite, sobald es sie gibt (app/inhalte/v13/labor/w-code.solution.py)."""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "v01-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v02-common"))
from b02 import *
from texte import SRC

NAME = "v13-beispiel"; LABEL = "DHBW · Informatik · Termin 13 · Würfelstatistik Schritt für Schritt"
SECS = make_secs(SRC)
AT = {i: zeiten(SECS, i) for i in range(1, len(SECS) + 1)}

# ---------------------------------------------------------------- Code (zeichengenau wie die Musterlösung der Station 3 im Zuschnitt)
CODE = ["wuerfe = [2, 5, 2, 6, 1, 2, 5]", "haeufigkeit = [0, 0, 0, 0, 0, 0]", "for w in wuerfe:", "    haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1",
        "for i in range(len(haeufigkeit)):", '    print(f"{i + 1}: {haeufigkeit[i]} mal")']
MUSTER = ['wuerfe = [2, 5, 2, 6, 1, 2, 5]', 'haeufigkeit = [0, 0, 0, 0, 0, 0]', 'for w in wuerfe:', '    haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1',
          'for i in range(len(haeufigkeit)):', '    print(f"{i + 1}: {haeufigkeit[i]} mal")']
assert CODE == MUSTER, "Code weicht von der Musterloesung der Station 3 ab"
_SEITE = os.path.join(HERE, "..", "..", "app", "inhalte", "v13", "labor", "w-code.solution.py")
SEITE_GLEICH = None
if os.path.exists(_SEITE):
    SEITE_GLEICH = open(_SEITE, encoding="utf-8").read().splitlines() == MUSTER
    if not SEITE_GLEICH:
        print("HINWEIS: w-code.solution.py weicht vom Videocode ab", file=sys.stderr)

WUERFE = [2, 5, 2, 6, 1, 2, 5]
AUSGABE = run(NL.join(CODE))
assert AUSGABE == ["1: 1 mal", "2: 3 mal", "3: 0 mal", "4: 0 mal", "5: 2 mal", "6: 1 mal"], AUSGABE
# Zustand der Zaehlliste nach jedem Wurf (von Hand gezaehlt, hier nachgerechnet)
ZUSTAND = [[0] * 6]
for w_ in WUERFE:
    z = list(ZUSTAND[-1]); z[w_ - 1] += 1; ZUSTAND.append(z)
assert ZUSTAND[1] == [0, 1, 0, 0, 0, 0] and ZUSTAND[2] == [0, 1, 0, 0, 1, 0] and ZUSTAND[3] == [0, 2, 0, 0, 1, 0] and ZUSTAND[-1] == [1, 3, 0, 0, 2, 1], ZUSTAND
# Die Falle: haeufigkeit[w] statt haeufigkeit[w - 1]
FALLE = list(CODE); FALLE[3] = "    haeufigkeit[w] = haeufigkeit[w] + 1"
try:
    run(NL.join(FALLE)); FEHLER = None
except IndexError as e:
    FEHLER = "IndexError: " + str(e)
assert FEHLER == "IndexError: list index out of range", FEHLER
# erst die 6 (der vierte Wurf) loest den Fehler aus; die 2 und die 5 vorher gehen noch
assert all(w_ < 6 for w_ in WUERFE[:3]) and WUERFE[3] == 6
# ohne + 1 beginnen die Zeilen bei 0
OHNE = list(CODE); OHNE[5] = '    print(f"{i}: {haeufigkeit[i]} mal")'
assert run(NL.join(OHNE))[0] == "0: 1 mal"


def pos(i, k, snip, after=None):
    """Anteil (0..1) im Satz k der Szene i, an dem der Sprechtext `snip` beginnt (zeichenproportional, leicht vorgezogen)."""
    s = SECS[i - 1][k][1]; st = s.find(after) if after else 0
    j = s.find(snip, max(st, 0)); assert j >= 0, f"Sprechtext enthaelt nicht: {snip!r}"
    return max(0.0, j / len(s) - 0.02)


def reihe(d, x, y, werte, breite=100, h=64, size=32, gap=10, col=BLUE, fill=LIGHTB, markiert=None, mcol=RED, mfill=LIGHTR, nummern=True, dashed_ende=False):
    """Eine Liste als Reihe von Faechern: oben der Index, im Fach der Wert."""
    imbild(y - 36, y + h, "Fachreihe")
    for k, wert in enumerate(werte):
        fx = x + k * (breite + gap); an = markiert is not None and k == markiert
        d.rounded_rectangle((fx, y, fx + breite, y + h), 12, fill=mfill if an else WHITE, outline=mcol if an else LINE, width=3 if an else 2)
        TB(d, fx + breite / 2, y + h / 2, str(wert), M(size, True), mcol if an else DARK, breite - 12, "mm", "Fachwert")
        if nummern: TB(d, fx + breite / 2, y - 18, str(k), F(22, 600), GREY, breite, "mm", "Fachindex")


# ---------------------------------------------------------------- 1 Wuerfe und Zaehlliste
def sc1(f, t, ct):
    a = lambda k, fr=0.0: AT[1](ct, k, fr)
    kopf(f, t, "Aufgabe: Augenzahlen zählen")
    E(f, t, a(0, 0.1), lambda d, dy: (TB(d, 60, 140 + dy, "wuerfe", M(30, True), BLUE, 300, "lm", "Name"), reihe(d, 60, 220 + dy, WUERFE, 120, 80, 40, 12, col=BLUE)))
    t1 = a(1, pos(1, 1, "sechs Zähler"))
    E(f, t, t1, lambda d, dy: (TB(d, 60, 340 + dy, "sechs Zähler, einer für jede Augenzahl", F(28, 700), DARK, 700, "lm", "Zählerkopf"),
                               [d.rounded_rectangle((60 + k * 112, 380 + dy, 60 + k * 112 + 100, 440 + dy), 12, fill=LIGHTA, outline=AMB, width=2) for k in range(6)],
                               [TB(d, 110 + k * 112, 410 + dy, f"Zähler {k + 1}", F(22, 700), AMB, 96, "mm", "Zähler") for k in range(6)]), tout=a(1, pos(1, 1, "Statt sechs")))
    E(f, t, a(1, pos(1, 1, "Statt sechs")), lambda d, dy: (TB(d, 60, 340 + dy, "eine Liste mit sechs Nullen", F(28, 700), DARK, 700, "lm", "Listenkopf"),
                                                           TB(d, 60, 400 + dy, "haeufigkeit", M(30, True), GREEN, 300, "lm", "Name"),
                                                           reihe(d, 60, 500 + dy, [0, 0, 0, 0, 0, 0], 100, 72, 36, 12, col=GREEN, fill=LIGHTG)))
    E(f, t, a(1, pos(1, 1, "Statt sechs")), lambda d, dy: tag(d, 760, 484 + dy, 460, 52, "ein Platz je Augenzahl", LIGHTG, GREEN, 26, 700, outl=GREEN))


# ---------------------------------------------------------------- 2 Der Plan
def sc2(f, t, ct):
    a = lambda k, fr=0.0: AT[2](ct, k, fr)
    kopf(f, t, "Der Plan")
    teile = [("Liste der Würfe", "wuerfe = [2, 5, 2, 6, 1, 2, 5]", BLUE, LIGHTB, a(0, 0.15)),
             ("Zählliste", "haeufigkeit = [0, 0, 0, 0, 0, 0]", GREEN, LIGHTG, a(0, pos(2, 0, "Dann die Zählliste"))),
             ("Schleife über die Würfe", "für jedes w: Platz w - 1 plus 1", AMB, LIGHTA, a(1, 0.0)),
             ("Schleife über die Plätze", "für jedes i: Zeile ausgeben", RED, LIGHTR, a(2, 0.0))]
    for k, (titel, inhalt, col, fill, tin) in enumerate(teile):
        y = 120 + k * 118
        E(f, t, tin, lambda d, dy, y=y, titel=titel, inhalt=inhalt, col=col, fill=fill, k=k: (imbild(y, y + 90, "Planteil"),
              d.rounded_rectangle((60, y + dy, 900, y + 90 + dy), 16, fill=fill, outline=col, width=3),
              num_circle(d, 108, y + 45 + dy, 24, str(k + 1), col),
              TB(d, 152, y + 28 + dy, titel, F(26, 700), DARK, 720, "lm", "Planname"),
              TB(d, 152, y + 64 + dy, inhalt, M(22), col, 720, "lm", "Planinhalt"),
              pfeil(d, 480, y + 92 + dy, 480, y + 116 + dy, GREY, 4, 12) if k < 3 else None))
    E(f, t, a(1, pos(2, 1, "denn Platz")), lambda d, dy: tag(d, 940, 262 + dy, 280, 60, "Platz 0 zählt die Einsen", LIGHTA, AMB, 22, 700, outl=AMB))
    E(f, t, a(2, pos(2, 2, "Zwei Schleifen")), lambda d, dy: tag(d, 60, 600 + dy, 1160, 64, "Zwei Schleifen: erst zählen, dann ausgeben", RED, WHITE, 38))


# ---------------------------------------------------------------- 3 Der Code
def sc3(f, t, ct):
    a = lambda k, fr=0.0: AT[3](ct, k, fr)
    kopf(f, t, "Aus dem Plan wird Code")
    x, y, w, size, lh = 60, 116, 760, 24, 42
    n = len(CODE)
    tm = [a(0, 0.1), a(0, 0.55), a(1, 0.0), a(1, pos(3, 1, "Im Rumpf")), a(2, 0.0), a(2, pos(3, 2, "Im Rumpf"))]
    aktiv = aktuell(t, [(a(0, 0.0), {0, 1}), (a(1, 0.0), {2, 3}), (a(2, 0.0), {4, 5}), (a(2, 0.99), None)])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE, t, size, lh, times=tm, aktiv=aktiv))
    g = lambda dy: CodeGeo(x, y + dy, w, size, lh, n)
    NX, NW = 860, 360
    notizen = [(0, "Liste der Würfe", LIGHTB, BLUE, a(0, 0.1)), (1, "Zählliste", LIGHTG, GREEN, a(0, 0.55)), (2, "Schleife über die Würfe", LIGHTA, AMB, a(1, 0.0)),
               (3, "zählt Platz w - 1", LIGHTA, AMB, a(1, pos(3, 1, "Im Rumpf"))), (4, "Schleife über die Plätze", LIGHTR, RED, a(2, 0.0)), (5, "Ausgabe", LIGHTR, RED, a(2, pos(3, 2, "Im Rumpf")))]
    for i, txt, fill, col, tin in notizen:
        E(f, t, tin, lambda d, dy, i=i, txt=txt, fill=fill, col=col: zeilen_notiz(d, g(dy), i, NX, NW, txt, fill, col, size=22, h=36, outl=col))
    E(f, t, a(1, pos(3, 1, "Im Rumpf")), lambda d, dy: code_markiere(d, g(dy), 3, 4, len(CODE[3]), AMB, 4))
    E(f, t, a(2, pos(3, 2, "Die zweite")), lambda d, dy: code_markiere(d, g(dy), 4, *spalte(CODE[4], "range(len(haeufigkeit))"), RED))
    E(f, t, a(2, 0.4), lambda d, dy: tag(d, 60, 500 + dy, 760, 56, "Zeile für Zeile aus dem Plan", LIGHTK, DARK, 28, 700, outl=LINE))


# ---------------------------------------------------------------- 4 Von Hand gezaehlt
def sc4(f, t, ct):
    a = lambda k, fr=0.0: AT[4](ct, k, fr)
    kopf(f, t, "Von Hand gezählt")
    X0, Y0, RH = 60, 120, 56
    col_x = [X0, X0 + 160, X0 + 330]
    d_kopf = lambda d, dy: (d.rounded_rectangle((X0, Y0 + dy, 820, Y0 + RH + dy), 10, fill=DARK),
                            TB(d, col_x[0] + 16, Y0 + RH / 2 + dy, "Wurf w", F(24, 700), WHITE, 130, "lm", "Kopf"),
                            TB(d, col_x[1] + 16, Y0 + RH / 2 + dy, "Platz w - 1", F(24, 700), WHITE, 150, "lm", "Kopf"),
                            TB(d, col_x[2] + 16, Y0 + RH / 2 + dy, "haeufigkeit", F(24, 700), WHITE, 300, "lm", "Kopf"))
    E(f, t, 0.1, d_kopf)
    zeilen_t = [a(0, 0.05), a(0, pos(4, 0, "Der erste")), a(1, pos(4, 1, "Dann kommt")), a(1, pos(4, 1, "Dann wieder")), a(1, pos(4, 1, "Dann die sechs")), a(1, pos(4, 1, "die eins auf")), a(1, pos(4, 1, "noch eine zwei")), a(1, pos(4, 1, "und eine fünf"))]
    for k in range(8):
        y = Y0 + RH + 6 + k * (RH + 4)
        if k == 0:
            wurf, platz = "Start", ""
        else:
            wurf, platz = str(WUERFE[k - 1]), str(WUERFE[k - 1] - 1)
        zustand = ZUSTAND[k]
        E(f, t, zeilen_t[k], lambda d, dy, y=y, k=k, wurf=wurf, platz=platz, zustand=zustand: (imbild(y, y + RH, "Tabellenzeile"),
              d.rounded_rectangle((X0, y + dy, 820, y + RH + dy), 10, fill=WHITE if k % 2 else LIGHTK, outline=LINE, width=1),
              TB(d, col_x[0] + 16, y + RH / 2 + dy, wurf, F(26, 700), BLUE, 130, "lm", "Wurf"),
              TB(d, col_x[1] + 16, y + RH / 2 + dy, platz, F(26, 700), AMB, 150, "lm", "Platz"),
              TB(d, col_x[2] + 16, y + RH / 2 + dy, str(zustand), M(26, True), DARK, 520, "lm", "Zustand")))
        if k > 0:
            p = WUERFE[k - 1] - 1
            # der gezaehlte Platz wird in der Zeile rot hinterlegt
            def marke(d, dy, y=y, p=p):
                pre = "[" + ", ".join(str(v) for v in ZUSTAND[k][:p])
                fnt = M(26, True)
                x0 = col_x[2] + 16 + fnt.getlength(pre + (", " if p else "")) - 4
                x1 = x0 + fnt.getlength(str(ZUSTAND[k][p])) + 8
                d.rounded_rectangle((x0, y + 8 + dy, x1, y + RH - 8 + dy), 6, outline=RED, width=3)
            E(f, t, zeilen_t[k], marke)
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 860, 440 + dy, 360, 52, "Platz 1: die 2 kam dreimal", LIGHTR, RED, 24, 700, outl=RED))


# ---------------------------------------------------------------- 5 Die Falle
def sc5(f, t, ct):
    a = lambda k, fr=0.0: AT[5](ct, k, fr)
    kopf(f, t, "Die Falle: haeufigkeit[w]")
    x, y, w, size, lh = 60, 116, 760, 24, 42
    n = len(FALLE)
    aktiv = aktuell(t, [(a(0, 0.0), {3}), (a(2, 0.0), {3}), (a(2, 0.99), None)])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, FALLE, t, size, lh, times=[0.1] * n, aktiv=aktiv))
    g = lambda dy: CodeGeo(x, y + dy, w, size, lh, n)
    E(f, t, a(0, 0.0), lambda d, dy: (code_markiere(d, g(dy), 3, 4, len(FALLE[3]), RED, 4), zeilen_notiz(d, g(dy), 3, 860, 360, "falsch: w statt w - 1", LIGHTR, RED, size=22, h=36, outl=RED)))
    E(f, t, a(1, 0.0), lambda d, dy: (reihe(d, 60, 490 + dy, [0, 0, 0, 0, 0, 0], 100, 64, 32, 12),
                                       d.rounded_rectangle((60 + 6 * 112, 490 + dy, 60 + 6 * 112 + 100, 554 + dy), 12, outline=RED, width=3),
                                       TB(d, 60 + 6 * 112 + 50, 522 + dy, "?", F(36, 700), RED, 90, "mm", "Fehlfach"),
                                       TB(d, 60 + 6 * 112 + 50, 472 + dy, "6", F(22, 700), RED, 100, "mm", "Fehlindex")))
    E(f, t, a(1, pos(5, 1, "Bei der sechs")), lambda d, dy: tag(d, 860, 580 + dy, 360, 52, "Plätze nur 0 bis 5", LIGHTA, AMB, 24, 700, outl=AMB))
    E(f, t, a(2, 0.0), lambda d, dy: lauf_panel(d, 60, 590 + dy, 760, [(a(2, 0.35), FEHLER, None, None)], t, 24, 40, "Meldung"))
    E(f, t, a(2, pos(5, 2, "Eine sechs")), lambda d, dy: tag(d, 860, 640 + dy, 360, 52, "eine 6 braucht den Platz 5", RED, WHITE, 24))


# ---------------------------------------------------------------- 6 Die Ausgabe
def sc6(f, t, ct):
    a = lambda k, fr=0.0: AT[6](ct, k, fr)
    kopf(f, t, "Die Ausgabe mit i + 1")
    x, y, w, size, lh = 60, 116, 760, 24, 42
    n = len(CODE)
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE, t, size, lh, times=[0.0] * n, aktiv=aktuell(t, [(a(0, 0.0), {4, 5}), (a(2, 0.0), None)])))
    g = lambda dy: CodeGeo(x, y + dy, w, size, lh, n)
    E(f, t, a(1, 0.0), lambda d, dy: code_markiere(d, g(dy), 5, *spalte(CODE[5], "i + 1"), RED, 4))
    E(f, t, a(1, 0.0), lambda d, dy: zeilen_notiz(d, g(dy), 5, 860, 360, "Augenzahl gleich Index plus 1", LIGHTR, RED, size=22, h=36, outl=RED))
    E(f, t, a(0, 0.1), lambda d, dy: zeilen_notiz(d, g(dy), 4, 860, 360, "i läuft von 0 bis 5", LIGHTB, BLUE, size=22, h=36, outl=BLUE))
    zl = [(a(2, 0.05 + 0.13 * k), z, None, None) for k, z in enumerate(AUSGABE)]
    E(f, t, a(2, 0.0), lambda d, dy: lauf_panel(d, 60, 400 + dy, 760, zl, t, 24, 40, "Ausgabe"))
    E(f, t, a(1, pos(6, 1, "Ohne das")), lambda d, dy: tag(d, 860, 400 + dy, 360, 52, "ohne + 1: Zeilen ab 0", LIGHTA, AMB, 24, 700, outl=AMB), tout=a(2, 0.0))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 860, 400 + dy, 360, 52, "3 und 4: keinmal", LIGHTK, DARK, 24, 700, outl=LINE))


SCENES = {1: sc1, 2: sc2, 3: sc3, 4: sc4, 5: sc5, 6: sc6}
assert len(SRC) == len(SCENES) == 6


def poster(path):
    f = Frame()
    def fn(d, dy):
        d.rectangle((0, 0, 24, H), fill=RED)
        T2(d, 90, 110, "Termin 13 · Informatik", F(34, 600), GREY)
        T2(d, 90, 160, "Würfel-", F(96, 700), DARK)
        T2(d, 90, 270, "statistik", F(96, 700), DARK)
        T2(d, 90, 400, "Schritt für Schritt: Zählliste und Plan", F(34, 400), GREY)
        tag(d, 90, 600, 420, 70, "[1, 3, 0, 0, 2, 1]", RED, WHITE, 34)
        T2(d, 1220, 694, LABEL, F(16, 400), GREY, "ra")
        code_n(d, 560, 130, 660, CODE[:4], [1, 2, 3, 4], [-1] * 4, 0, 22, 44)
    f.el(1, fn)
    f.img.save(path)


if __name__ == "__main__":
    dispatch(HERE, SRC, SECS, SCENES, LABEL, poster, NAME)
