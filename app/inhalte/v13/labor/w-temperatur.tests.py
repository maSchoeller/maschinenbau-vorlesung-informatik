# Geprüft werden die kleinste und die größte Temperatur (die Zahlen und welche welche ist), nicht der Wortlaut.
# Ohne erkennbares Wort zählt die Reihenfolge: erst die kleinste, dann die größte.
import builtins, sys

KLEIN = ("kleinste", "minimum", "minimal", "tiefst", "niedrigste", "kälteste", "geringste", "min")
GROSS = ("größte", "maximum", "maximal", "höchst", "wärmste", "heißeste", "max")

def _pruefe(werte, kleinste, groesste):
    eingaben = [len(werte)] + list(werte)
    bei = "Bei %s (das sind die Temperaturen %s)" % ("1 Tag" if len(werte) == 1 else "%d Tagen" % len(werte), ", ".join(str(w) for w in werte))
    # typischer Fehler: der Merker beginnt mit 0 statt mit dem ersten Element
    tipps = {} if 0 in werte else {0: "Der Merker beginnt mit dem ersten Element, nicht mit 0."}
    if not enthaelt(_run_program([str(e) for e in eingaben]), KLEIN):
        pruefe_ausgabe(eingaben, zahlen=[kleinste, groesste], zusammen=True, tipps=tipps, bei=bei, beispiel="Kleinste: %d" % kleinste)
        return
    pruefe_ausgabe(eingaben, zeile_mit=KLEIN, zahlen=[kleinste], tipps=tipps, bei=bei, beispiel="Kleinste: %d" % kleinste)
    pruefe_ausgabe(eingaben, zeile_mit=GROSS, zahlen=[groesste], tipps=tipps, bei=bei, beispiel="Größte: %d" % groesste)

def test_fuenf_tage():
    """5 Tage mit 4, -3, 8, 0, 2: kleinste -3, größte 8"""
    _pruefe([4, -3, 8, 0, 2], -3, 8)

def test_grenzfall_ein_tag():
    """Grenzfall 1 Tag mit 6: kleinste 6, größte 6"""
    _pruefe([6], 6, 6)

def test_nur_minuswerte():
    """3 Tage mit -5, -2, -8: kleinste -8, größte -2"""
    _pruefe([-5, -2, -8], -8, -2)

def test_grenzfall_maximum_zuletzt():
    """Grenzfall 4 Tage mit 3, 5, 5, 9: kleinste 3, größte 9"""
    _pruefe([3, 5, 5, 9], 3, 9)

def test_grenzfall_alle_gleich_unter_null():
    """Grenzfall 3 Tage mit -4, -4, -4: kleinste -4, größte -4"""
    _pruefe([-4, -4, -4], -4, -4)

def test_acht_warme_tage():
    """8 Tage mit 31, 38, 35, 33, 39, 36, 30, 34: kleinste 30, größte 39"""
    _pruefe([31, 38, 35, 33, 39, 36, 30, 34], 30, 39)

def test_startwert():
    """Der Merker beginnt mit dem ersten Element: Das klappt auch mit den Probewerten 5200, 6100, 5700 und -5200, -6100, -5700"""
    for werte in ([5200, 6100, 5700], [-5200, -6100, -5700]):
        out = _run_program([str(e) for e in [3] + werte])
        z = _zahlen(out)
        for soll in (min(werte), max(werte)):
            if soll not in z:
                fehler("%d fehlt" % soll, ausgabe=_zeilen(out)[-1] if _zeilen(out) else "",
                       tipp="Womit beginnen deine Merker? Eine feste Zahl passt nicht zu jeder Liste.")

def test_ohne_min_und_max():
    """Gesucht wird mit eigenen Merkern, ohne min und max, und am Ende stehen zwei Zeilen"""
    benutzt = []
    echt = {n: getattr(builtins, n) for n in ("min", "max")}
    def ersatz(name):
        def f(*a, **k):
            if sys._getframe(1).f_code.co_filename == "<dein Code>":
                benutzt.append(name)
            return echt[name](*a, **k)
        return f
    for n in echt:
        setattr(builtins, n, ersatz(n))
    try:
        out = _run_program(["8", "31", "38", "35", "33", "39", "36", "30", "34"])
    finally:
        for n in echt:
            setattr(builtins, n, echt[n])
    if benutzt:
        fehler("Das Programm benutzt %s" % benutzt[0], tipp="Such den Wert hier selbst: mit einer Schleife und einem Merker.")
    if not _zahlen(out):
        fehler("Die beiden Temperaturen fehlen", ausgabe="")
    viele = [z for z in _zeilen(out) if enthaelt(z, KLEIN) and _zahlen(z)]
    if len(viele) >= 8:
        fehler("%d Zeilen mit dem kleinsten Wert statt einer" % len(viele), ausgabe=viele[0],
               tipp="Gehört die Ausgabe in die Schleife oder danach?")
