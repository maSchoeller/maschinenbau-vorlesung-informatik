"""Termin 11, Video 2: Noch einmal und Bestwert (Aufgabe, Plan des Hauptprogramms Schritt fuer Schritt, Code zum Plan, ein Lauf mit drei Spielen
und dem Bestwert, die Falle bestwert = 0).
Aufruf: python render.py [text|zeiten|scan|probe [Ordner]|stills t1 t2 ..]
Vertonung (tts) sowie full und mux startet nur der Orchestrator.
Der Code muss zeichengleich mit der Loesung der Station 7 sein (briefing/termin-11-zuschnitt.md, Abschnitt F, Station 6 und 7;
app/inhalte/v11/labor/w-haupt.solution.py, sobald es sie gibt). Der Plan ist der Plan der Station 6 ohne die vorgegebene Zeile import random."""
import os, sys, math, io, contextlib, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "v01-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v02-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v04-common"))
from b02 import *
from b04 import schleife_draw, reveal
from texte import SRC

NAME = "v11-beispiel"; LABEL = "DHBW · Informatik · Termin 11 · Noch einmal und Bestwert"
SECS = make_secs(SRC)
AT = {i: zeiten(SECS, i) for i in range(1, len(SECS) + 1)}

# ---------------------------------------------------------------- Code (zeichengenau wie die Loesung der Station 7 im Zuschnitt)
KOPF = ["import random", "",
        "def hinweis(geraten, geheim):", "    if geraten < geheim:", '        return "Zu klein"', "    elif geraten > geheim:",
        '        return "Zu groß"', "    else:", '        return "Richtig!"', "",
        "def spiel():", "    geheim = random.randint(1, 100)", "    geraten = 0", "    versuche = 0",
        "    while geraten != geheim and versuche < 7:", '        geraten = int(input("Dein Tipp (1 bis 100): "))',
        "        versuche = versuche + 1", "        print(hinweis(geraten, geheim))", "    if geraten == geheim:",
        '        print(f"Gewonnen! Versuche: {versuche}")', "    else:", '        print(f"Verloren, die Zahl war {geheim}")',
        "    return versuche", ""]
MAIN = ["bestwert = 1000", 'weiter = "ja"', 'while weiter == "ja":', "    anzahl = spiel()", "    if anzahl < bestwert:",
        "        bestwert = anzahl", '    print("Bestwert:", bestwert)', '    weiter = input("Noch einmal? (ja/nein) ")']
FALLE = ["bestwert = 0"] + MAIN[1:]
KOPFZ = NL.join(KOPF)
CODE = KOPFZ + NL + NL.join(MAIN)
CODE_FALLE = KOPFZ + NL + NL.join(FALLE)
assert len(MAIN) == 8
_SEITE = os.path.join(HERE, "..", "..", "app", "inhalte", "v11", "labor", "w-haupt.solution.py")
SEITE_GLEICH = None
if os.path.exists(_SEITE):
    SEITE_GLEICH = open(_SEITE, encoding="utf-8").read().splitlines() == CODE.splitlines()
    if not SEITE_GLEICH:
        print("HINWEIS: w-haupt.solution.py weicht vom Videocode ab", file=sys.stderr)


def spiellauf(code, werte, eingaben):
    """Fuehrt das Programm mit festem Zufall und festen Eingaben aus. Gibt (Zeilen, Aufrufe von randint, Fehlername oder None) zurueck."""
    buf = io.StringIO(); feed = iter(eingaben); aufrufe = []; zufall = iter(werte)
    def fake_input(p=""):
        v = next(feed); print(p + v); return v
    def fake_randint(a, b):
        aufrufe.append((a, b)); return next(zufall)
    orig = random.randint; random.randint = fake_randint; fehler = None
    try:
        with contextlib.redirect_stdout(buf): exec(code, {"input": fake_input})
    except Exception as e:
        fehler = type(e).__name__
    finally:
        random.randint = orig
    return buf.getvalue().splitlines(), aufrufe, fehler


P = "Dein Tipp (1 bis 100): "; NE = "Noch einmal? (ja/nein) "
# drei Spiele: Zahl 30 (Tipps 50, 30), Zahl 77 (Tipps 80, 70, 77), Zahl 12 (Tipp 12)
TIPPS = [["50", "30"], ["80", "70", "77"], ["12"]]
ZAHLEN = [30, 77, 12]
EING = ["50", "30", "ja", "80", "70", "77", "ja", "12", "nein"]
LAUF, AUF, FEH = spiellauf(CODE, ZAHLEN, EING)
assert FEH is None and AUF == [(1, 100)] * 3, (FEH, AUF)
assert LAUF == [P + "50", "Zu groß", P + "30", "Richtig!", "Gewonnen! Versuche: 2", "Bestwert: 2", NE + "ja",
                P + "80", "Zu groß", P + "70", "Zu klein", P + "77", "Richtig!", "Gewonnen! Versuche: 3", "Bestwert: 2", NE + "ja",
                P + "12", "Richtig!", "Gewonnen! Versuche: 1", "Bestwert: 1", NE + "nein"], LAUF
VERSUCHE = [int(z.split(": ")[1]) for z in LAUF if z.startswith("Gewonnen")]
BEST = [int(z.split(": ")[1]) for z in LAUF if z.startswith("Bestwert")]
assert VERSUCHE == [2, 3, 1] and BEST == [2, 2, 1]
# Der Bestwert vor jedem Spiel und der Vergleich (nachgerechnet)
VORHER = [1000] + BEST[:-1]
VERGL = [v < b for v, b in zip(VERSUCHE, VORHER)]
assert VORHER == [1000, 2, 2] and VERGL == [True, False, True]
assert [min(VERSUCHE[:k + 1]) for k in range(3)] == BEST
# Die Falle: Startwert 0, Zahl 57, Tipps 50, 57
LAUF_F, AUF_F, FEH_F = spiellauf(CODE_FALLE, [57], ["50", "57", "nein"])
assert FEH_F is None and LAUF_F[-3:] == ["Gewonnen! Versuche: 2", "Bestwert: 0", NE + "nein"], LAUF_F
assert not (2 < 0)
# Grenzfaelle der Loesung (wie die Tests der Station 7)
assert spiellauf(CODE, [57], ["50", "57", "nein"])[0][-2:] == ["Bestwert: 2", NE + "nein"]
assert spiellauf(CODE, [83], ["50", "75", "90", "80", "85", "82", "83", "nein"])[0][-2] == "Bestwert: 7"


def pos(i, k, snip, after=None):
    """Anteil (0..1) im Satz k der Szene i, an dem der Sprechtext `snip` beginnt (zeichenproportional, leicht vorgezogen)."""
    s = SECS[i - 1][k][1]; st = s.find(after) if after else 0
    j = s.find(snip, max(st, 0)); assert j >= 0, f"Sprechtext enthaelt nicht: {snip!r}"
    return max(0.0, j / len(s) - 0.02)


# ---------------------------------------------------------------- Plan des Hauptprogramms (Schleife mit einer Entscheidung ohne zweiten Weg im Rumpf)
def haupt_plan(fs=19, gap=12):
    D = Dia(fs); D.reihenfolge = []; D.into = {}; D.luecke = None
    spec = [("s", "term", "Start"), ("b", "proc", "bestwert = 1000"), ("wj", "proc", 'weiter = "ja"'), ("w", "dec", 'weiter == "ja"?'),
            ("u", "sub", "anzahl = spiel()"), ("d", "dec", "anzahl < bestwert?"), ("a", "proc", "bestwert = anzahl"),
            ("o", "io", "Ausgabe: bestwert"), ("e", "io", "Eingabe: weiter"), ("end", "term", "Ende")]
    for k, kind, txt in spec: D.node(k, kind, txt, 0, 0)
    N = D.nodes; y = 0.0

    def setze(k, extra=0.0):
        nonlocal y
        N[k].cy = y + extra + N[k].h / 2; y = N[k].cy + N[k].h / 2 + gap
    for k in ("s", "b", "wj"): setze(k)
    ey = y - 5; setze("w")
    y += 10; setze("u"); setze("d")
    y += 10; setze("a")
    ym = N["a"].cy + N["a"].h / 2 + gap * 0.9                  # Zusammenfuehrung hinter dem if
    y = ym + gap * 0.9
    setze("o"); setze("e")
    reti = N["e"].cy + N["e"].h / 2 + gap * 0.9                 # Ruecksprung der Schleife
    y = reti + gap * 1.8
    setze("end")
    hw = {k: N[k].w / 2 for k in N}
    xl = -(max(hw["w"], hw["u"], hw["d"], hw["a"], hw["o"], hw["e"]) + 28)
    rx_d = max(hw["d"], hw["a"]) + 26
    rx_w = max(hw["w"], rx_d, hw["o"], hw["e"]) + 30
    JA = (12, 17, "ls")

    def ede(a, b, label=None):
        D.edge(f"{a}-{b}", a, "b", b, "t", label=label, lab=JA if label else None); D.into[b] = f"{a}-{b}"
    for a_, b_ in (("s", "b"), ("b", "wj"), ("wj", "w"), ("u", "d"), ("o", "e"), ("e", "end")):
        if (a_, b_) != ("e", "end"): ede(a_, b_)
    ede("w", "u", "ja"); ede("d", "a", "ja")
    mp = (0.0, ym); D.luecke = mp
    D.edge("a-m", "a", "b", mp, None, via=[], arrow=False)
    D.edge("d-nein", "d", "r", mp, None, via=[(rx_d, N["d"].cy), (rx_d, ym)], label="nein", lab="r", arrow=False)
    D.edge("m-o", mp, None, "o", "t", via=[]); D.into["o"] = "m-o"
    D.edge("w-zurueck", "e", "b", (0.0, ey), None, via=[(0.0, reti), (xl, reti), (xl, ey)])
    D.edge("w-nein", "w", "r", "end", "t", via=[(rx_w, N["w"].cy), (rx_w, reti + gap * 0.9), (0.0, reti + gap * 0.9)], label="nein", lab="r")
    D.into["end"] = "w-nein"
    D.reihenfolge = ["s", "s-b", "b", "b-wj", "wj", "wj-w", "w", "w-u", "u", "u-d", "d", "d-a", "a", "a-m", "d-nein", "m-o", "o", "o-e", "e",
                     "w-zurueck", "w-nein", "end"]
    assert set(D.reihenfolge) == set(N) | set(D.edges), set(D.reihenfolge) ^ (set(N) | set(D.edges))
    assert len(D.reihenfolge) == len(set(D.reihenfolge))
    return D


PLAN = haupt_plan()
PB = (40, 100, 520, 580)


def plan_y(box, z, cam, k): return plan_xy(box, z, cam, 0, PLAN.nodes[k].cy)[1]


# ---------------------------------------------------------------- Bausteine der Szenen
def lauf_zeilen(lauf, zeiten_):
    """Zeilen fuer lauf_panel: Aufforderungen (Tipp, Noch einmal) mit getippter Antwort, Ausgaben als reine Zeilen. zeiten_: je Zeile (Start, Antwortzeit)."""
    out = []
    for ln, (t0, t1) in zip(lauf, zeiten_):
        pre = P if ln.startswith(P) else (NE if ln.startswith(NE) else None)
        if pre: out.append((t0, pre, t1, ln[len(pre):]))
        else: out.append((t0, ln, None, None))
    return out


CX, CY, CW, CS, CLH = 60, 176, 760, 24, 40
NX, NW = 860, 360


def geo(dy, n): return CodeGeo(CX, CY + dy, CW, CS, CLH, n)


def kopfhinweis(f, t, tin):
    E(f, t, tin, lambda d, dy: tag(d, CX, 118 + dy, CW, 44, "darüber: import random, hinweis und spiel()", LIGHTK, GREY, 22, 700, outl=LINE))


# ---------------------------------------------------------------- 1 Die Aufgabe
def sc1(f, t, ct):
    a = lambda k, fr=0.0: AT[1](ct, k, fr)
    kopf(f, t, "Die Aufgabe: noch einmal und Bestwert")
    def spielkarte(d, dy):
        card(d, 60, 130 + dy, 560, 200, stripe=False)
        TB(d, 90, 170 + dy, "spiel() ist fertig", F(30, 700), DARK, 500, "lm", "Titel")
        TB(d, 90, 222 + dy, "zeigt Gewonnen oder Verloren", F(26, 600), GREY, 500, "lm", "Text")
        TB(d, 90, 266 + dy, "gibt die Zahl der Versuche zurück", F(26, 600), GREY, 500, "lm", "Text")
    E(f, t, a(0, 0.05), spielkarte)
    E(f, t, a(1, 0.0), lambda d, dy: TB(d, 680, 160 + dy, "Das Hauptprogramm soll", F(30, 700), GREY, 540, "lm", "Titel"))
    ziele = [("das Spiel wiederholen, solange du ja sagst", a(1, pos(1, 1, "Es soll"))),
             ("die Versuche jeder Runde merken", a(1, pos(1, 1, "Es soll"))),
             ("nach jedem Spiel den Bestwert zeigen", a(1, pos(1, 1, "Nach jedem")))]
    for j, (txt, tin) in enumerate(ziele):
        def ziel(d, dy, j=j, txt=txt):
            y = 230 + j * 76 + dy
            num_circle(d, 706, y, 22, j + 1, RED); TB(d, 744, y, txt, F(26, 600), DARK, 480, "lm", "Ziel")
        E(f, t, tin + 0.35 * j, ziel)
    E(f, t, a(1, pos(1, 1, "Das sind")), lambda d, dy: tag(d, 60, 440 + dy, 1160, 64, "Bestwert: die wenigsten Versuche in einer Runde", RED, WHITE, 36))


# ---------------------------------------------------------------- 2 Der Plan
def sc2(f, t, ct):
    a = lambda k, fr=0.0: AT[2](ct, k, fr)
    kopf(f, t, "Der Plan des Hauptprogramms")
    tn = {"s": 0.3, "b": a(0, pos(2, 0, "bestwert beginnt")), "wj": a(0, pos(2, 0, "weiter beginnt")), "w": a(1, 0.0),
          "u": a(2, 0.0), "d": a(3, 0.0), "a": a(3, pos(2, 3, "wird")), "o": a(4, 0.0), "e": a(4, pos(2, 4, "Die Antwort")),
          "end": a(4, 0.99)}
    tm = dict(tn)
    for k, e in PLAN.into.items(): tm[e] = tn[k] - 0.2
    tm["a-m"] = tn["a"] + 0.3; tm["d-nein"] = a(3, pos(2, 3, "Wenn nein")); tm["w-zurueck"] = a(4, pos(2, 4, "Dann springt"))
    tm["m-o"] = tn["o"] - 0.2
    assert set(tm) == set(PLAN.reihenfolge), set(PLAN.reihenfolge) ^ set(tm)
    tm["end"] = tm["w-zurueck"] + 1.2; tm["w-nein"] = tm["end"] - 0.2
    sched = [(tn["b"], ["b"]), (tn["wj"], ["b-wj", "wj"]), (tn["w"], ["wj-w", "w"]), (a(1, 0.4), ["w-u"]), (tn["u"], ["u"]), (tn["d"], ["u-d", "d"]),
             (tm["d-nein"], ["d-nein"]), (tn["a"], ["d-a", "a", "a-m"]), (tn["o"], ["m-o", "o"]), (tn["e"], ["o-e", "e"]),
             (tm["w-zurueck"], ["w-zurueck"]), (tm["end"] + 0.5, [])]
    cur = aktuell(t, sched) or []
    z, cam = schleife_draw(f, 1.0, PLAN, PB, vis=reveal(t, tm), hl={k: RED for k in cur})
    X = PB[0] + PB[2] + 20
    yy = lambda k: plan_y(PB, z, cam, k)
    def tg(k, txt, tin, fill, col, tout=None, w=470, h=52, dy_=0):
        E(f, t, tin, lambda d, dy: tag(d, X, yy(k) - h / 2 + dy_ + dy, w, h, txt, fill, col, 24, 700, outl=col), tout=tout)
    tg("b", "Startwert: größer als jede Versuchszahl", tn["b"], LIGHTB, BLUE, tout=tn["w"])
    tg("wj", "Text, kein int", tn["wj"], LIGHTA, AMB, tout=tn["w"], w=300)
    tg("w", "läuft, solange du ja sagst", tn["w"], LIGHTR, RED, tout=tn["d"])
    tg("u", "Unterprogramm: Versuche zurück", tn["u"], LIGHTA, AMB, tout=tn["d"])
    tg("d", "nur ein Weg: ersetzen oder nichts", tn["d"], LIGHTK, DARK, w=440)
    tg("a", "neuer Bestwert", tn["a"], LIGHTG, GREEN, w=300)
    tg("o", "zeigt den Bestwert", tn["o"], LIGHTG, GREEN, w=330)
    tg("e", "die Antwort kommt in weiter", tn["e"], LIGHTB, BLUE, w=400)
    E(f, t, tm["w-zurueck"] + 0.2, lambda d, dy: tag(d, X, 140 + dy, 470, 52, "zurück zur Raute: noch einmal?", RED, WHITE, 24))


# ---------------------------------------------------------------- 3 Der Code zum Plan
def sc3(f, t, ct):
    a = lambda k, fr=0.0: AT[3](ct, k, fr)
    kopf(f, t, "Aus dem Plan wird Code")
    kopfhinweis(f, t, 0.1)
    n = len(MAIN)
    tm = [a(1, 0.0), a(1, 0.2), a(1, 0.4), a(2, 0.0), a(2, 0.15), a(2, 0.3), a(2, 0.6), a(3, 0.0)]
    aktiv = aktuell(t, [(a(0, 0.5), set()), (a(1, 0.0), {0, 1}), (a(1, 0.4), {2}), (a(2, 0.0), {3}), (a(2, 0.15), {4, 5}), (a(2, 0.6), {6}), (a(3, 0.0), {7}), (a(3, 0.99), None)])
    assert CY + code_h(n, CLH) <= 690
    E(f, t, 0.0, lambda d, dy: code_lauf(d, CX, CY + dy, CW, MAIN, t, CS, CLH, times=[x - 0.1 for x in tm], aktiv=aktiv))
    notizen = [(0, "Startwerte aus dem Plan", LIGHTB, BLUE, tm[0]), (1, "weiter ist Text", LIGHTA, AMB, tm[1]), (2, "die Schleife: Raute und Rumpf", LIGHTR, RED, tm[2]),
               (3, "Spiel aufrufen", LIGHTA, AMB, tm[3]), (4, "Entscheidung mit einem Weg", LIGHTK, DARK, tm[4]), (5, "neuer Bestwert", LIGHTG, GREEN, tm[5]),
               (6, "Bestwert zeigen", LIGHTG, GREEN, tm[6]), (7, "Antwort als Text lesen", LIGHTB, BLUE, tm[7])]
    for i, txt, fill, col, tin in notizen:
        E(f, t, tin, lambda d, dy, i=i, txt=txt, fill=fill, col=col: zeilen_notiz(d, geo(dy, n), i, NX, NW, txt, fill, col, size=22, h=36, outl=col))
    c0, c1 = spalte(MAIN[2], 'weiter == "ja"')
    E(f, t, a(1, pos(3, 1, "Schleife")), lambda d, dy: code_markiere(d, geo(dy, n), 2, c0, c1, RED), tout=a(2, 0.0))
    E(f, t, a(1, pos(3, 1, "Rumpf")), lambda d, dy: tuple(code_einrueckung(d, geo(dy, n), i) for i in range(3, 8)), tout=a(3, 0.0))
    E(f, t, a(3, pos(3, 3, "darum")), lambda d, dy: tag(d, 60, 606 + dy, 1160, 64, "weiter bleibt Text: ohne int", RED, WHITE, 38))


# ---------------------------------------------------------------- 4 Ein Lauf mit drei Spielen
def sc4(f, t, ct):
    a = lambda k, fr=0.0: AT[4](ct, k, fr)
    kopf(f, t, "Ein Lauf mit drei Spielen")
    spalten = [("Spiel", 120, "mm"), ("Tipps", 250, "mm"), ("Versuche", 190, "mm"), ("Vergleich", 360, "mm"), ("Bestwert", 240, "mm")]
    X0, Y0, RH = 60, 140, 84
    xs = [X0]
    for _, w, _ in spalten: xs.append(xs[-1] + w)
    assert xs[-1] <= 1220
    def kopfzeile(d, dy):
        for (txt, w, _), x in zip(spalten, xs):
            d.rounded_rectangle((x + 4, Y0 + dy, x + w - 4, Y0 + 58 + dy), 10, fill=BOX); T2(d, x + w / 2, Y0 + 29 + dy, txt, F(28, 700), WHITE, "mm")
    E(f, t, a(0, 0.0), kopfzeile)
    zt = [a(0, pos(4, 0, "Im ersten")), a(1, 0.0), a(2, 0.0)]
    for r in range(3):
        zellen = [(str(r + 1), DARK, WHITE), (", ".join(TIPPS[r]), DARK, WHITE), (str(VERSUCHE[r]), BLUE, LIGHTB),
                  (f"{VERSUCHE[r]} < {VORHER[r]}: " + ("ja" if VERGL[r] else "nein"), GREEN if VERGL[r] else RED, LIGHTG if VERGL[r] else LIGHTR),
                  (str(BEST[r]), GREEN, LIGHTG)]
        def zeile(d, dy, r=r, zellen=zellen):
            y = Y0 + 70 + r * (RH + 10) + dy
            for (txt, col, fill), (_, w, _a), x in zip(zellen, spalten, xs):
                d.rounded_rectangle((x + 4, y, x + w - 4, y + RH), 12, fill=fill, outline=col, width=2)
                T2(d, x + w / 2, y + RH / 2, txt, F(34, 700), col, "mm")
        E(f, t, zt[r], zeile)
    E(f, t, a(1, pos(4, 1, "bleibt")), lambda d, dy: tag(d, 60, 500 + dy, 560, 56, "nicht kleiner: kein neuer Bestwert", LIGHTR, RED, 26, 700, outl=RED))
    E(f, t, a(2, pos(4, 2, "und der Bestwert wird")), lambda d, dy: tag(d, 660, 500 + dy, 560, 56, "kleiner: der Bestwert wird ersetzt", LIGHTG, GREEN, 26, 700, outl=GREEN))
    E(f, t, a(2, pos(4, 2, "Du sagst")), lambda d, dy: tag(d, 60, 580 + dy, 1160, 64, "Bestwert: die kleinste Versuchszahl bisher", RED, WHITE, 38))


# ---------------------------------------------------------------- 5 Die Falle
def sc5(f, t, ct):
    a = lambda k, fr=0.0: AT[5](ct, k, fr)
    kopf(f, t, "Die Falle: Startwert 0")
    kopfhinweis(f, t, 0.1)
    n = len(FALLE)
    t_r = a(2, pos(5, 2, "Der Startwert muss"))
    ak = aktuell(t, [(a(0, 0.0), {0}), (a(1, 0.0), {4, 5}), (a(2, 0.0), None)])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, CX, CY + dy, CW, FALLE if t < t_r else MAIN, t, CS, CLH, times=[0.1] * n, aktiv=ak))
    E(f, t, a(0, 0.0), lambda d, dy: (code_markiere(d, geo(dy, n), 0, 0, len(FALLE[0]), RED, 4), zeilen_notiz(d, geo(dy, n), 0, NX, NW, "Startwert 0: die Falle", LIGHTR, RED, size=22, h=36, outl=RED)), tout=t_r)
    E(f, t, a(1, 0.0), lambda d, dy: zeilen_notiz(d, geo(dy, n), 4, NX, NW, "2 < 0 stimmt nie", LIGHTR, RED, size=22, h=36, outl=RED), tout=t_r)
    E(f, t, a(1, 0.5), lambda d, dy: zeilen_notiz(d, geo(dy, n), 5, NX, NW, "wird nie ausgeführt", LIGHTK, DARK, size=22, h=36, outl=LINE), tout=t_r)
    E(f, t, a(1, 0.1), lambda d, dy: lauf_panel(d, NX, 470 + dy, NW, [(a(1, 0.15), LAUF_F[-3], None, None), (a(2, 0.0), LAUF_F[-2], None, None, RED)], t, 22, 36, "Ausgabe"), tout=t_r)
    E(f, t, t_r + 0.3, lambda d, dy: tag(d, 60, 606 + dy, 1160, 64, "Startwert größer als jede Versuchszahl: 1000", RED, WHITE, 36))
    E(f, t, t_r + 0.3, lambda d, dy: (code_markiere(d, geo(dy, n), 0, 0, len(MAIN[0]), GREEN, 4), zeilen_notiz(d, geo(dy, n), 0, NX, NW, "Startwert 1000: richtig", LIGHTG, GREEN, size=22, h=36, outl=GREEN)))


SCENES = {1: sc1, 2: sc2, 3: sc3, 4: sc4, 5: sc5}
assert len(SRC) == len(SCENES) == 5


def poster(path):
    f = Frame()
    def fn(d, dy):
        d.rectangle((0, 0, 24, H), fill=RED)
        T2(d, 90, 110, "Termin 11 · Informatik", F(34, 600), GREY)
        T2(d, 90, 160, "Noch einmal", F(96, 700), DARK)
        T2(d, 90, 270, "und Bestwert", F(96, 700), DARK)
        T2(d, 90, 400, "Das Hauptprogramm zum Zahlenraten", F(34, 400), GREY)
        tag(d, 90, 600, 420, 70, "Bestwert: 1", RED, WHITE, 34)
        T2(d, 1220, 694, LABEL, F(16, 400), GREY, "ra")
        code_n(d, 600, 130, 620, MAIN, list(range(1, 9)), [-1] * 8, 0, 20, 44)
    f.el(1, fn); f.img.save(path)


if __name__ == "__main__":
    dispatch(HERE, SRC, SECS, SCENES, LABEL, poster, NAME)
