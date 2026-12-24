"""Termin 11, Video 2: Text durchgehen und verschieben (for zeichen in text, ord und chr, verschiebe, entschlüsseln).
Aufruf: python render.py [text|zeiten|scan|probe [Ordner]|stills t1 t2 ..]
Vertonung (tts) sowie full und mux startet nur der Orchestrator.
Jeder gezeigte Code wird hier ausgeführt und die gezeigte Ausgabe per assert geprüft."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "v01-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v02-common"))
from b02 import *
from texte import SRC

NAME = "v11-geheim-python"; LABEL = "DHBW · Informatik · Termin 11 · Text durchgehen und verschieben"
SECS = make_secs(SRC)
AT = {i: zeiten(SECS, i) for i in range(1, len(SECS) + 1)}

# ---------------------------------------------------------------- Fachwerte (nachgerechnet)
CODE1 = ['text = "ABC"', 'neu = ""', "for zeichen in text:", "    neu = neu + zeichen + zeichen", "print(neu)"]
OUT1 = run(NL.join(CODE1)); assert OUT1 == ["AABBCC"], OUT1
RUNDEN = []
neu_ = ""
for z_ in "ABC":
    neu_ = neu_ + z_ + z_; RUNDEN.append((z_, neu_))
assert RUNDEN == [("A", "AA"), ("B", "AABB"), ("C", "AABBCC")] and RUNDEN[-1][1] == OUT1[0]

CODE2 = ['print(ord("A"))', 'print(ord("Z"))', "print(chr(66))", 'print(chr(ord("A") + 1))']
OUT2 = run(NL.join(CODE2)); assert OUT2 == ["65", "90", "B", "B"], OUT2

FUNKTION = ["def verschiebe(zeichen, schluessel):", "    nummer = ord(zeichen) - 65", "    neu = (nummer + schluessel) % 26", "    return chr(neu + 65)"]
CODE3 = FUNKTION + ["", 'print(verschiebe("Z", 3))']
OUT3 = run(NL.join(CODE3)); assert OUT3 == ["C"], OUT3
assert ord("Z") == 90 and 90 - 65 == 25 and 25 + 3 == 28 and 28 % 26 == 2 and 2 + 65 == 67 and chr(67) == "C"


def programm(text, k):
    return FUNKTION + ["", f'text = "{text}"', 'neu = ""', "for zeichen in text:", '    if zeichen == " ":', '        neu = neu + " "',
                       "    else:", f"        neu = neu + verschiebe(zeichen, {k})", "print(neu)"]


CODE4 = programm("GUT GEMACHT", 7)
OUT4 = run(NL.join(CODE4)); assert OUT4 == ["NBA NLTHJOA"], OUT4
CODE5 = programm("NBA NLTHJOA", -7)
OUT5 = run(NL.join(CODE5)); assert OUT5 == ["GUT GEMACHT"], OUT5
assert [i for i, (x, y) in enumerate(zip(CODE4, CODE5)) if x != y] == [5, 11]
assert ord("A") - 65 - 7 == -7 and -7 % 26 == 19 and chr(19 + 65) == "T"
assert chr((ord("N") - 65 - 7) % 26 + 65) == "G"


def pos(i, k, snip, after=None):
    """Anteil (0..1) im Satz k der Szene i, an dem der Sprechtext `snip` beginnt (zeichenproportional, leicht vorgezogen)."""
    s = SECS[i - 1][k][1]; st = s.find(after) if after else 0
    j = s.find(snip, max(st, 0)); assert j >= 0, f"Sprechtext enthaelt nicht: {snip!r}"
    return max(0.0, j / len(s) - 0.02)


def kachel(d, x, y, w, h, txt, size, col=DARK, fill=WHITE, outl=LINE, wd=2, what="Kachel"):
    imbild(y, y + h, what)
    d.rounded_rectangle((x, y, x + w, y + h), 10, fill=fill, outline=outl, width=wd)
    TB(d, x + w / 2, y + h / 2, txt, M(size, True), col, w - 8, "mm", what)


def ausgabe(d, x, y, w, zeilen, zeiten_, t, size=30, lh=46, title="Ausgabe"):
    lauf_panel(d, x, y, w, [(tm, z, None, None) for z, tm in zip(zeilen, zeiten_)], t, size, lh, title)


# ---------------------------------------------------------------- 1 Zeichen für Zeichen
def sc1(f, t, ct):
    a = lambda k, fr=0.0: AT[1](ct, k, fr)
    kopf(f, t, "Was zeigt dieses Programm?")
    x, y, w, size, lh = 60, 116, 680, 30, 52
    aktiv = aktuell(t, [(a(1, 0.0), {2}), (a(2, 0.0), {1}), (a(2, pos(1, 2, "Das Plus")), {3}), (a(3, 0.0), {3}), (a(4, 0.0), {4})])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE1, t, size, lh, aktiv=aktiv))
    E(f, t, a(1, 0.0), lambda d, dy: (TB(d, 830, 130 + dy, "zeichen", F(28, 700), GREY, 150, "mm", "Spalte"), TB(d, 1090, 130 + dy, "neu", F(28, 700), GREY, 200, "mm", "Spalte")))
    zt_z = [a(1, pos(1, 1, "Erst das")), a(1, pos(1, 1, "dann das Be")), a(1, pos(1, 1, "dann das Ce"))]
    zt_n = [a(3, 0.0), a(3, pos(1, 3, "Nach der zweiten")), a(4, 0.0)]
    E(f, t, a(2, 0.0), lambda d, dy: (TB(d, 760, 165 + dy, "Start", F(22, 600), GREY, 60, "lm", "Start"), kachel(d, 960, 150 + dy, 260, 36, '""', 24, GREY)))
    for k, (z, n) in enumerate(RUNDEN):
        yy = 204 + k * 90
        E(f, t, zt_z[k], lambda d, dy, yy=yy, z=z: kachel(d, 790, yy + dy, 80, 70, z, 42, BLUE, LIGHTB, BLUE, 3))
        E(f, t, zt_n[k], lambda d, dy, yy=yy, n=n: (pfeil(d, 884, yy + 35 + dy, 944, yy + 35 + dy, GREY, 5, 15), kachel(d, 960, yy + dy, 260, 70, n, 42, DARK, WHITE, LINE, 3)))
    E(f, t, a(4, 0.0), lambda d, dy: ausgabe(d, 60, 464 + dy, 680, OUT1, [a(4, 0.2)], t))
    E(f, t, a(2, pos(1, 2, "Das Plus")), lambda d, dy: tag(d, 60, 608 + dy, 680, 64, "+ hängt hinten an", RED, WHITE, 36))


# ---------------------------------------------------------------- 2 ord und chr
def sc2(f, t, ct):
    a = lambda k, fr=0.0: AT[2](ct, k, fr)
    kopf(f, t, "Zeichen und Zahl: ord und chr")
    x, y, w, size, lh = 60, 116, 680, 30, 52
    aktiv = aktuell(t, [(a(1, 0.0), {0}), (a(1, pos(2, 1, "beim Zett")), {1}), (a(2, 0.0), {2}), (a(3, 0.0), {3})])
    E(f, t, a(0, pos(2, 0, "Dafür")), lambda d, dy: code_lauf(d, x, y + dy, w, CODE2, t, size, lh, aktiv=aktiv))
    zt = [a(1, 0.3), a(1, pos(2, 1, "beim Zett")), a(2, pos(2, 2, "Aus")), a(3, pos(2, 3, "Du bekommst"))]
    E(f, t, a(1, 0.0), lambda d, dy: ausgabe(d, 60, 412 + dy, 680, OUT2, zt, t, 30, 46))
    # A und 65 mit beiden Richtungen
    E(f, t, a(0, pos(2, 0, "zwei")), lambda d, dy: (kachel(d, 800, 250 + dy, 120, 120, "A", 72, BLUE, LIGHTB, BLUE, 3), kachel(d, 1090, 250 + dy, 120, 120, "65", 60, DARK)))
    E(f, t, a(1, 0.0), lambda d, dy: (pfeil(d, 932, 278 + dy, 1078, 278 + dy, GREEN, 7, 22), TB(d, 1005, 248 + dy, "ord", M(36, True), GREEN, 130, "mm", "ord")))
    E(f, t, a(2, 0.0), lambda d, dy: (pfeil(d, 1078, 342 + dy, 932, 342 + dy, RED, 7, 22), TB(d, 1005, 378 + dy, "chr", M(36, True), RED, 130, "mm", "chr")))
    E(f, t, a(1, 0.2), lambda d, dy: tag(d, 800, 140 + dy, 420, 56, "ord: Zeichen zu Zahl", LIGHTG, GREEN, 30, 700, outl=GREEN))
    E(f, t, a(2, 0.2), lambda d, dy: tag(d, 800, 440 + dy, 420, 56, "chr: Zahl zu Zeichen", LIGHTR, RED, 30, 700, outl=RED))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 800, 540 + dy, 420, 56, "A, plus 1, ergibt B", DARK, WHITE, 30))


# ---------------------------------------------------------------- 3 Die Funktion verschiebe
def sc3(f, t, ct):
    a = lambda k, fr=0.0: AT[3](ct, k, fr)
    kopf(f, t, "Die Funktion verschiebe")
    x, y, w, size, lh = 60, 116, 720, 28, 48
    aktiv = aktuell(t, [(a(0, 0.0), {0}), (a(1, 0.0), {1}), (a(2, 0.0), {2}), (a(3, 0.0), {3}), (a(4, 0.0), {5})])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, x, y + dy, w, CODE3, t, size, lh, aktiv=aktiv))
    schritte = [("ord(\"Z\")", "90", a(1, pos(3, 1, "Die erste"))), ("90 - 65", "25", a(1, pos(3, 1, "Das Zett"))), ("25 + 3", "28", a(2, 0.2)),
                ("28 % 26", "2", a(2, pos(3, 2, "nimmt den Rest"))), ("2 + 65", "67", a(3, 0.0)), ("chr(67)", "C", a(3, pos(3, 3, "ist das")))]
    E(f, t, a(0, pos(3, 0, "Wir testen")), lambda d, dy: tag(d, 830, 112 + dy, 390, 52, "Test: Z, Schlüssel 3", LIGHTB, BLUE, 28, 700, outl=BLUE))
    for k, (links, rechts, tm) in enumerate(schritte):
        yy = 180 + k * 70
        def zeile(d, dy, yy=yy, links=links, rechts=rechts, k=k):
            d.rounded_rectangle((830, yy + dy, 1220, yy + 58 + dy), 10, fill=WHITE, outline=LINE, width=2)
            TB(d, 854, yy + 29 + dy, links, M(30), DARK, 190, "lm", "Rechnung")
            pfeil(d, 1054, yy + 29 + dy, 1104, yy + 29 + dy, GREY, 4, 13)
            TB(d, 1160, yy + 29 + dy, rechts, M(36, True), RED if k == 5 else BLUE, 90, "mm", "Ergebnis")
        E(f, t, tm, zeile)
    E(f, t, a(1, pos(3, 1, "zählt das")), lambda d, dy: tag(d, 60, 498 + dy, 720, 52, "minus 65: das Alphabet zählt von 0 bis 25", LIGHTK, DARK, 28, 700, outl=LINE))
    E(f, t, a(2, pos(3, 2, "nimmt den Rest")), lambda d, dy: tag(d, 60, 562 + dy, 720, 52, "% 26: Rest beim Teilen durch 26", LIGHTA, AMB, 28, 700, outl=AMB))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 60, 626 + dy, 720, 52, "plus 65: zurück zum Zeichencode", LIGHTK, DARK, 28, 700, outl=LINE))
    E(f, t, a(4, 0.0), lambda d, dy: tag(d, 830, 610 + dy, 390, 60, "Z wird C", RED, WHITE, 36))


# ---------------------------------------------------------------- 4 und 5 Das ganze Programm
PX, PY, PW, PSIZE, PLH = 60, 108, 720, 24, 36


def sc4(f, t, ct):
    a = lambda k, fr=0.0: AT[4](ct, k, fr)
    kopf(f, t, "Der ganze Text")
    aktiv = aktuell(t, [(a(0, 0.0), {5, 6, 7}), (a(1, 0.0), {8, 9}), (a(1, pos(4, 1, "Sonst")), {10, 11}), (a(2, 0.0), {8}), (a(3, 0.0), {11}), (a(4, 0.0), {12})])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, PX, PY + dy, PW, CODE4, t, PSIZE, PLH, aktiv=aktiv))
    E(f, t, a(0, 0.3), lambda d, dy: tag(d, 830, 130 + dy, 390, 56, "neu startet leer", LIGHTK, DARK, 30, 700, outl=LINE))
    E(f, t, a(1, 0.2), lambda d, dy: tag(d, 830, 210 + dy, 390, 56, "Leerzeichen: so lassen", LIGHTG, GREEN, 30, 700, outl=GREEN))
    E(f, t, a(1, pos(4, 1, "Sonst")), lambda d, dy: tag(d, 830, 290 + dy, 390, 56, "sonst: verschieben", LIGHTB, BLUE, 30, 700, outl=BLUE))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 830, 370 + dy, 390, 56, "verschiebe kann nur A bis Z", LIGHTA, AMB, 26, 700, outl=AMB))
    E(f, t, a(4, 0.0), lambda d, dy: ausgabe(d, 830, 460 + dy, 390, OUT4, [a(4, 0.2)], t, 36))
    E(f, t, a(5, 0.0), lambda d, dy: tag(d, 830, 590 + dy, 390, 64, "wie im ersten Video", RED, WHITE, 34))


def sc5(f, t, ct):
    a = lambda k, fr=0.0: AT[5](ct, k, fr)
    kopf(f, t, "Und zurück: minus 7")
    aktiv = aktuell(t, [(a(0, 0.0), {11}), (a(2, 0.0), {5, 11}), (a(3, 0.0), {12})])
    E(f, t, 0.0, lambda d, dy: code_lauf(d, PX, PY + dy, PW, CODE5, t, PSIZE, PLH, aktiv=aktiv))
    g = lambda dy: CodeGeo(PX, PY + dy, PW, PSIZE, PLH, len(CODE5))
    E(f, t, a(0, pos(5, 0, "minus sieben")), lambda d, dy: code_markiere(d, g(dy), 11, *spalte(CODE5[11], "-7"), RED, 4))
    E(f, t, a(2, pos(5, 2, "Nur der Text")), lambda d, dy: code_markiere(d, g(dy), 5, *spalte(CODE5[5], '"NBA NLTHJOA"'), RED, 4))
    E(f, t, a(1, 0.0), lambda d, dy: TB(d, 1025, 130 + dy, "Beispiel: das A", F(30, 700), GREY, 390, "mm", "Beispiel"))
    zeilen = [('ord("A") - 65', "0", a(1, 0.0)), ("0 - 7", "-7", a(1, pos(5, 1, "entsteht"))), ("-7 % 26", "19", a(1, pos(5, 1, "macht"))), ("chr(19 + 65)", "T", a(1, pos(5, 1, "das ist")))]
    for k, (links, rechts, tm) in enumerate(zeilen):
        yy = 160 + k * 72
        def zeile(d, dy, yy=yy, links=links, rechts=rechts, k=k):
            d.rounded_rectangle((830, yy + dy, 1220, yy + 60 + dy), 10, fill=WHITE, outline=LINE, width=2)
            TB(d, 850, yy + 30 + dy, links, M(28), DARK, 220, "lm", "Rechnung")
            pfeil(d, 1076, yy + 30 + dy, 1116, yy + 30 + dy, GREY, 4, 13)
            TB(d, 1166, yy + 30 + dy, rechts, M(34, True), RED if k == 3 else BLUE, 90, "mm", "Ergebnis")
        E(f, t, tm, zeile)
    E(f, t, a(3, 0.0), lambda d, dy: ausgabe(d, 830, 468 + dy, 390, OUT5, [a(3, 0.3)], t, 36))
    E(f, t, a(4, 0.0), lambda d, dy: tag(d, 830, 600 + dy, 390, 64, "nur A bis Z, ohne Umlaute", RED, WHITE, 28))


SCENES = {1: sc1, 2: sc2, 3: sc3, 4: sc4, 5: sc5}
assert len(SRC) == len(SCENES) == 5


def poster(path):
    f = Frame()
    def fn(d, dy):
        d.rectangle((0, 0, 24, H), fill=RED)
        T2(d, 90, 110, "Termin 11 · Informatik", F(34, 600), GREY)
        T2(d, 90, 160, "Text durchgehen", F(72, 700), DARK)
        T2(d, 90, 250, "und verschieben", F(72, 700), DARK)
        for k, wort in enumerate(("for", "ord", "chr", "% 26")):
            chip(d, 90 + k * 140, 390, 128, 70, wort, BOX, CODE_K, 32, outl=BOX, mono=True)
        code_n(d, 680, 150, 540, FUNKTION, [1, 2, 3, 4], [-1] * 4, 0, 22, 44)
        T2(d, 1220, 694, LABEL, F(16, 400), GREY, "ra")
    f.el(1, fn); f.img.save(path)


if __name__ == "__main__":
    dispatch(HERE, SRC, SECS, SCENES, LABEL, poster, NAME)
