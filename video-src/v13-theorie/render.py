"""Termin 13, Video 1: Wem glaubst du? (Testdaten mit 8, 5 und 7 Treffern, das Verfahren antwortet immer, Ergebnis prüfen mit punkte[3], Tutor der App).
Aufruf: python render.py [text|zeiten|scan|probe [Ordner]|stills t1 t2 ..]
Vertonung (tts) sowie full und mux startet nur der Orchestrator.
Die Daten sind ausgedacht und nur schematisch gezeichnet; die Treffer 8, 5, 7 stehen im Zuschnitt (briefing/termin-13-zuschnitt.md, Abschnitt D)."""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "v01-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v02-common"))
from b02 import *
from texte import SRC

NAME = "v13-theorie"; LABEL = "DHBW · Informatik · Termin 13 · Wem glaubst du?"
SECS = make_secs(SRC)
AT = {i: zeiten(SECS, i) for i in range(1, len(SECS) + 1)}

# ---------------------------------------------------------------- Fachwerte (nachgerechnet)
TREFFER = [8, 5, 7]; TESTLIEDER = 8
assert all(0 <= n <= TESTLIEDER for n in TREFFER)
punkte = [7, 3, 9, 4]
assert punkte[3] == 4 and punkte.index(9) == 2          # das dritte Element ist 9, punkte[3] ist das vierte Element
assert run("punkte = [7, 3, 9, 4]\nprint(punkte[3])") == ["4"]
# schematische Beispiele fuer das Feld (Tempo, Lautstaerke von 0 bis 10; ausgedacht): keines liegt in der Naehe von (10, 0)
BSP = [(2, 2, 0), (3, 1, 0), (1, 3, 0), (4, 4, 0), (2, 6, 0), (5, 6, 0), (3, 8, 0), (6, 7, 0), (7, 8, 1), (8, 6, 1)]
FERN = (10, 0)
assert min(math.hypot(x - FERN[0], y - FERN[1]) for x, y, _ in BSP) > 4


def pos(i, k, snip, after=None):
    """Anteil (0..1) im Satz k der Szene i, an dem der Sprechtext `snip` beginnt (zeichenproportional, leicht vorgezogen)."""
    s = SECS[i - 1][k][1]; st = s.find(after) if after else 0
    j = s.find(snip, max(st, 0)); assert j >= 0, f"Sprechtext enthaelt nicht: {snip!r}"
    return max(0.0, j / len(s) - 0.02)


def feldchen(d, x, y, w, h, pts, lern=BLUE, sport=GREEN, r=7, extra=None):
    """Kleines Feld mit Punkten (Tempo nach rechts, Lautstaerke nach oben, 0 bis 10). pts: (tempo, laut, klasse 0 oder 1)."""
    imbild(y, y + h, "Feld")
    d.rounded_rectangle((x, y, x + w, y + h), 10, fill=WHITE, outline=LINE, width=2)
    px = lambda tv: x + 14 + tv / 10 * (w - 28)
    py = lambda lv: y + h - 14 - lv / 10 * (h - 28)
    for tv, lv, k in pts:
        c = lern if k == 0 else sport
        d.ellipse((px(tv) - r, py(lv) - r, px(tv) + r, py(lv) + r), fill=c)
    if extra:
        tv, lv, col = extra
        d.polygon([(px(tv), py(lv) - r - 4), (px(tv) + r + 4, py(lv)), (px(tv), py(lv) + r + 4), (px(tv) - r - 4, py(lv))], fill=col)
    return px, py


# ---------------------------------------------------------------- 1 Testdaten
def sc1(f, t, ct):
    a = lambda k, fr=0.0: AT[1](ct, k, fr)
    kopf(f, t, "Testdaten: Wie gut ist das Verfahren?")
    felder = [[(2, 2, 0), (3, 3, 0), (7, 8, 1), (8, 7, 1), (4, 5, 0), (6, 6, 1)],
              [(2, 2, 0), (3, 3, 0), (4, 4, 0), (3, 6, 0), (5, 5, 0), (2, 5, 0), (6, 3, 0), (7, 8, 1), (4, 7, 0)],
              [(2, 3, 0), (3, 2, 0), (7, 8, 1), (8, 7, 1), (6, 6, 1), (5, 4, 0), (7, 5, 1), (4, 6, 1)]]
    namen = ["Datensatz 1", "Datensatz 2", "Datensatz 3"]
    tin = a(1, 0.0)
    for k in range(3):
        x = 60 + k * 400
        E(f, t, a(1, 0.1 + 0.08 * k), lambda d, dy, x=x, k=k: (feldchen(d, x, 170 + dy, 360, 220, felder[k]), TB(d, x + 180, 150 + dy, namen[k], F(26, 700), DARK, 340, "mm", "Datensatzname")))
        bw = TREFFER[k] / TESTLIEDER * 360
        col = (GREEN, RED, AMB)[k]; fill = (LIGHTG, LIGHTR, LIGHTA)[k]
        E(f, t, a(1, pos(1, 1, ("ersten", "zweiten", "dritten")[k])), lambda d, dy, x=x, bw=bw, col=col, fill=fill, k=k: (
            imbild(420, 520, "Treffer"),
            d.rounded_rectangle((x, 430 + dy, x + 360, 470 + dy), 10, fill=WHITE, outline=LINE, width=2),
            d.rounded_rectangle((x, 430 + dy, x + bw, 470 + dy), 10, fill=fill, outline=col, width=3),
            TB(d, x + 180, 500 + dy, f"{TREFFER[k]} von {TESTLIEDER} richtig", F(30, 700), col, 350, "mm", "Treffer")))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, 60, 570 + dy, 1160, 64, "Die Beispiele bestimmen das Ergebnis mit", RED, WHITE, 38))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 60, 640 + dy, 1160, 44, "mehr hilft nur: ganzes Feld, richtig eingeordnet", LIGHTK, DARK, 26, 700, outl=LINE))


# ---------------------------------------------------------------- 2 Das Verfahren antwortet immer
def sc2(f, t, ct):
    a = lambda k, fr=0.0: AT[2](ct, k, fr)
    kopf(f, t, "Das Verfahren antwortet immer")
    FX, FY, FW, FH = 60, 130, 560, 420
    t_l = a(0, pos(2, 0, "In seiner"))
    E(f, t, 0.1, lambda d, dy: (feldchen(d, FX, FY + dy, FW, FH, BSP), TB(d, FX + FW - 8, FY + FH + 22 + dy, "ausgedachte Daten: Tempo nach rechts, Lautstärke nach oben", F(20, 600), GREY, 560, "rm", "Hinweis")), tout=t_l)
    E(f, t, t_l, lambda d, dy: (feldchen_lied(d, dy), TB(d, FX + FW - 8, FY + FH + 22 + dy, "ausgedachte Daten: Tempo nach rechts, Lautstärke nach oben", F(20, 600), GREY, 560, "rm", "Hinweis")))
    X2 = 660
    E(f, t, a(1, 0.0), lambda d, dy: (imbild(160, 300, "Antwort"), d.rounded_rectangle((X2, 160 + dy, 1220, 300 + dy), 16, fill=WHITE, outline=RED, width=3),
                                       TB(d, X2 + 28, 200 + dy, "Antwort des Verfahrens", F(24, 600), GREY, 500, "lm", "Antwortkopf"),
                                       TB(d, X2 + 28, 255 + dy, "Lernen", F(56, 700), RED, 500, "lm", "Antwort")))
    E(f, t, a(1, pos(2, 1, "keine Warnung")), lambda d, dy: tag(d, X2, 330 + dy, 560, 56, "keine Warnung, keine Sicherheit", LIGHTK, DARK, 26, 700, outl=LINE))
    E(f, t, a(2, 0.0), lambda d, dy: tag(d, X2, 410 + dy, 560, 56, "stimmt es hier? Das weiß niemand", LIGHTA, AMB, 26, 700, outl=AMB))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 60, 600 + dy, 1160, 64, "Sicher klingen heißt nicht: es stimmt", RED, WHITE, 36))


def feldchen_lied(d, dy):
    FX, FY, FW, FH = 60, 130, 560, 420
    px, py = feldchen(d, FX, FY + dy, FW, FH, BSP, extra=(FERN[0], FERN[1], RED))
    TB(d, px(FERN[0]) - 20, py(FERN[1]) - 40 + dy, "Tempo 10, Lautstärke 0", F(22, 700), RED, 260, "rm", "Lied")


# ---------------------------------------------------------------- 3 Ergebnis pruefen
def sc3(f, t, ct):
    a = lambda k, fr=0.0: AT[3](ct, k, fr)
    kopf(f, t, "Ergebnis prüfen: stimmt die Antwort?")
    E(f, t, a(0, 0.0), lambda d, dy: (imbild(120, 330, "Frage"), d.rounded_rectangle((60, 120 + dy, 760, 330 + dy), 16, fill=WHITE, outline=LINE, width=2),
                                       TB(d, 90, 150 + dy, "Frage an die KI", F(22, 600), GREY, 400, "lm", "Fragekopf"),
                                       TB(d, 90, 195 + dy, "punkte = [7, 3, 9, 4]", M(30), DARK, 640, "lm", "Fragecode"),
                                       TB(d, 90, 240 + dy, "Welcher Wert steht in punkte[3]?", F(30, 700), DARK, 640, "lm", "Frage"),
                                       TB(d, 90, 290 + dy, "Antwort: das dritte Element, also 9", F(28, 700), RED, 640, "lm", "Antwort")))
    E(f, t, a(2, 0.0), lambda d, dy: (d.line((90, 292 + dy, 526, 292 + dy), fill=RED, width=5)))
    E(f, t, a(1, pos(3, 1, "Führe")), lambda d, dy: code_lauf(d, 800, 120 + dy, 420, ["print(punkte[3])"], t, 26, 46, times=[a(1, pos(3, 1, "Führe"))], aktiv=None))
    E(f, t, a(2, 0.0), lambda d, dy: lauf_panel(d, 800, 250 + dy, 420, [(a(2, 0.15), "4", None, None)], t, 30, 46, "Ausgabe"))
    E(f, t, a(2, pos(3, 2, "Der Index")), lambda d, dy: tag(d, 60, 360 + dy, 700, 56, "Index beginnt bei 0: punkte[3] ist das vierte", LIGHTR, RED, 26, 700, outl=RED))
    wege = [("1", "selbst ausführen", BLUE, LIGHTB), ("2", "Grenzfall probieren", GREEN, LIGHTG), ("3", "nachrechnen, Quelle", AMB, LIGHTA)]
    tw = [a(3, pos(3, 3, "erste")), a(3, pos(3, 3, "zweite")), a(3, pos(3, 3, "dritte"))]
    for k, (nr, txt, col, fill) in enumerate(wege):
        x = 60 + k * 400
        E(f, t, tw[k], lambda d, dy, x=x, nr=nr, txt=txt, col=col, fill=fill: (imbild(470, 600, "Weg"),
              d.rounded_rectangle((x, 470 + dy, x + 360, 600 + dy), 16, fill=fill, outline=col, width=3), num_circle(d, x + 44, 535 + dy, 24, nr, col),
              TB(d, x + 84, 535 + dy, txt, F(24, 700), DARK, 280, "lm", "Weg")))


# ---------------------------------------------------------------- 4 Tutor
def sc4(f, t, ct):
    a = lambda k, fr=0.0: AT[4](ct, k, fr)
    kopf(f, t, "Der Tutor der App")
    E(f, t, a(0, 0.0), lambda d, dy: tag(d, 60, 124 + dy, 1160, 56, "Sprachmodell: Hinweise statt fertiger Lösungen, kann sich irren", LIGHTK, DARK, 28, 700, outl=LINE))
    schritte = [("1", "erst selbst versuchen", BLUE, LIGHTB), ("2", "fragen: warum?", GREEN, LIGHTG), ("3", "mit eigenem Beispiel ausführen", AMB, LIGHTA)]
    ts = [a(1, pos(4, 1, "Erst")), a(1, pos(4, 1, "Dann fragen")), a(1, pos(4, 1, "Dann die Antwort"))]
    for k, (nr, txt, col, fill) in enumerate(schritte):
        y = 210 + k * 96
        E(f, t, ts[k], lambda d, dy, y=y, nr=nr, txt=txt, col=col, fill=fill: (imbild(y, y + 80, "Schritt"),
              d.rounded_rectangle((60, y + dy, 640, y + 80 + dy), 16, fill=fill, outline=col, width=3), num_circle(d, 108, y + 40 + dy, 24, nr, col),
              TB(d, 150, y + 40 + dy, txt, F(28, 700), DARK, 470, "lm", "Schritt")))
    E(f, t, a(2, 0.0), lambda d, dy: (imbild(210, 400, "Kasten"), d.rounded_rectangle((690, 210 + dy, 1220, 400 + dy), 16, fill=LIGHTR, outline=RED, width=3),
                                       TB(d, 720, 250 + dy, "Nicht in die Anfrage:", F(28, 700), RED, 480, "lm", "Kastenkopf"),
                                       TB(d, 720, 305 + dy, "Passwörter", F(30, 700), DARK, 480, "lm", "Kasten1"),
                                       TB(d, 720, 355 + dy, "persönliche Daten", F(30, 700), DARK, 480, "lm", "Kasten2")))
    E(f, t, a(2, pos(4, 2, "Die Fragen")), lambda d, dy: tag(d, 690, 430 + dy, 530, 52, "geht an einen Anbieter in den USA", LIGHTK, DARK, 24, 700, outl=LINE))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 60, 560 + dy, 1160, 64, "Nur kopierter Code fehlt dir in der Klausur", RED, WHITE, 38))


SCENES = {1: sc1, 2: sc2, 3: sc3, 4: sc4}
assert len(SRC) == len(SCENES) == 4


def poster(path):
    f = Frame()
    def fn(d, dy):
        d.rectangle((0, 0, 24, H), fill=RED)
        T2(d, 90, 110, "Termin 13 · Informatik", F(34, 600), GREY)
        T2(d, 90, 160, "Wem", F(96, 700), DARK)
        T2(d, 90, 270, "glaubst du?", F(96, 700), DARK)
        T2(d, 90, 400, "KI prüfen mit dem, was du kannst", F(38, 400), GREY)
        tag(d, 90, 600, 420, 70, "klingt sicher, stimmt nicht", RED, WHITE, 30)
        feldchen(d, 720, 150, 480, 320, BSP, extra=(FERN[0], FERN[1], RED))
        T2(d, 1220, 694, LABEL, F(16, 400), GREY, "ra")
    f.el(1, fn)
    f.img.save(path)


if __name__ == "__main__":
    dispatch(HERE, SRC, SECS, SCENES, LABEL, poster, NAME)
