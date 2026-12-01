"""Termin 12, Video 1: Beispiele sind die Regel (Playlist-Punkte, nächster Nachbar mit Abstand, falsch einsortiertes Beispiel und drei Nachbarn,
Mini-Sprachmodell mit Zählung nach ist und von, Halluzination).
Aufruf: python render.py [text|zeiten|scan|probe [Ordner]|stills t1 t2 ..]
Vertonung (tts) sowie full und mux startet nur der Orchestrator.
Daten und Ergebnisse wie im Zuschnitt (briefing/termin-12-zuschnitt.md, Festlegung 4 und 5), mit Python 3.13 nachgerechnet."""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "v01-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v02-common"))
from b02 import *
from texte import SRC

NAME = "v12-theorie"; LABEL = "DHBW · Informatik · Termin 12 · Beispiele sind die Regel"
SECS = make_secs(SRC)
AT = {i: zeiten(SECS, i) for i in range(1, len(SECS) + 1)}

# ---------------------------------------------------------------- Fachwerte (nachgerechnet, wie im Zuschnitt Festlegung 4 und 5)
LIEDER = [(3.2, 3.6, "L"), (4.7, 1.9, "L"), (2.0, 1.8, "L"), (1.4, 3.7, "L"), (1.1, 1.3, "L"),
          (8.5, 6.4, "S"), (7.0, 8.4, "S"), (5.9, 9.4, "S"), (6.9, 6.9, "S"), (2.6, 5.9, "S")]   # Nr 10 ist falsch einsortiert


def nachbarn(tempo, laut, k):
    r = sorted((math.hypot(a - tempo, b - laut), i + 1, c) for i, (a, b, c) in enumerate(LIEDER))
    return r[:k]


def mehrheit(nb):
    s = sum(1 for _, _, c in nb if c == "S"); return "S" if s * 2 > len(nb) else "L"


N7 = nachbarn(7, 6, 3); N3 = nachbarn(3, 6, 3)
assert [(round(d, 2), i, c) for d, i, c in N7] == [(0.91, 9, "S"), (1.55, 6, "S"), (2.4, 7, "S")], N7
assert [(round(d, 2), i, c) for d, i, c in N3] == [(0.41, 10, "S"), (2.41, 1, "L"), (2.8, 4, "L")], N3
assert N7[0][2] == "S" and mehrheit(N7) == "S" and N3[0][2] == "S" and mehrheit(N3) == "L"
assert math.hypot(3, 4) == 5.0
# Regel von Hand: tempo > 6 and laut > 6 passt nicht fuer Nr 8 (5,9 / 9,4) und nicht fuer das Beispiel (7, 6)
assert not (5.9 > 6 and 9.4 > 6) and not (7 > 6 and 6 > 6)

SAETZE = ["Paris ist die Hauptstadt von Frankreich .", "Berlin ist die Hauptstadt von Deutschland .", "Rom ist die Hauptstadt von Italien .",
          "Paris ist eine große Stadt .", "Berlin ist eine große Stadt .", "Rom ist eine große Stadt ."]
FOLGE = {}
for s in SAETZE:
    w = s.split()
    for a_, b_ in zip(w, w[1:]): FOLGE.setdefault(a_, {}); FOLGE[a_][b_] = FOLGE[a_].get(b_, 0) + 1
assert FOLGE["ist"] == {"die": 3, "eine": 3} and FOLGE["von"] == {"Frankreich": 1, "Deutschland": 1, "Italien": 1}
assert FOLGE["die"] == {"Hauptstadt": 3} and FOLGE["Rom"] == {"ist": 2} and sum(FOLGE["ist"].values()) == 6


def saetze_ab(wort, p=1.0, text=""):
    """Alle moeglichen Saetze ab einem Startwort mit ihrer Wahrscheinlichkeit (Anzahl durch Summe, immer nur das letzte Wort)."""
    if wort == ".": return [(p, text + " .")] if text else [(p, ".")]
    out = []; tot = sum(FOLGE[wort].values())
    for nxt, n in FOLGE[wort].items():
        out += saetze_ab(nxt, p * n / tot, text + (" " if text else "") + wort) if nxt != "." else [(p * n / tot, text + (" " if text else "") + wort + " .")]
    return out


ROM = saetze_ab("Rom")
WAHR = {"Rom ist die Hauptstadt von Italien .", "Rom ist eine große Stadt ."}
assert len(ROM) == 4 and abs(sum(p for p, _ in ROM) - 1) < 1e-12, ROM
assert {s for _, s in ROM} == WAHR | {"Rom ist die Hauptstadt von Frankreich .", "Rom ist die Hauptstadt von Deutschland ."}
assert sorted(round(p, 4) for p, _ in ROM) == [round(1 / 6, 4)] * 3 + [0.5]
FALSCH_ANTEIL = sum(p for p, s in ROM if s not in WAHR); assert abs(FALSCH_ANTEIL - 1 / 3) < 1e-12


def pos(i, k, snip, after=None):
    """Anteil (0..1) im Satz k der Szene i, an dem der Sprechtext `snip` beginnt (zeichenproportional, leicht vorgezogen)."""
    s = SECS[i - 1][k][1]; st = s.find(after) if after else 0
    j = s.find(snip, max(st, 0)); assert j >= 0, f"Sprechtext enthaelt nicht: {snip!r}"
    return max(0.0, j / len(s) - 0.02)


# ---------------------------------------------------------------- Feld mit den Liedern
OX, OY, SK = 90, 640, 50          # Ursprung unten links, 50 Pixel je Einheit, 0 bis 10


def fx(v): return OX + SK * v
def fy(v): return OY - SK * v


def feld(d, dy):
    imbild(120, 690, "Feld")
    d.rectangle((OX, fy(10) + dy, fx(10), OY + dy), fill=WHITE, outline=LINE, width=2)
    for v in (0, 5, 10):
        d.line((fx(v), fy(10) + dy, fx(v), OY + dy), fill=LINE if v else GREYL, width=1)
        d.line((OX, fy(v) + dy, fx(10), fy(v) + dy), fill=LINE if v else GREYL, width=1)
        TB(d, fx(v), OY + 18 + dy, str(v), F(20, 600), GREY, 40, "mm", "Skala")
        TB(d, OX - 16, fy(v) + dy, str(v), F(20, 600), GREY, 40, "mm", "Skala")
    TB(d, fx(10), OY + 44 + dy, "Tempo", F(24, 700), GREY, 120, "rm", "Achse")
    TB(d, OX - 40, fy(10) - 30 + dy, "Lautstärke", F(24, 700), GREY, 160, "lm", "Achse")


def punkt(d, dy, nr, hl=None, a=1.0):
    t_, l_, c = LIEDER[nr - 1]; x, y = fx(t_), fy(l_) + dy
    col = BLUE if c == "L" else RED; r = 15
    if hl: d.ellipse((x - r - 8, y - r - 8, x + r + 8, y + r + 8), outline=hl, width=4)
    d.ellipse((x - r, y - r, x + r, y + r), fill=col, outline=WHITE, width=2)
    T2(d, x, y, str(nr), F(17, 700), WHITE, "mm")


def neu(d, dy, t_, l_):
    x, y = fx(t_), fy(l_) + dy
    d.rectangle((x - 14, y - 14, x + 14, y + 14), fill=WHITE, outline=DARK, width=4)
    T2(d, x, y, "?", F(22, 700), DARK, "mm")


def verbinde(d, dy, t_, l_, nr, col=DARK, w=4):
    a_, b_ = LIEDER[nr - 1][0], LIEDER[nr - 1][1]
    d.line((fx(t_), fy(l_) + dy, fx(a_), fy(b_) + dy), fill=col, width=w)


def zahl_an(d, dy, t_, l_, nr, txt, col, versatz=(14, -34)):
    a_, b_ = LIEDER[nr - 1][0], LIEDER[nr - 1][1]
    mx, my = (fx(t_) + fx(a_)) / 2 + versatz[0], (fy(l_) + fy(b_)) / 2 + versatz[1] + dy
    chip(d, mx - 44, my - 16, 88, 32, txt, WHITE, col, 20, outl=col)


def alle_punkte(f, t, tz, hl=None):
    for k in range(10):
        E(f, t, tz[k], lambda d, dy, k=k: punkt(d, dy, k + 1, hl=(hl or {}).get(k + 1)))


CODE_R = ["if tempo > 6 and laut > 6:", '    print("Sport")']


# ---------------------------------------------------------------- 1 Beispiele statt Regeln
def sc1(f, t, ct):
    a = lambda k, fr=0.0: AT[1](ct, k, fr)
    kopf(f, t, "Beispiele sind die Regel")
    E(f, t, 0.1, feld)
    RX, RW = 690, 530
    def regel(d, dy):
        imbild(130, 330, "Regel")
        card(d, RX, 130 + dy, RW, 190, stripe=False)
        TB(d, RX + 24, 160 + dy, "Regel von Hand", F(26, 700), GREY, 300, "lm", "Karte")
        d.rounded_rectangle((RX + 20, 188 + dy, RX + RW - 20, 262 + dy), 10, fill=BOX)
        for k, z in enumerate(CODE_R): TB(d, RX + 36, 206 + 30 * k + dy, z, M(24), CODE_T, RW - 70, "lm", "Regel")
    E(f, t, a(0, 0.0), regel, tout=a(1, 0.0))
    E(f, t, a(0, pos(1, 0, "Eine Regel")), lambda d, dy: tag(d, RX, 278 + dy, RW, 44, "schon bei zwei Zahlen passt sie nicht für alle", LIGHTR, RED, 22, 700, outl=RED), tout=a(1, 0.0))
    # Punkte erscheinen mit dem zweiten Satz
    tz = [a(1, 0.1 + 0.07 * k) for k in range(10)]
    alle_punkte(f, t, tz)
    def klassen(d, dy):
        for k, (txt, col) in enumerate((("Lernen", BLUE), ("Sport", RED))):
            x = RX + k * 190
            d.ellipse((x, 148 + dy, x + 26, 174 + dy), fill=col)
            TB(d, x + 38, 161 + dy, txt, F(26, 700), DARK, 130, "lm", "Legende")
    E(f, t, a(1, 0.1), klassen)
    E(f, t, a(1, pos(1, 1, "Das sind")), lambda d, dy: tag(d, RX, 220 + dy, RW, 56, "Trainingsdaten: eingeordnete Beispiele", LIGHTK, DARK, 26, 700, outl=LINE))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, RX, 310 + dy, RW, 56, "Merkmale: Tempo und Lautstärke", LIGHTB, BLUE, 26, 700, outl=BLUE))
    E(f, t, a(2, pos(1, 2, "Lernen oder")), lambda d, dy: tag(d, RX, 390 + dy, RW, 56, "Klasse: Lernen oder Sport", LIGHTR, RED, 26, 700, outl=RED))
    E(f, t, a(2, pos(1, 2, "So finden")), lambda d, dy: tag(d, RX, 480 + dy, RW, 92, "KI findet Muster in Beispielen", RED, WHITE, 32))


# ---------------------------------------------------------------- 2 Nächster Nachbar
def sc2(f, t, ct):
    a = lambda k, fr=0.0: AT[2](ct, k, fr)
    kopf(f, t, "Der nächste Nachbar")
    E(f, t, 0.0, feld)
    alle_punkte(f, t, [0.0] * 10)
    RX, RW = 690, 530
    E(f, t, a(0, pos(2, 0, "das Tempo")), lambda d, dy: (tag(d, RX, 140 + dy, 240, 48, "Tempo: nach rechts", LIGHTK, DARK, 24, 700, outl=LINE), tag(d, RX + 250, 140 + dy, 280, 48, "Lautstärke: nach oben", LIGHTK, DARK, 24, 700, outl=LINE)))
    E(f, t, a(1, 0.0), lambda d, dy: neu(d, dy, 7, 6))
    E(f, t, a(1, 0.0), lambda d, dy: tag(d, RX, 220 + dy, RW, 56, "neues Lied: Tempo 7, Lautstärke 6", LIGHTA, AMB, 26, 700, outl=AMB))
    E(f, t, a(1, pos(2, 1, "Es bekommt")), lambda d, dy: tag(d, RX, 296 + dy, RW, 56, "Klasse des nächsten Beispiels", LIGHTK, DARK, 26, 700, outl=LINE))
    # Dreieck 3, 4, 5
    TX, TY, U = 760, 560, 40
    def dreieck(d, dy):
        imbild(380, 600, "Dreieck")
        p0, p1, p2 = (TX, TY + dy), (TX + 3 * U, TY + dy), (TX + 3 * U, TY - 4 * U + dy)
        d.polygon([p0, p1, p2], fill=LIGHTK, outline=DARK)
        d.line((p0, p1), fill=BLUE, width=5); d.line((p1, p2), fill=GREEN, width=5); d.line((p0, p2), fill=RED, width=5)
        TB(d, (p0[0] + p1[0]) / 2, p0[1] + 26, "3 nach rechts", F(22, 700), BLUE, 160, "mm", "Dreieck")
        TB(d, p1[0] + 16, (p1[1] + p2[1]) / 2, "4 nach oben", F(22, 700), GREEN, 160, "lm", "Dreieck")
        TB(d, p0[0] + 20, (p0[1] + p2[1]) / 2 - 40, "Abstand 5", F(26, 700), RED, 150, "lm", "Dreieck")
    E(f, t, a(2, pos(2, 2, "Liegen zwei")), dreieck, tout=a(3, 0.0))
    E(f, t, a(2, pos(2, 2, "Nächster heißt")), lambda d, dy: tag(d, RX, 366 + dy, RW, 0 + 44, "kleinster Abstand: die Luftlinie", LIGHTR, RED, 24, 700, outl=RED), tout=a(3, 0.0))
    E(f, t, a(3, 0.0), lambda d, dy: (punkt(d, dy, 9, hl=GREEN), verbinde(d, dy, 7, 6, 9, RED, 5), neu(d, dy, 7, 6)))
    E(f, t, a(3, 0.0), lambda d, dy: zahl_an(d, dy, 7, 6, 9, "0,91", RED, (66, 4)))
    E(f, t, a(3, pos(2, 3, "Der Vorschlag")), lambda d, dy: tag(d, RX, 440 + dy, RW, 76, "Vorschlag: Sport", RED, WHITE, 40))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, RX, 366 + dy, RW, 44, "nächstes Beispiel: Nr 9, Abstand 0,91", LIGHTK, DARK, 24, 700, outl=LINE))


# ---------------------------------------------------------------- 3 Falsches Beispiel und drei Nachbarn
def sc3(f, t, ct):
    a = lambda k, fr=0.0: AT[3](ct, k, fr)
    kopf(f, t, "Die Daten bestimmen das Ergebnis")
    E(f, t, 0.0, feld)
    t_hl = a(0, pos(3, 0, "Beispiel zehn"))
    for k in range(10):
        E(f, t, 0.0, lambda d, dy, k=k: punkt(d, dy, k + 1, hl=(AMB if k == 9 and t >= t_hl else None)))
    RX, RW = 690, 530
    E(f, t, t_hl, lambda d, dy: tag(d, RX, 140 + dy, RW, 76, "Nr 10: langsames Lied bei Sport, ein Tippfehler", LIGHTA, AMB, 24, 700, outl=AMB))
    E(f, t, a(1, 0.0), lambda d, dy: neu(d, dy, 3, 6))
    E(f, t, a(1, pos(3, 1, "Der nächste Nachbar")), lambda d, dy: (verbinde(d, dy, 3, 6, 10, DARK, 5), neu(d, dy, 3, 6), zahl_an(d, dy, 3, 6, 10, "0,41", DARK, (0, -44))), tout=a(2, 0.0))
    E(f, t, a(1, pos(3, 1, "Der Vorschlag")), lambda d, dy: tag(d, RX, 240 + dy, RW, 56, "1 Nachbar: Sport, falsch", LIGHTR, RED, 28, 700, outl=RED), tout=None)
    # drei Nachbarn
    E(f, t, a(2, 0.0), lambda d, dy: [verbinde(d, dy, 3, 6, nr, DARK, 4) for nr in (10, 1, 4)] + [neu(d, dy, 3, 6)])
    E(f, t, a(2, pos(3, 2, "Besser")), lambda d, dy: (zahl_an(d, dy, 3, 6, 1, "2,41", DARK, (0, 30)), zahl_an(d, dy, 3, 6, 4, "2,80", DARK, (-20, -34))))
    stim = [("Nr 10", "Sport", RED, LIGHTR, a(2, pos(3, 2, "Sport,"))), ("Nr 1", "Lernen", BLUE, LIGHTB, a(2, pos(3, 2, "Lernen,"))),
            ("Nr 4", "Lernen", BLUE, LIGHTB, a(2, pos(3, 2, "Lernen. Das")))]
    for k, (nm, kl, col, fill, tin) in enumerate(stim):
        E(f, t, tin, lambda d, dy, k=k, nm=nm, kl=kl, col=col, fill=fill: chip(d, RX + k * 180, 330 + dy, 170, 56, f"{nm}: {kl}", fill, col, 22, outl=col))
    E(f, t, a(2, pos(3, 2, "Das ergibt")), lambda d, dy: tag(d, RX, 406 + dy, RW, 64, "3 Nachbarn: Lernen", GREEN, WHITE, 36))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, RX, 500 + dy, RW, 76, "echt: viel mehr Beispiele, viele Merkmale", LIGHTK, DARK, 26, 700, outl=LINE))


# ---------------------------------------------------------------- Sätze zeichnen
def satzzeile(d, x, y, satz, size=26, hl=None, col=DARK):
    """Zeichnet einen Satz Wort fuer Wort. hl: {Wortindex: Farbe} markiert einzelne Woerter."""
    fnt = F(size, 600); cx = x
    for i, w in enumerate(satz.split()):
        wd = fnt.getlength(w) + 18
        c = (hl or {}).get(i)
        if c: d.rounded_rectangle((cx - 6, y - 20, cx + wd - 12, y + 20), 8, fill=c[0], outline=c[1], width=2)
        TB(d, cx, y, w, fnt, c[1] if c else col, wd, "lm", "Satz"); cx += wd
    return cx


# ---------------------------------------------------------------- 4 Das nächste Wort, Zählung nach ist
def sc4(f, t, ct):
    a = lambda k, fr=0.0: AT[4](ct, k, fr)
    kopf(f, t, "Das nächste Wort")
    y0, rh = 150, 58
    for k, s in enumerate(SAETZE):
        tin = a(1, 0.1 + 0.1 * k)
        E(f, t, tin, lambda d, dy, k=k, s=s: (imbild(y0 + k * rh - 20, y0 + k * rh + 20, "Satz"),
                                              d.rounded_rectangle((60, y0 + k * rh - 24 + dy, 700, y0 + k * rh + 24 + dy), 10, fill=WHITE, outline=LINE, width=2),
                                              satzzeile(d, 80, y0 + k * rh + dy, s, 28, hl=(HL4[k] if t >= a(2, 0.0) else None))))
    E(f, t, a(0, 0.3), lambda d, dy: tag(d, 740, 140 + dy, 480, 48, "ausgedachte Sätze, ein Wort je Schritt", LIGHTK, DARK, 22, 700, outl=LINE))
    E(f, t, a(1, pos(4, 1, "schaut nur")), lambda d, dy: tag(d, 740, 206 + dy, 480, 48, "schaut nur auf das letzte Wort", LIGHTA, AMB, 24, 700, outl=AMB))
    # Balken
    def balken(d, dy):
        imbild(290, 560, "Balken")
        TB(d, 740, 290 + dy, "Was folgt auf ist?", F(28, 700), DARK, 480, "lm", "Balken")
        for k, (wort, col, fill) in enumerate((("die", GREEN, LIGHTG), ("eine", RED, LIGHTR))):
            y = 330 + k * 80
            TB(d, 740, y + 30 + dy, wort, F(28, 700), col, 90, "lm", "Balken")
            for j in range(FOLGE["ist"][wort]):
                d.rounded_rectangle((850 + j * 70, y + dy, 850 + j * 70 + 60, y + 60 + dy), 10, fill=fill, outline=col, width=3)
            TB(d, 1090, y + 30 + dy, "3 von 6", F(28, 700), col, 130, "lm", "Balken")
    E(f, t, a(2, pos(4, 2, "Auf ist")), balken)
    E(f, t, a(2, pos(4, 2, "Das sind")), lambda d, dy: tag(d, 740, 500 + dy, 480, 48, "3 von 6 gleich 50 Prozent", LIGHTK, DARK, 26, 700, outl=LINE))
    E(f, t, a(2, pos(4, 2, "Wahrscheinlichkeit")), lambda d, dy: tag(d, 740, 574 + dy, 480, 64, "Wahrscheinlichkeit = Anzahl durch Summe", RED, WHITE, 23))


HL4 = [{1: (LIGHTB, BLUE), 2: (LIGHTG, GREEN)}, {1: (LIGHTB, BLUE), 2: (LIGHTG, GREEN)}, {1: (LIGHTB, BLUE), 2: (LIGHTG, GREEN)},
       {1: (LIGHTB, BLUE), 2: (LIGHTR, RED)}, {1: (LIGHTB, BLUE), 2: (LIGHTR, RED)}, {1: (LIGHTB, BLUE), 2: (LIGHTR, RED)}]
assert all(SAETZE[k].split()[1] == "ist" for k in range(6)) and [SAETZE[k].split()[2] for k in range(6)] == ["die"] * 3 + ["eine"] * 3


# ---------------------------------------------------------------- 5 Halluzination
def sc5(f, t, ct):
    a = lambda k, fr=0.0: AT[5](ct, k, fr)
    kopf(f, t, "Wahrscheinlich ist nicht wahr")
    def von(d, dy):
        imbild(130, 300, "von")
        TB(d, 60, 140 + dy, "Was folgt auf von?", F(28, 700), DARK, 400, "lm", "von")
        for k, land in enumerate(("Frankreich", "Deutschland", "Italien")):
            x = 60 + k * 400
            d.rounded_rectangle((x, 180 + dy, x + 370, 244 + dy), 12, fill=LIGHTK, outline=LINE, width=2)
            TB(d, x + 20, 212 + dy, land, F(28, 700), DARK, 200, "lm", "von")
            TB(d, x + 350, 212 + dy, "1 von 3", F(26, 700), GREY, 130, "rm", "von")
    E(f, t, a(0, 0.0), von)
    ziel = "Rom ist die Hauptstadt von Deutschland ."
    def gezogen(d, dy):
        imbild(290, 380, "gezogen")
        card(d, 60, 290 + dy, 1160, 76, stripe=False)
        satzzeile(d, 90, 328 + dy, ziel, 32, hl={5: (LIGHTR, RED)})
    E(f, t, a(1, pos(5, 1, "So kann")), gezogen)
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 800, 304 + dy, 400, 48, "stimmt nicht", RED, WHITE, 26))
    E(f, t, a(2, pos(5, 2, "Das nennt")), lambda d, dy: tag(d, 60, 384 + dy, 560, 48, "Halluzination: flüssig, aber falsch", LIGHTR, RED, 24, 700, outl=RED))
    E(f, t, a(2, pos(5, 2, "Das Modell wählt")), lambda d, dy: tag(d, 640, 384 + dy, 580, 48, "wahrscheinlich gewählt, nicht geprüft", LIGHTA, AMB, 24, 700, outl=AMB))
    # vier Saetze ab Rom
    sorte = ["Rom ist die Hauptstadt von Italien .", "Rom ist die Hauptstadt von Frankreich .", "Rom ist die Hauptstadt von Deutschland .", "Rom ist eine große Stadt ."]
    anteil = {s: p for p, s in ROM}
    BR = {"Rom ist eine große Stadt .": "1 von 2"}
    for k, s in enumerate(sorte):
        y = 470 + k * 52; wahr = s in WAHR
        tin = a(3, pos(5, 3, "Ab Rom") + 0.05 * k)
        E(f, t, tin, lambda d, dy, y=y, s=s, wahr=wahr: (satzzeile(d, 60, y + dy, s, 26),
                                                           chip(d, 760, y - 20 + dy, 130, 40, BR.get(s, "1 von 6"), LIGHTK, DARK, 22, outl=LINE),
                                                           chip(d, 910, y - 20 + dy, 190, 40, "stimmt" if wahr else "stimmt nicht", LIGHTG if wahr else LIGHTR, GREEN if wahr else RED, 22, outl=GREEN if wahr else RED)))
    E(f, t, a(3, pos(5, 3, "Zwei sind")), lambda d, dy: tag(d, 1110, 470 + dy, 110, 92, "1/3", RED, WHITE, 40))


# ---------------------------------------------------------------- 6 Merke dir
def sc6(f, t, ct):
    a = lambda k, fr=0.0: AT[6](ct, k, fr)
    kopf(f, t, "Was das für dich heißt")
    E(f, t, 0.2, lambda d, dy: tag(d, 60, 200 + dy, 1160, 100, "Wahrscheinlich ist nicht wahr", RED, WHITE, 52))
    E(f, t, 1.0, lambda d, dy: tag(d, 60, 340 + dy, 1160, 64, "Sprachmodelle formulieren gut und können sich irren", LIGHTA, AMB, 34, 700, outl=AMB))
    E(f, t, a(0, pos(6, 0, "Was ein")), lambda d, dy: tag(d, 60, 440 + dy, 1160, 64, "Was ein Sprachmodell sagt, prüfst du selbst", LIGHTG, GREEN, 34, 700, outl=GREEN))


SCENES = {1: sc1, 2: sc2, 3: sc3, 4: sc4, 5: sc5, 6: sc6}
assert len(SRC) == len(SCENES) == 6


def poster(path):
    f = Frame()
    def fn(d, dy):
        d.rectangle((0, 0, 24, H), fill=RED)
        T2(d, 90, 110, "Termin 12 · Informatik", F(34, 600), GREY)
        T2(d, 90, 160, "Beispiele", F(96, 700), DARK)
        T2(d, 90, 270, "sind die Regel", F(70, 700), DARK)
        T2(d, 90, 380, "Nächster Nachbar und das nächste Wort", F(34, 400), GREY)
        tag(d, 90, 600, 480, 70, "Wahrscheinlich ist nicht wahr", RED, WHITE, 28)
        T2(d, 1220, 694, LABEL, F(16, 400), GREY, "ra")
        bx, by, s = 700, 150, 46
        d.rectangle((bx, by, bx + 10 * s, by + 10 * s), fill=WHITE, outline=LINE, width=2)
        for t_, l_, c in LIEDER:
            x, y = bx + t_ * s, by + 10 * s - l_ * s
            d.ellipse((x - 11, y - 11, x + 11, y + 11), fill=BLUE if c == "L" else RED, outline=WHITE, width=2)
    f.el(1, fn); f.img.save(path)


if __name__ == "__main__":
    dispatch(HERE, SRC, SECS, SCENES, LABEL, poster, NAME)
