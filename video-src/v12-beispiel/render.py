"""Termin 12, Video 3: Vorgerechnet: Durchschnitt Schritt für Schritt (Noten in einer Liste, Plan mit Schleife über die Liste, Code mit for und len,
Probe mit allen fünf Noten als Tabelle, Grenzfall mit einem Element).
Aufruf: python render.py [text|zeiten|scan|probe [Ordner]|stills t1 t2 ..]
Vertonung (tts) sowie full und mux startet nur der Orchestrator.
Der Code muss zeichengleich mit der Musterlösung der Station 4 im Zuschnitt sein (briefing/termin-12-zuschnitt.md, Abschnitt F, Station 4)
und mit der Datei app/inhalte/v12/labor/w-code.solution.py."""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "v01-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v02-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v04-common"))
from b04 import *
from texte import SRC

NAME = "v12-beispiel"; LABEL = "DHBW · Informatik · Termin 12 · Vorgerechnet: Durchschnitt"
SECS = make_secs(SRC)
AT = {i: zeiten(SECS, i) for i in range(1, len(SECS) + 1)}

# ---------------------------------------------------------------- Code (zeichengenau wie die Musterlösung der Station 4) und echte Programmläufe
CODE = ["noten = [2, 1, 3, 2, 4]", "summe = 0", "for n in noten:", "    summe = summe + n", "schnitt = summe / len(noten)",
        'print(f"Durchschnitt: {schnitt:.2f}")']
_SEITE = os.path.join(HERE, "..", "..", "app", "inhalte", "v12", "labor", "w-code.solution.py")
SEITE_GLEICH = None
if os.path.exists(_SEITE):
    SEITE_GLEICH = open(_SEITE, encoding="utf-8").read().splitlines() == CODE
    if not SEITE_GLEICH:
        print("HINWEIS: w-code.solution.py weicht vom Videocode ab", file=sys.stderr)
QUELLE = NL.join(CODE)
LAUF = run(QUELLE); assert LAUF == ["Durchschnitt: 2.40"], LAUF
NOTEN = [2, 1, 3, 2, 4]; SUMMEN = [sum(NOTEN[:k + 1]) for k in range(5)]
assert SUMMEN == [2, 3, 6, 8, 12] and len(NOTEN) == 5 and 12 / 5 == 2.4 and f"{12 / 5:.2f}" == "2.40"
# Tests wie im Zuschnitt (Listenzeile ersetzt)
for liste, soll in (([2, 1, 3, 2, 4], "2.40"), ([5], "5.00"), ([1, 5], "3.00"), ([3, 1, 4, 1, 5, 2], "2.67"), ([4, 4, 4], "4.00")):
    assert run(NL.join([f"noten = {liste}"] + CODE[1:])) == [f"Durchschnitt: {soll}"], (liste, soll)
LAUF_1 = run(NL.join(["noten = [5]"] + CODE[1:])); assert LAUF_1 == ["Durchschnitt: 5.00"], LAUF_1
try:
    run(NL.join(["noten = []"] + CODE[1:])); raise AssertionError("leere Liste muss einen Fehler geben")
except ZeroDivisionError as _e:
    assert str(_e) == "division by zero"

# ---------------------------------------------------------------- Plan
PLAN = schleife_plan([("s", "term", "Start"), ("o", "proc", "noten = [2, 1, 3, 2, 4]"), ("i", "proc", "summe = 0"),
                      ("w", "loop", "n in noten?", [("a", "proc", "summe = summe + n")]),
                      ("m", "proc", "schnitt = summe / len(noten)"), ("p", "io", 'Ausgabe: f"Durchschnitt: {schnitt:.2f}"'), ("end", "term", "Ende")])
W5 = schleife_weg(PLAN, {"w": 5}); W1 = schleife_weg(PLAN, {"w": 1})
assert W5.count("a") == 5 and W5.count("w-zurueck") == 5 and W5.count("w") == 6 and W5[-1] == "end"
assert W1.count("a") == 1 and W1.count("w") == 2
assert set(PLAN.reihenfolge) == set(PLAN.nodes) | set(PLAN.edges)


def pos(i, k, snip, after=None):
    """Anteil (0..1) im Satz k der Szene i, an dem der Sprechtext `snip` beginnt (zeichenproportional, leicht vorgezogen)."""
    s = SECS[i - 1][k][1]; st = s.find(after) if after else 0
    j = s.find(snip, max(st, 0)); assert j >= 0, f"Sprechtext enthaelt nicht: {snip!r}"
    return max(0.0, j / len(s) - 0.02)


def plan_y(box, z, cam, k):
    return plan_xy(box, z, cam, 0, PLAN.nodes[k].cy)[1]


def fach(d, x, y, w, h, wert, col=DARK, fill=WHITE, outl=LINE, wd=2, size=40):
    imbild(y, y + h, "Fach")
    d.rounded_rectangle((x, y, x + w, y + h), 12, fill=fill, outline=outl, width=wd)
    TB(d, x + w / 2, y + h / 2, str(wert), M(size, True), col, w - 8, "mm", "Fach")


# ---------------------------------------------------------------- 1 Die Aufgabe
def sc1(f, t, ct):
    a = lambda k, fr=0.0: AT[1](ct, k, fr)
    kopf(f, t, "Die Aufgabe: Durchschnitt der Noten")
    def liste(d, dy):
        TB(d, 60, 128 + dy, "noten", M(26, True), CODE_T, 200, "lm", "Name")
        for k, v in enumerate(NOTEN): fach(d, 60 + k * 112, 160 + dy, 100, 100, v, DARK, WHITE, LINE, 2, 52)
    E(f, t, a(0, pos(1, 0, "Die Noten")), liste)
    def auftrag(d, dy):
        card(d, 660, 130 + dy, 560, 250, stripe=False)
        TB(d, 690, 164 + dy, "Auftrag", F(30, 700), GREY, 200, "lm", "Auftrag")
    E(f, t, a(0, 0.05), auftrag)
    schritte = [("Noten stehen in der Liste", a(0, 0.15)), ("Durchschnitt berechnen", a(0, pos(1, 0, "Das Programm"))), ("Durchschnitt ausgeben", a(0, pos(1, 0, "Das Programm") + 0.05))]
    for j, (txt, tin) in enumerate(schritte):
        def schritt(d, dy, j=j, txt=txt):
            y = 218 + j * 62 + dy
            num_circle(d, 706, y, 20, j + 1, RED); TB(d, 740, y, txt, F(30, 600), DARK, 460, "lm", "Schritt")
        E(f, t, tin, schritt)
    E(f, t, a(0, pos(1, 0, "Das Programm") + 0.02), lambda d, dy: monobox(d, 60, 310 + dy, 560, 64, "Durchschnitt: 2.40", 36))
    E(f, t, a(1, 0.0), lambda d, dy: tag(d, 60, 470 + dy, 1160, 60, "Zeile 1 mit der Liste bleibt, wie sie ist", LIGHTK, DARK, 32, 700, outl=LINE))
    E(f, t, a(1, pos(1, 1, "Die Tests")), lambda d, dy: tag(d, 60, 560 + dy, 1160, 76, "Die Tests setzen eigene Listen ein", RED, WHITE, 42))


# ---------------------------------------------------------------- 2 Der Plan mit Schleife
PBOX2 = (60, 100, 520, 576)

def sc2(f, t, ct):
    a = lambda k, fr=0.0: AT[2](ct, k, fr)
    kopf(f, t, "Erst der Plan: Raute mit Rücksprung")
    tn = {"s": 0.5, "o": a(0, 0.05), "i": a(0, pos(2, 0, "Dann startet")), "w": a(1, 0.0), "a": a(1, pos(2, 1, "Bei ja")),
          "m": a(2, 0.0), "p": a(2, pos(2, 2, "Dann kommt")), "end": a(2, 0.99)}
    tm = dict(tn)
    for k, e in PLAN.into.items(): tm[e] = tn[k] - 0.2
    tm["w-zurueck"] = a(1, pos(2, 1, "der Pfeil"))
    assert set(tm) == set(PLAN.reihenfolge), set(PLAN.reihenfolge) ^ set(tm)
    sched = [(tn["o"], ["o"]), (tn["i"], ["i"]), (tn["w"], ["w"]), (a(1, pos(2, 1, "Bei ja")), ["w-ja", "a"]), (a(1, pos(2, 1, "der Pfeil")), ["w-zurueck"]),
             (a(1, pos(2, 1, "Bei nein")), ["w-nein", "m"]), (tn["p"], ["m-p", "p"]), (tn["end"] + 0.5, [])]
    cur = aktuell(t, sched) or []
    z, cam = schleife_draw(f, 1.0, PLAN, PBOX2, vis=reveal(t, tm), hl={k: RED for k in cur})
    yw, ya, ym = (plan_y(PBOX2, z, cam, k) for k in ("w", "a", "m"))
    X = 660
    E(f, t, a(1, pos(2, 1, "Sie fragt")), lambda d, dy: tag(d, X, yw - 28 + dy, 560, 56, "Gibt es noch ein Element?", LIGHTA, AMB, 30, 700, outl=AMB))
    E(f, t, a(1, pos(2, 1, "Bei ja")), lambda d, dy: tag(d, X, ya - 28 + dy, 560, 56, "ja: der Rumpf läuft", LIGHTR, RED, 30, 700, outl=RED))
    E(f, t, a(1, pos(2, 1, "Bei nein")), lambda d, dy: tag(d, X, ym - 28 + dy, 560, 56, "nein: es geht weiter", LIGHTG, GREEN, 30, 700, outl=GREEN))


# ---------------------------------------------------------------- 3 Vom Plan zum Code
PBOX3 = (40, 100, 380, 576)
CX3, CY3, CW3, CS3, CLH3 = 440, 112, 800, 24, 48
G3 = CodeGeo(CX3, CY3, CW3, CS3, CLH3, len(CODE))
assert G3.cx(len(CODE[5])) + 16 <= CX3 + CW3

def sc3(f, t, ct):
    a = lambda k, fr=0.0: AT[3](ct, k, fr)
    kopf(f, t, "Vom Plan zum Code: for über die Liste")
    t_for, t_rumpf, t_nach, t_aus = a(0, pos(3, 0, "Aus der Raute")), a(1, 0.0), a(2, 0.0), a(2, pos(3, 2, "Zuletzt"))
    times = [0.3, a(0, 0.1), t_for, t_rumpf, t_nach, t_aus]
    hl_keys = aktuell(t, [(0.3, ["o"]), (a(0, 0.1), ["i"]), (t_for, ["w"]), (t_rumpf, ["a"]), (t_nach, ["m"]), (t_aus, ["p"]), (a(2, 0.99), [])]) or []
    schleife_draw(f, 1.0, PLAN, PBOX3, hl={k: RED for k in hl_keys})
    aktiv = aktuell(t, [(0.3, {0}), (a(0, 0.1), {1}), (t_for, {2}), (t_rumpf, {3}), (t_nach, {4}), (t_aus, {5}), (a(2, 0.99), set())]) or set()
    geo = lambda dy: CodeGeo(CX3, CY3 + dy, CW3, CS3, CLH3, len(CODE))
    E(f, t, 0.3, lambda d, dy: code_lauf(d, CX3, CY3 + dy, CW3, CODE, t, CS3, CLH3, times=times, aktiv=aktiv, cps=140))
    E(f, t, t_for, lambda d, dy: code_markiere(d, geo(dy), 2, *spalte(CODE[2], "n in noten")))
    E(f, t, a(0, pos(3, 0, "Du liest")), lambda d, dy: zeilen_notiz(d, geo(dy), 2, 880, 340, "für jedes n in noten", LIGHTR, RED, 26, outl=RED), tout=t_rumpf)
    E(f, t, t_rumpf, lambda d, dy: (code_einrueckung(d, geo(dy), 3), zeilen_notiz(d, geo(dy), 3, 880, 340, "im Rumpf: eingerückt", LIGHTA, AMB, 26, outl=AMB)))
    E(f, t, t_nach, lambda d, dy: (code_markiere(d, geo(dy), 4, *spalte(CODE[4], "len(noten)")), zeilen_notiz(d, geo(dy), 4, 880, 340, "nach der Schleife", LIGHTG, GREEN, 26, outl=GREEN)))
    E(f, t, a(2, pos(3, 2, "ohne Einrückung")), lambda d, dy: tag(d, CX3, 592 + dy, CW3, 56, "ohne Einrückung: erst nach der Schleife", LIGHTK, DARK, 28, 700, outl=LINE))


# ---------------------------------------------------------------- 4 Die Probe mit allen fünf Noten
TAB_X, TAB_Y = 700, 150
TAB_C = [("n", 150), ("summe", 250)]
TAB_RH = 62

def sc4(f, t, ct):
    a = lambda k, fr=0.0: AT[4](ct, k, fr)
    kopf(f, t, "Die Probe mit 2, 1, 3, 2 und 4")
    starts = [a(0, pos(4, 0, "Im ersten")), a(0, pos(4, 0, "Dann die eins")), a(0, pos(4, 0, "Dann die drei")), a(0, pos(4, 0, "Dann die zwei")), a(0, pos(4, 0, "Dann die vier"))]
    t_ende = a(1, 0.0)
    # die Liste mit dem aktuellen Element
    def liste(d, dy):
        TB(d, 60, 128 + dy, "noten", M(26, True), CODE_T, 200, "lm", "Name")
        k_ = aktuell(t, [(starts[k], k) for k in range(5)] + [(t_ende, None)])
        for k, v in enumerate(NOTEN):
            cur = k_ == k
            fach(d, 60 + k * 112, 160 + dy, 100, 100, v, RED if cur else DARK, LIGHTR if cur else WHITE, RED if cur else LINE, 4 if cur else 2, 52)
    E(f, t, 0.3, liste)
    def geruest(d, dy):
        x = TAB_X; y = TAB_Y + dy; wges = sum(w for _, w in TAB_C)
        d.rounded_rectangle((x, y, x + wges, y + TAB_RH * 6), 14, fill=WHITE, outline=LINE, width=2)
        d.rounded_rectangle((x, y, x + wges, y + TAB_RH), 14, fill=LIGHTK)
        d.rectangle((x, y + TAB_RH - 14, x + wges, y + TAB_RH), fill=LIGHTK)
        cx0 = x
        for name, w in TAB_C:
            TB(d, cx0 + w / 2, y + TAB_RH / 2, name, M(30), GREY, w - 10, "mm", "Spalte"); cx0 += w
        for r in range(1, 6): d.line((x, y + r * TAB_RH, x + wges, y + r * TAB_RH), fill=LINE, width=2)
    E(f, t, 0.3, geruest)
    zeile_hl = aktuell(t, [(starts[k], k) for k in range(5)] + [(t_ende, None)])
    def zeile(d, dy, j):
        x = TAB_X; y = TAB_Y + dy + (j + 1) * TAB_RH
        if zeile_hl == j:
            d.rectangle((x + 4, y + 3, x + sum(w for _, w in TAB_C) - 4, y + TAB_RH - 3), fill=LIGHTR); d.rectangle((x + 4, y + 3, x + 9, y + TAB_RH - 3), fill=RED)
    for j in range(5): E(f, t, starts[j], lambda d, dy, j=j: zeile(d, dy, j))
    for j in range(5):
        vals = [(str(NOTEN[j]), starts[j]), (str(SUMMEN[j]), starts[j] + 0.5)]
        cx0 = TAB_X
        for (txt, tin), (name, w) in zip(vals, TAB_C):
            col = RED if name == "summe" else DARK
            E(f, t, tin, lambda d, dy, cx0=cx0, w=w, j=j, txt=txt, col=col:
              TB(d, cx0 + w / 2, TAB_Y + dy + (j + 1) * TAB_RH + TAB_RH / 2, txt, M(34), col, w - 10, "mm", "Zelle"))
            cx0 += w
    E(f, t, t_ende, lambda d, dy: tag(d, 60, 320 + dy, 560, 56, "Die Liste ist durch", LIGHTK, DARK, 30, 700, outl=LINE))
    E(f, t, a(1, pos(4, 1, "zwölf geteilt")), lambda d, dy: monobox(d, 60, 400 + dy, 560, 76, "12 / 5 = 2.4", 44))
    E(f, t, a(1, pos(4, 1, "Das Programm")), lambda d, dy: lauf_panel(d, 60, 500 + dy, 560, [(a(1, pos(4, 1, "Das Programm")) + 0.3, LAUF[0], None, None)], t, 30, 48, "Ausgabe"))
    E(f, t, a(1, pos(4, 1, "Das Programm")) + 1.0, lambda d, dy: check_circle(d, 650, 560 + dy, 18))


# ---------------------------------------------------------------- 5 Grenzfall: ein Element
ERR = (255, 120, 130)
PBOX5 = (60, 100, 420, 576)
RX5 = 540

def sc5(f, t, ct):
    a = lambda k, fr=0.0: AT[5](ct, k, fr)
    kopf(f, t, "Grenzfall: eine Note")
    stufen = [(a(1, 0.0), 8), (a(1, pos(5, 1, "Die Summe")), 9), (a(1, pos(5, 1, "Die Ausgabe")), 13)]
    n = aktuell(t, stufen) or 0
    schleife_draw(f, ap(t, 0.2, 0.3), PLAN, PBOX5, vis=weg_vis(W1, 0.3, show(t, a(0, 0.5))), hl=weg_hl(W1[:n]))
    E(f, t, 0.4, lambda d, dy: (TB(d, RX5, 128 + dy, "noten", M(26, True), CODE_T, 200, "lm", "Name"), fach(d, RX5, 160 + dy, 100, 100, 5, DARK, WHITE, LINE, 2, 52)))
    E(f, t, a(1, pos(5, 1, "Die Summe")), lambda d, dy: (monobox(d, RX5 + 140, 168 + dy, 240, 64, "summe = 5", 32), monobox(d, RX5 + 400, 168 + dy, 260, 64, "len(noten) = 1", 28)))
    E(f, t, a(1, pos(5, 1, "und fünf geteilt")), lambda d, dy: monobox(d, RX5, 290 + dy, 400, 68, "5 / 1 = 5.0", 40))
    E(f, t, a(1, pos(5, 1, "Die Ausgabe")), lambda d, dy: lauf_panel(d, RX5, 390 + dy, 680, [(a(1, pos(5, 1, "Die Ausgabe")) + 0.3, LAUF_1[0], None, None)], t, 30, 48, "Ausgabe"))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, RX5, 540 + dy, 680, 56, "leere Liste: kommt in den Aufgaben nicht vor", LIGHTK, DARK, 28, 700, outl=LINE))
    E(f, t, a(2, pos(5, 2, "Das gäbe")), lambda d, dy: tag(d, RX5, 612 + dy, 680, 56, "len ist 0: ZeroDivisionError", LIGHTR, RED, 30, 700, outl=RED))


SCENES = {1: sc1, 2: sc2, 3: sc3, 4: sc4, 5: sc5}
assert len(SRC) == len(SCENES) == 5


def poster(path):
    f = Frame()
    def fn(d, dy):
        d.rectangle((0, 0, 24, H), fill=RED)
        T2(d, 90, 56, "Termin 12 · Informatik", F(34, 600), GREY)
        T2(d, 90, 100, "Vorgerechnet:", F(58, 700), DARK)
        T2(d, 90, 170, "Durchschnitt", F(58, 700), DARK)
        T2(d, 90, 270, "Noten in einer Liste", F(48, 700), DARK)
        T2(d, 90, 338, "for n in noten:", M(34, True), RED)
        T2(d, 90, 440, "Erst der Plan,", F(32, 600), GREY)
        T2(d, 90, 482, "dann der Code", F(32, 600), GREY)
        T2(d, 1220, 694, LABEL, F(16, 400), GREY, "ra")
    f.el(1, fn)
    schleife_draw(f, 1.0, PLAN, (800, 70, 440, 600), hl={k: RED for k in ("w", "w-ja", "a", "w-zurueck")})
    f.img.save(path)


if __name__ == "__main__":
    dispatch(HERE, SRC, SECS, SCENES, LABEL, poster, NAME)
