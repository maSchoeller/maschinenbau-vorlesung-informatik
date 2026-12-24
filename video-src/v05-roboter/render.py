"""Termin 05, Video „Roboter im Lager“: vor, links, rechts, nimm, ablegen; fünfmal vor() und for; vor() vor einem Regal.
Aufruf: python render.py [text|zeiten|scan|probe [Ordner]|stills t1 t2 ..]
Vertonung (tts) sowie full und mux startet nur der Orchestrator.
Jede Fahrt rechnet das echte Modul site/assets/py/roboter.py; Positionen und Meldung sind per assert geprüft."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "v01-common"))
sys.path.insert(0, os.path.join(HERE, "..", "v02-common"))
sys.path.insert(0, os.path.join(HERE, "..", "..", "site", "assets", "py"))
from b02 import *
from PIL import Image, ImageDraw
import roboter
from texte import SRC

NAME = "v05-roboter"; LABEL = "DHBW · Informatik · Termin 05 · Roboter im Lager"
SECS = make_secs(SRC)
AT = {i: zeiten(SECS, i) for i in range(1, len(SECS) + 1)}

# ---------------------------------------------------------------- Fahrten mit dem echten Modul
def fahre(welt, code):
    """Führt code im Lager welt aus. Gibt Welt, Schritte (mit Endstand), Meldung (oder None) zurück."""
    roboter._neu(welt)
    ns = {k: getattr(roboter, k) for k in roboter.__all__}
    meldung = None
    src = NL.join(z for z in code if not z.startswith("from roboter"))
    try:
        exec(compile(src, "<programm>", "exec"), ns)
    except roboter.RoboterFehler as e:
        meldung = f"{type(e).__name__}: {e}"
    l = roboter._lage
    w = l.welt
    z = dict(s=w.start[0], y=w.start[1], winkel=(w.start[2] - 1) * 90, pakete=set(w.pakete), traegt=False, schritt=None)
    stand = [z]
    for e in l.spur:
        n = dict(z, s=e["s"], y=e["y"], schritt=e)
        if e["a"] == "links": n["winkel"] -= 90
        elif e["a"] == "rechts": n["winkel"] += 90
        elif e["a"] == "nimm": n["pakete"] = z["pakete"] - {(e["s"], e["y"])}; n["traegt"] = True
        elif e["a"] == "ablegen": n["pakete"] = z["pakete"] | {(e["s"], e["y"])}; n["traegt"] = False
        stand.append(n); z = n
    return dict(welt=w, stand=stand, meldung=meldung, blick=l.blick, ort=(l.spalte, l.zeile), pakete=set(l.pakete))


WELT_A = "########\n#..##..#\n#.Z....#\n#>P..#.#\n########"
CODE_A = ["from roboter import *", "", "vor()", "nimm()", "links()", "vor()", "rechts()", "ablegen()"]
A = fahre(WELT_A, CODE_A)
assert A["meldung"] is None and [s["schritt"]["a"] for s in A["stand"][1:]] == ["vor", "nimm", "links", "vor", "rechts", "ablegen"]
assert A["ort"] == (3, 3) and A["pakete"] == {(3, 3)} == A["welt"].ziele

WELT_B = "#######\n#>....#\n#.....#\n#.....#\n#######"
CODE_B = ["vor()", "vor()", "rechts()", "vor()"]
B = fahre(WELT_B, CODE_B)
FELDER = {"A": (4, 4), "B": (4, 3), "C": (5, 2)}       # A: rechts() faehrt mit; C: rechts() uebersehen
assert B["meldung"] is None and B["ort"] == FELDER["B"]
assert fahre(WELT_B, ["vor()", "vor()", "vor()"])["ort"] == FELDER["C"]
assert fahre(WELT_B, ["vor()", "vor()", "rechts()", "vor()", "vor()"])["ort"] == FELDER["A"]

WELT_C = "#######\n>.....#\n#######"
CODE_5 = ["vor()"] * 5
CODE_FOR = ["for i in range(5):", "    vor()"]
C5 = fahre(WELT_C, CODE_5); CF = fahre(WELT_C, CODE_FOR)
assert C5["meldung"] is None and CF["meldung"] is None and C5["ort"] == CF["ort"] == (6, 2)
assert [(s["s"], s["y"]) for s in C5["stand"]] == [(s["s"], s["y"]) for s in CF["stand"]] == [(k, 2) for k in range(1, 7)]

CODE_6 = ["for i in range(6):", "    vor()"]
F6 = fahre(WELT_C, CODE_6)
assert F6["meldung"] == "RoboterFehler: Vor dem Roboter steht ein Regal (Spalte 7, Zeile 2)."
assert F6["ort"] == (6, 2) and len(F6["stand"]) == 7 and F6["stand"][-1]["schritt"]["a"] == "fehler"
assert F6["stand"][-1]["schritt"]["z"] == 2 and (F6["stand"][-1]["schritt"]["hs"], F6["stand"][-1]["schritt"]["hy"]) == (7, 2)
assert F6["meldung"] in SRC[4][2]

# ---------------------------------------------------------------- Lager zeichnen (Farben und Formen wie site/assets/css/roboter.css)
KARTON = (201, 154, 91); BAND = (138, 98, 50); HOLZ = (122, 130, 143); KISTE = (169, 176, 186)
RUMPF = (51, 63, 79); GLAS = (159, 180, 200); ZIEL = (29, 78, 137); BODEN = (247, 248, 250); GITTER = (210, 214, 222)


def mitte(geo, s, y):
    x0, y0, c = geo
    return x0 + (s - 0.5) * c, y0 + (y - 0.5) * c


def paket(d, cx, cy, c):
    k = c / 100
    kasten = (cx - 27 * k, cy - 27 * k, cx + 27 * k, cy + 27 * k)
    d.rounded_rectangle(kasten, 5, fill=KARTON)
    d.rectangle((cx - 7 * k, cy - 27 * k, cx + 7 * k, cy + 27 * k), fill=BAND)
    d.rounded_rectangle(kasten, 5, outline=BAND, width=max(2, int(4 * k)))


def lager(d, geo, welt, pakete, dy=0, spur=()):
    x0, y0, c = geo; y0 += dy; k = c / 100; B, H_ = welt.spalten * c, welt.zeilen * c
    imbild(y0 - 8, y0 + H_ + 8, "Lager"); assert x0 - 8 >= 24 and x0 + B + 8 <= 1256, "Lager zu breit"
    d.rounded_rectangle((x0 - 7, y0 - 7, x0 + B + 7, y0 + H_ + 7), 14, fill=BODEN, outline=HOLZ, width=4)
    for i in range(1, welt.spalten): d.line((x0 + i * c, y0, x0 + i * c, y0 + H_), fill=GITTER, width=2)
    for i in range(1, welt.zeilen): d.line((x0, y0 + i * c, x0 + B, y0 + i * c), fill=GITTER, width=2)
    for s, y in welt.ziele:
        x, yy = x0 + (s - 1) * c, y0 + (y - 1) * c; voll = (s, y) in pakete
        ecken = [(x + 8 * k, yy + 8 * k), (x + 92 * k, yy + 8 * k), (x + 92 * k, yy + 92 * k), (x + 8 * k, yy + 92 * k)]
        if voll: d.rectangle((*ecken[0], *ecken[2]), outline=GREEN, width=max(3, int(6 * k)))
        else:
            gestrichelt(d, ecken, ZIEL, max(3, int(6 * k)), 14, 9)
            d.line([(x + 36 * k, yy + 36 * k), (x + 64 * k, yy + 36 * k), (x + 36 * k, yy + 64 * k), (x + 64 * k, yy + 64 * k)],
                   fill=ZIEL, width=max(3, int(7 * k)), joint="curve")
    for s, y in welt.regale:
        x, yy = x0 + (s - 1) * c, y0 + (y - 1) * c
        d.rounded_rectangle((x + 6 * k, yy + 6 * k, x + 94 * k, yy + 94 * k), 6, fill=HOLZ)
        for by in (36, 66): d.line((x + 10 * k, yy + by * k, x + 90 * k, yy + by * k), fill=WHITE, width=max(2, int(4 * k)))
        for i, (kx, ky, kw) in enumerate([(16, 14, 24), (48, 14, 30), (20, 44, 34), (62, 44, 20), (30, 74, 22), (58, 74, 28)]):
            d.rounded_rectangle((x + kx * k, yy + ky * k, x + (kx + kw) * k, yy + (ky + 17) * k), 3, fill=KISTE)
    for a, b in zip(spur, spur[1:]):
        (ax, ay), (bx, by) = mitte((x0, y0, c), *a), mitte((x0, y0, c), *b)
        for i in range(6):
            px, py = lerp(ax, bx, i / 6), lerp(ay, by, i / 6)
            d.ellipse((px - 3, py - 3, px + 3, py + 3), fill=GREY)
    for s, y in pakete:
        paket(d, *mitte((x0, y0, c), s, y), c)


_fig = {}
def figur(f, cx, cy, c, winkel, traegt, alpha):
    """Das Lagerfahrzeug aus roboter.js: Gabel und Augen vorn, rote Leuchte hinten; 0 Grad schaut nach rechts."""
    U, S = 136, 4
    if traegt not in _fig:
        im = Image.new("RGBA", (U * S, U * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        def R(x, y, w, h, r, fill, outline=None, wd=0):
            d.rounded_rectangle(((x + U / 2) * S, (y + U / 2) * S, (x + w + U / 2) * S, (y + h + U / 2) * S), r * S, fill=fill, outline=outline, width=wd * S)
        def K(x, y, r, fill): d.ellipse(((x - r + U / 2) * S, (y - r + U / 2) * S, (x + r + U / 2) * S, (y + r + U / 2) * S), fill=fill)
        for y in (-35, 23):
            for x in (-34, -2): R(x, y, 22, 12, 4, DARK)
        for y in (-19, 11): R(18, y, 26, 8, 3, HOLZ)
        R(-40, -28, 62, 56, 16, RUMPF, WHITE, 3)
        R(-10, -19, 25, 38, 9, GLAS)
        for y in (-9, 9): K(6, y, 5, WHITE)
        K(-27, 0, 7, RED)
        if traegt:
            R(20, -18, 30, 36, 4, KARTON); R(20, -5, 30, 10, 0, BAND); R(20, -18, 30, 36, 4, None, BAND, 4)
        _fig[traegt] = im
    size = int(round(U * c / 100))
    spr = _fig[traegt].rotate(-winkel, resample=Image.BICUBIC).resize((size, size), Image.LANCZOS)
    a = clamp(alpha * f.master)
    if a <= 0.004: return
    maske = spr.getchannel("A").point(lambda v: int(v * a))
    f.img.paste(spr, (int(round(cx - size / 2)), int(round(cy - size / 2))), maske)


def buehne(f, t, geo, fahrt, zeiten_, t_in=0.0, dauer=0.55):
    """Lager und Roboter. zeiten_[i] = Beginn von Schritt i+1. Gibt die Zahl der begonnenen Schritte zurück."""
    stand = fahrt["stand"]
    assert len(zeiten_) <= len(stand) - 1
    n = sum(1 for z in zeiten_ if t >= z)
    neu = stand[n]; alt = stand[n - 1] if n else neu
    k = ap(t, zeiten_[n - 1], dauer) if n else 1.0
    pakete = neu["pakete"] if k > 0.5 else alt["pakete"]
    traegt = neu["traegt"] if k > 0.5 else alt["traegt"]
    spur = [(s["s"], s["y"]) for s in stand[:n + 1]]
    if k < 1: spur = spur[:-1]
    E(f, t, t_in, lambda d, dy: lager(d, geo, fahrt["welt"], pakete, dy, spur))
    c = geo[2]
    ax, ay = mitte(geo, alt["s"], alt["y"]); bx, by = mitte(geo, neu["s"], neu["y"])
    cx, cy = lerp(ax, bx, k), lerp(ay, by, k)
    e = neu["schritt"]
    if e and e["a"] == "fehler":
        x, y = geo[0] + (e["hs"] - 1) * c, geo[1] + (e["hy"] - 1) * c
        E(f, t, zeiten_[n - 1], lambda d, dy: d.rectangle((x + 3, y + 3, x + c - 3, y + c - 3), outline=RED, width=8))
        r = (t - zeiten_[n - 1]) / 0.45
        if 0 <= r <= 1: cx += 0.16 * c * math.sin(math.pi * r)      # stoesst an (Blick nach Osten)
    figur(f, cx, cy + dyf(t, t_in), c, lerp(alt["winkel"], neu["winkel"], k), traegt, show(t, t_in))
    return n


def meldebox(d, x, y, w, txt, size=26):
    imbild(y, y + 78, "Meldung")
    d.rounded_rectangle((x, y, x + w, y + 78), 14, fill=BOX2)
    TB(d, x + 24, y + 39, txt, M(size), CODE_R, w - 48, "lm", "Meldung")


# ---------------------------------------------------------------- 1 Das Lager
def sc1(f, t, ct):
    a = lambda k, fr=0.0: AT[1](ct, k, fr)
    kopf(f, t, "Dein Roboter im Lager")
    geo = (64, 124, 96)
    buehne(f, t, geo, A, [])
    E(f, t, a(0, 0.5), lambda d, dy: tag(d, 880, 140 + dy, 340, 60, "grau: Regale", LIGHTK, DARK, 30, 700, outl=HOLZ))
    E(f, t, a(0, 0.6), lambda d, dy: tag(d, 880, 380 + dy, 340, 60, "Paket und Ziel (Z)", LIGHTA, AMB, 30, 700, outl=AMB))
    E(f, t, a(1, 0.0), lambda d, dy: tag(d, 880, 220 + dy, 340, 60, "schaut nach rechts", LIGHTB, BLUE, 30, 700, outl=BLUE))
    E(f, t, a(1, 0.45), lambda d, dy: tag(d, 880, 300 + dy, 340, 60, "Gabel = vorn", LIGHTB, BLUE, 30, 700, outl=BLUE))
    E(f, t, a(1, 0.0), lambda d, dy: pfeil(d, 176, 390 + dy, 246, 390 + dy, RED, 9, 24), a(2))
    E(f, t, a(2, 0.55), lambda d, dy: (d.rounded_rectangle((870, 480 + dy, 1230, 560 + dy), 12, fill=BOX),
                                       TB(d, 1050, 520 + dy, "from roboter import *", M(27), CODE_T, 336, "mm", "Import")))


# ---------------------------------------------------------------- 2 Fünf Befehle
def sc2(f, t, ct):
    a = lambda k, fr=0.0: AT[2](ct, k, fr)
    kopf(f, t, "Die Befehle")
    zt = [a(0, 0.15), a(1, 0.2), a(2, 0.15), a(3, 0.15), a(4, 0.15), a(5, 0.2)]
    n = buehne(f, t, (472, 120, 96), A, zt)
    aktiv = {[2, 3, 4, 5, 6, 7][n - 1]} if n else set()
    E(f, t, 0.0, lambda d, dy: code_lauf(d, 60, 116 + dy, 388, CODE_A, t, 26, 46, aktiv=aktiv))
    texte_ = ["ein Feld nach vorn", "Paket aufheben", "nach links drehen, ohne zu fahren", "ein Feld nach vorn",
              "nach rechts drehen, ohne zu fahren", "Paket abstellen"]
    for i, tx in enumerate(texte_):
        E(f, t, zt[i], lambda d, dy, tx=tx: tag(d, 472, 614 + dy, 768, 58, tx, LIGHTK, DARK, 30, 700, outl=LINE),
          zt[i + 1] if i < 5 else None)


# ---------------------------------------------------------------- 3 Vorhersage
def sc3(f, t, ct):
    a = lambda k, fr=0.0: AT[3](ct, k, fr)
    kopf(f, t, "Wo steht er am Ende?")
    geo = (64, 124, 96)
    zt = [a(2, 0.05), a(2, 0.2), a(2, 0.42), a(2, 0.72)]
    n = buehne(f, t, geo, B, zt)
    richtig = t >= a(3, 0.0)
    for name, (s, y) in FELDER.items():
        cx, cy = mitte(geo, s, y)
        belegt = name == "B" and n == len(zt)          # Roboter steht auf dem Feld: Marke in die Ecke
        def marke(d, dy, cx=cx, cy=cy, name=name, belegt=belegt):
            ok = richtig and name == "B"
            r = 26
            if ok: d.rounded_rectangle((cx - 46, cy - 46 + dy, cx + 46, cy + 46 + dy), 10, outline=GREEN, width=7)
            if belegt: cx, cy = cx + 28, cy + 28; r = 18
            d.ellipse((cx - r, cy - r + dy, cx + r, cy + r + dy), fill=GREEN if ok else WHITE, outline=GREEN if ok else DARK, width=4)
            T2(d, cx, cy + dy, name, F(int(r * 1.3), 700), WHITE if ok else DARK, "mm")
        E(f, t, a(1, 0.0), marke)
    aktiv = {n - 1} if n and not richtig else set()
    E(f, t, a(0, 0.2), lambda d, dy: code_lauf(d, 800, 124 + dy, 420, CODE_B, t, 30, 52, aktiv=aktiv))
    E(f, t, a(1, 0.5), lambda d, dy: tag(d, 800, 430 + dy, 420, 64, "Video anhalten und raten", LIGHTA, AMB, 28, 700, outl=AMB), a(2))
    E(f, t, a(2, 0.42), lambda d, dy: tag(d, 800, 430 + dy, 420, 64, "rechts() dreht nur", LIGHTB, BLUE, 30, 700, outl=BLUE))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 800, 520 + dy, 420, 64, "Richtig: Feld B", LIGHTG, GREEN, 32, 700, outl=GREEN))


# ---------------------------------------------------------------- 4 Fünfmal vor() und die Schleife
def sc4(f, t, ct):
    a = lambda k, fr=0.0: AT[4](ct, k, fr)
    kopf(f, t, "5 Felder geradeaus")
    geo = (318, 110, 92)
    lang = [a(1, 0.1) + i * (a(2) - a(1)) * 0.16 for i in range(5)]
    kurz = [a(3, 0.05) + i * (a(3, 1.0) - a(3)) * 0.14 for i in range(5)]
    schleife = t >= a(2, 0.0)          # zurueck an den Start: zweiter Lauf
    n = buehne(f, t, geo, CF if schleife else C5, kurz if schleife else lang, dauer=0.45)
    aktiv5 = {n - 1} if n and not schleife else set()
    E(f, t, a(1, 0.0), lambda d, dy: code_lauf(d, 60, 412 + dy, 300, CODE_5, t, 26, 38, aktiv=aktiv5))
    E(f, t, a(2, 0.2), lambda d, dy: code_lauf(d, 620, 412 + dy, 600, CODE_FOR, t, 30, 50, aktiv={1} if (schleife and n) or t >= a(2, 0.68) else {0}))
    if schleife and n:
        E(f, t, kurz[0], lambda d, dy: (tag(d, 1010, 200 + dy, 210, 60, f"i = {n - 1}", LIGHTA, AMB, 32, 700, outl=AMB),
                                        TB(d, 1115, 290 + dy, f"Durchlauf {n} von 5", F(26, 600), GREY, 230, "mm", "Durchlauf")))
    E(f, t, a(1, 0.6), lambda d, dy: tag(d, 380, 610 + dy, 210, 52, "5 Zeilen", LIGHTK, DARK, 28, 700, outl=GREY))
    E(f, t, a(3, 0.75), lambda d, dy: tag(d, 620, 610 + dy, 600, 52, "gleiche Fahrt in 2 Zeilen", LIGHTG, GREEN, 28, 700, outl=GREEN))


# ---------------------------------------------------------------- 5 Fehler: Regal
def sc5(f, t, ct):
    a = lambda k, fr=0.0: AT[5](ct, k, fr)
    kopf(f, t, "vor() vor einem Regal")
    geo = (318, 110, 92)
    zt = [a(1, 0.0) + i * (a(1, 0.55) - a(1)) / 5 for i in range(5)] + [a(1, 0.68)]
    n = buehne(f, t, geo, F6, zt, dauer=0.35)
    E(f, t, 0.0, lambda d, dy: code_lauf(d, 60, 428 + dy, 500, CODE_6, t, 30, 44, aktiv={1} if n else set()))
    if 0 < n:
        E(f, t, zt[0], lambda d, dy: tag(d, 1010, 230 + dy, 210, 60, f"i = {n - 1}", LIGHTA, AMB, 32, 700, outl=AMB))
    E(f, t, a(2, 0.0), lambda d, dy: meldebox(d, 60, 598 + dy, 1160, F6["meldung"]))
    E(f, t, a(3, 0.0), lambda d, dy: tag(d, 600, 424 + dy, 620, 58, "Spalte 7, Zeile 2: dort steht das Regal", LIGHTR, RED, 28, 700, outl=RED))
    # Spalten- und Zeilennummern am Lager, damit man nachzaehlen kann
    def nummern(d, dy):
        for s in range(1, 8):
            T2(d, mitte(geo, s, 1)[0], 408 + dy, str(s), F(20, 700), RED if s == 7 else GREY, "mm")
        for y in range(1, 4):
            T2(d, geo[0] - 24, mitte(geo, 1, y)[1] + dy, str(y), F(22, 700), RED if y == 2 else GREY, "mm")
    E(f, t, a(3, 0.0), nummern)
    E(f, t, a(4, 0.3), lambda d, dy: tag(d, 600, 504 + dy, 620, 58, "5 freie Felder, also range(5)", LIGHTG, GREEN, 28, 700, outl=GREEN))


SCENES = {1: sc1, 2: sc2, 3: sc3, 4: sc4, 5: sc5}
assert len(SRC) == len(SCENES) == 5


def poster(path):
    f = Frame()
    def fn(d, dy):
        d.rectangle((0, 0, 24, H), fill=RED)
        T2(d, 90, 110, "Termin 05 · Informatik", F(34, 600), GREY)
        T2(d, 90, 160, "Roboter im Lager", F(72, 700), DARK)
        for k, wort in enumerate(("vor()", "links()", "rechts()", "nimm()", "ablegen()")):
            chip(d, 90 + k * 196, 290, 180, 70, wort, BOX, CODE_K, 30, outl=BOX, mono=True)
        lager(d, (97, 390, 92), C5["welt"], {(5, 2)})
    f.el(1, fn)
    figur(f, *mitte((97, 390, 92), 3, 2), 92, 0, False, 1)
    T2(ImageDraw.Draw(f.img), 1220, 694, LABEL, F(16, 400), GREY, "ra")
    f.img.save(path)


if __name__ == "__main__":
    dispatch(HERE, SRC, SECS, SCENES, LABEL, poster, NAME)
