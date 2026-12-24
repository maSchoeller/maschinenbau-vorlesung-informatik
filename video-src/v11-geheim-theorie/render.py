"""Termin 11, Video 1: Geheimbotschaften (Zeichen als Zahlen, Verschieben, Knacken, Schlüssel).
Aufruf: python render.py [text|zeiten|scan|probe [Ordner]|stills t1 t2 ..]
Vertonung (tts) sowie full und mux startet nur der Orchestrator."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "v01-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v02-common"))
from b02 import *
from texte import SRC

NAME = "v11-geheim-theorie"; LABEL = "DHBW · Informatik · Termin 11 · Geheimbotschaften"
SECS = make_secs(SRC)
AT = {i: zeiten(SECS, i) for i in range(1, len(SECS) + 1)}

# ---------------------------------------------------------------- Fachwerte (nachgerechnet)
ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
assert [ord(c) for c in ABC] == list(range(65, 91))


def schiebe(text, k):
    return "".join(c if c == " " else ABC[(ABC.index(c) + k) % 26] for c in text)


KLAR, SCHLUESSEL = "GUT GEMACHT", 7
GEHEIM = schiebe(KLAR, SCHLUESSEL)
assert GEHEIM == "NBA NLTHJOA"
UNTEN = schiebe(ABC, SCHLUESSEL)
assert UNTEN[ABC.index("G")] == "N" and UNTEN[ABC.index("U")] == "B"
assert [ABC[(ABC.index("U") + k) % 26] for k in range(1, 8)] == list("VWXYZAB")
VERSUCHE = [(k, schiebe(GEHEIM, -k)) for k in (1, 2, 3, 7)]
assert VERSUCHE[-1] == (7, KLAR) and len(range(1, 26)) == 25
assert ABC.index("L") - ABC.index("E") == 7
# Ein eigener Schlüssel je Buchstabe: derselbe Geheimtext passt zu jedem Wort mit drei Buchstaben
ZUF = (3, 19, 8)
GEHEIM3 = "".join(ABC[(ABC.index(c) + k) % 26] for c, k in zip("GUT", ZUF))
assert GEHEIM3 == "JNB"
def keys(wort): return tuple((ABC.index(g) - ABC.index(c)) % 26 for g, c in zip(GEHEIM3, wort))
DREI = [(keys(w), w) for w in ("GUT", "ROT", "WEG")]
assert DREI[0][0] == ZUF
assert 2 ** 5 == 32


def pos(i, k, snip, after=None):
    """Anteil (0..1) im Satz k der Szene i, an dem der Sprechtext `snip` beginnt (zeichenproportional, leicht vorgezogen)."""
    s = SECS[i - 1][k][1]; st = s.find(after) if after else 0
    j = s.find(snip, max(st, 0)); assert j >= 0, f"Sprechtext enthaelt nicht: {snip!r}"
    return max(0.0, j / len(s) - 0.02)


def feld(d, x, y, w, h, txt, size, col=DARK, fill=WHITE, outl=LINE, wd=2, what="Feld"):
    imbild(y, y + h, what)
    d.rounded_rectangle((x, y, x + w, y + h), 8, fill=fill, outline=outl, width=wd)
    TB(d, x + w / 2, y + h / 2, txt, M(size, True), col, w - 4, "mm", what)


def wortkaesten(d, x, y, text, cw, ch, size, col, fill, outl, gap=8):
    for k, c in enumerate(text):
        if c != " ":
            feld(d, x + k * (cw + gap), y, cw, ch, c, size, col, fill, outl, 3, "Wort")


# ---------------------------------------------------------------- 1 Das Rätsel
def sc1(f, t, ct):
    a = lambda k, fr=0.0: AT[1](ct, k, fr)
    kopf(f, t, "Ein Rätsel")
    cw, gap = 90, 10; x0 = (1280 - (11 * cw + 10 * gap)) / 2
    E(f, t, a(0, pos(1, 0, "Auf dem")), lambda d, dy: wortkaesten(d, x0, 190 + dy, GEHEIM, cw, 120, 72, RED, LIGHTR, RED, gap))
    E(f, t, a(1, 0.0), lambda d, dy: TB(d, 640, 380 + dy, "Kannst du das lesen?", F(52, 700), DARK, 900, "mm", "Frage"))
    E(f, t, a(1, pos(1, 1, "Jemand")), lambda d, dy: tag(d, 240, 440 + dy, 800, 60, "verschlüsselt = absichtlich unlesbar gemacht", LIGHTK, DARK, 32, 700, outl=LINE))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 240, 520 + dy, 800, 60, "Dein Handy verschlüsselt ständig, nur viel stärker", LIGHTB, BLUE, 30, 700, outl=BLUE))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 240, 600 + dy, 800, 64, "Am Ende liest du sie selbst", RED, WHITE, 38))


# ---------------------------------------------------------------- 2 Zeichen sind Zahlen
def sc2(f, t, ct):
    a = lambda k, fr=0.0: AT[2](ct, k, fr)
    kopf(f, t, "Zeichen sind Zahlen")
    cw, ch, gap = 82, 130, 7; x0 = (1280 - (13 * cw + 12 * gap)) / 2
    markiert = [(0, a(1, 0.05)), (1, a(1, pos(2, 1, "das Be"))), (2, a(1, pos(2, 1, "das Ce"))), (25, a(1, pos(2, 1, "Zett")))]

    def kachel(d, dy, k, rot):
        x = x0 + (k % 13) * (cw + gap); y = 180 + (k // 13) * (ch + 24) + dy
        imbild(y, y + ch, "Kachel")
        d.rounded_rectangle((x, y, x + cw, y + ch), 10, fill=LIGHTR if rot else WHITE, outline=RED if rot else LINE, width=4 if rot else 2)
        TB(d, x + cw / 2, y + 46, ABC[k], F(54, 700), RED if rot else DARK, cw - 8, "mm", "Buchstabe")
        TB(d, x + cw / 2, y + 100, str(65 + k), F(36, 600), RED if rot else BLUE, cw - 8, "mm", "Zahl")

    E(f, t, a(0, 0.3), lambda d, dy: [kachel(d, dy, k, False) for k in range(26)])
    for k, tm in markiert:
        E(f, t, tm, lambda d, dy, k=k: kachel(d, dy, k, True))
    E(f, t, a(0, pos(2, 0, "Für den")), lambda d, dy: tag(d, 200, 108 + dy, 880, 52, "Für den Rechner ist jedes Zeichen eine Zahl", LIGHTK, DARK, 30, 700, outl=LINE))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 120, 500 + dy, 1040, 56, "heute nur große Buchstaben A bis Z, ohne Umlaute", LIGHTA, AMB, 30, 700, outl=AMB))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 120, 590 + dy, 1040, 70, "Mit Buchstaben kann man rechnen", RED, WHITE, 40))


# ---------------------------------------------------------------- 3 Verschieben
CW3, X3 = 41, 186

def reihe(d, y, buchstaben, hell, rot):
    for k, c in enumerate(buchstaben):
        an = k in rot
        feld(d, X3 + k * (CW3 + 0.5), y, CW3, 70, c, 32, RED if an else DARK, LIGHTR if an else hell, RED if an else LINE, 4 if an else 2, "Alphabet")


def sc3(f, t, ct):
    a = lambda k, fr=0.0: AT[3](ct, k, fr)
    kopf(f, t, "Verschieben um einen Schlüssel")
    g, u = ABC.index("G"), ABC.index("U")
    tg = a(1, pos(3, 1, "Aus Ge")); tu = a(2, pos(3, 2, "Aus U"))
    rot = set(); rot |= {g} if t >= tg else set(); rot |= {u} if t >= tu else set()
    E(f, t, a(0, pos(3, 0, "Oben")), lambda d, dy: (TB(d, 40, 165 + dy, "Klartext", F(28, 700), DARK, 140, "lm", "Zeile"), reihe(d, 130 + dy, ABC, WHITE, rot)))
    E(f, t, a(0, pos(3, 0, "darunter")), lambda d, dy: (TB(d, 40, 255 + dy, "geheim", F(28, 700), BLUE, 140, "lm", "Zeile"), reihe(d, 220 + dy, UNTEN, LIGHTB, rot)))
    E(f, t, a(1, 0.0), lambda d, dy: tag(d, 186, 320 + dy, 420, 56, "Schlüssel: 7 Plätze weiter", RED, WHITE, 32))
    E(f, t, tg, lambda d, dy: tag(d, 640, 320 + dy, 300, 56, "G wird N", LIGHTR, RED, 34, 700, outl=RED))
    # Umlauf: sieben Schritte ab U
    E(f, t, a(2, pos(3, 2, "Nach dem")), lambda d, dy: TB(d, 186, 420 + dy, "Nach dem Z geht es bei A weiter:", F(32, 700), DARK, 600, "lm", "Umlauf"))
    schritte = "UVWXYZAB"
    for k, c in enumerate(schritte):
        tk = a(2, pos(3, 2, "Nach dem")) + k * 0.3
        x = 186 + k * 112
        def box(d, dy, k=k, c=c, x=x):
            ende = k in (0, 7)
            feld(d, x, 450 + dy, 70, 70, c, 40, RED if ende else DARK, LIGHTR if ende else WHITE, RED if ende else LINE, 4 if ende else 2, "Schritt")
            if k:
                pfeil(d, x - 38, 485 + dy, x - 4, 485 + dy, GREY, 4, 12)
                TB(d, x + 35, 540 + dy, str(k), F(24, 700), GREY, 70, "mm", "Zähler")
        E(f, t, tk, box)
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 186, 580 + dy, 420, 52, "Leerzeichen bleiben stehen", LIGHTK, DARK, 28, 700, outl=LINE))
    E(f, t, a(4, 0.0), lambda d, dy: tag(d, 626, 580 + dy, 450, 52, "zurück: 7 Plätze rückwärts", LIGHTG, GREEN, 28, 700, outl=GREEN))
    E(f, t, a(4, pos(3, 4, "Das Verfahren")), lambda d, dy: tag(d, 186, 640 + dy, 890, 44, "Name: Cäsar-Verschlüsselung", DARK, WHITE, 28))


# ---------------------------------------------------------------- 4 Knacken
def sc4(f, t, ct):
    a = lambda k, fr=0.0: AT[4](ct, k, fr)
    kopf(f, t, "Knacken ohne Schlüssel")
    E(f, t, a(0, pos(4, 0, "Es gibt")), lambda d, dy: tag(d, 60, 112 + dy, 560, 52, "nur 25 Schlüssel zum Probieren", LIGHTK, DARK, 30, 700, outl=LINE))
    zeit = [a(2, pos(4, 2, "eins")), a(2, pos(4, 2, "zwei")), a(2, pos(4, 2, "drei")), a(2, pos(4, 2, "sieben"))]
    for n, ((k, txt), tm) in enumerate(zip(VERSUCHE, zeit)):
        y = 182 + n * 84 + (24 if n == 3 else 0)
        def zeile(d, dy, k=k, txt=txt, y=y):
            ok = k == SCHLUESSEL
            imbild(y, y + 70, "Versuch")
            d.rounded_rectangle((60, y + dy, 620, y + 70 + dy), 12, fill=LIGHTG if ok else WHITE, outline=GREEN if ok else LINE, width=4 if ok else 2)
            TB(d, 82, y + 35 + dy, f"Schlüssel {k}", F(30, 700), GREEN if ok else GREY, 180, "lm", "Schlüssel")
            TB(d, 290, y + 35 + dy, txt, M(38, True), GREEN if ok else DARK, 310, "lm", "Versuchstext")
        E(f, t, tm, zeile)
    E(f, t, zeit[2] + 0.6, lambda d, dy: TB(d, 340, 438 + dy, "4, 5, 6 …", F(30, 700), GREY, 300, "mm", "Auslassung"))
    E(f, t, a(2, pos(4, 2, "Damit")), lambda d, dy: tag(d, 60, 560 + dy, 560, 60, "geknackt", GREEN, WHITE, 36))
    E(f, t, a(1, pos(4, 1, "Ein Rechner")), lambda d, dy: TB(d, 340, 650 + dy, "Rechner: unter 1 Sekunde", F(28, 600), GREY, 560, "mm", "Dauer"))
    # häufigster Buchstabe
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 680, 112 + dy, 540, 52, "schlauer: Buchstaben zählen", LIGHTB, BLUE, 30, 700, outl=BLUE))
    E(f, t, a(3, pos(4, 3, "das E")), lambda d, dy: (TB(d, 750, 200 + dy, "deutsch, meist", F(26, 700), GREY, 200, "mm", "E"), feld(d, 700, 230 + dy, 100, 100, "E", 66, DARK, WHITE, DARK, 3)))
    E(f, t, a(4, pos(4, 4, "das Ell")), lambda d, dy: (TB(d, 1120, 200 + dy, "geheim, meist", F(26, 700), GREY, 200, "mm", "L"), feld(d, 1070, 230 + dy, 100, 100, "L", 66, RED, LIGHTR, RED, 3)))
    E(f, t, a(4, pos(4, 4, "Von E")), lambda d, dy: (pfeil(d, 820, 280 + dy, 1055, 280 + dy, RED, 7, 24), TB(d, 935, 244 + dy, "7 Plätze", F(32, 700), RED, 200, "mm", "Abstand"),
                                       tag(d, 680, 380 + dy, 540, 60, "also wohl Schlüssel 7", RED, WHITE, 34)))
    E(f, t, a(4, pos(4, 4, "Bei kurzen")), lambda d, dy: tag(d, 680, 480 + dy, 540, 60, "kurze Texte können täuschen", LIGHTA, AMB, 30, 700, outl=AMB))


# ---------------------------------------------------------------- 5 Ein guter Schlüssel
def sc5(f, t, ct):
    a = lambda k, fr=0.0: AT[5](ct, k, fr)
    kopf(f, t, "Ein guter Schlüssel")
    E(f, t, a(0, pos(5, 0, "Jeder")), lambda d, dy: tag(d, 60, 106 + dy, 620, 44, "jeder Buchstabe: eigene Verschiebung", LIGHTK, DARK, 26, 700, outl=LINE))
    regeln = [("zufällig", a(1, pos(5, 1, "zufällig"))), ("so lang wie die Nachricht", a(1, pos(5, 1, "so lang"))), ("nur einmal benutzt", a(1, pos(5, 1, "nur einmal")))]
    for k, (txt, tm) in enumerate(regeln):
        E(f, t, tm, lambda d, dy, k=k, txt=txt: tag(d, 760, 164 + k * 66 + dy, 460, 54, txt, GREEN, WHITE, 30))
    E(f, t, a(2, 0.0), lambda d, dy: (TB(d, 60, 198 + dy, "geheim", F(28, 700), RED, 130, "lm", "geheim"), wortkaesten(d, 200, 166 + dy, GEHEIM3, 64, 64, 40, RED, LIGHTR, RED)))
    E(f, t, a(3, 0.0), lambda d, dy: (TB(d, 462, 250 + dy, "Schlüssel", F(24, 700), GREY, 200, "mm", "Spalte"), TB(d, 632, 250 + dy, "Wort", F(24, 700), GREY, 100, "mm", "Spalte")))
    zt = [a(2, pos(5, 2, "um drei")), a(3, pos(5, 3, "gut")), a(3, pos(5, 3, "rot")), a(3, pos(5, 3, "Weg"))]
    E(f, t, zt[0], lambda d, dy: TB(d, 232, 250 + dy, "3     19     8", F(24, 700), GREY, 260, "mm", "Verschiebungen"), tout=zt[1])
    for k, (ks, w) in enumerate(DREI):
        y = 270 + k * 66
        def zeile(d, dy, ks=ks, w=w, y=y):
            d.rounded_rectangle((340, y + dy, 700, y + 56 + dy), 10, fill=WHITE, outline=LINE, width=2)
            TB(d, 462, y + 28 + dy, "  ".join(str(v) for v in ks), M(30, True), BLUE, 220, "mm", "Schlüssel")
            TB(d, 632, y + 28 + dy, w, M(36, True), DARK, 110, "mm", "Wort")
        E(f, t, zt[k + 1], zeile)
    E(f, t, a(3, pos(5, 3, "Probieren")), lambda d, dy: tag(d, 760, 370 + dy, 460, 54, "Probieren hilft nicht mehr", RED, WHITE, 30))
    E(f, t, a(4, 0.0), lambda d, dy: tag(d, 60, 486 + dy, 1160, 56, "XOR aus Termin 6: Schlüssel mit nur 5 Bit = 32 Möglichkeiten, zu wenig", LIGHTA, AMB, 30, 700, outl=AMB))
    E(f, t, a(5, 0.0), lambda d, dy: (d.rounded_rectangle((60, 570 + dy, 1220, 670 + dy), 16, fill=LIGHTB, outline=BLUE, width=3),
                                      TB(d, 640, 620 + dy, "Offen: Wie kommt der Schlüssel zum Empfänger?", F(40, 700), BLUE, 1120, "mm", "Frage")))


SCENES = {1: sc1, 2: sc2, 3: sc3, 4: sc4, 5: sc5}
assert len(SRC) == len(SCENES) == 5


def poster(path):
    f = Frame()
    def fn(d, dy):
        d.rectangle((0, 0, 24, H), fill=RED)
        T2(d, 90, 110, "Termin 11 · Informatik", F(34, 600), GREY)
        T2(d, 90, 160, "Geheimbotschaften", F(96, 700), DARK)
        T2(d, 90, 290, "Verschieben, knacken, Schlüssel", F(40, 400), GREY)
        wortkaesten(d, 90, 390, GEHEIM, 90, 110, 66, RED, LIGHTR, RED, 8)
        tag(d, 90, 580, 560, 70, "Kannst du das lesen?", RED, WHITE, 34)
        T2(d, 1220, 694, LABEL, F(16, 400), GREY, "ra")
    f.el(1, fn)
    f.img.save(path)


if __name__ == "__main__":
    dispatch(HERE, SRC, SECS, SCENES, LABEL, poster, NAME)
