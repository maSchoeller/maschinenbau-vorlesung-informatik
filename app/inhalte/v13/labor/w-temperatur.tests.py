# Geprüft werden die kleinste und die größte Temperatur (die Zahlen und welche Zeile welche ist), nicht der Wortlaut.

KLEIN = ("kleinste", "minimum", "tiefste", "niedrigste", "min")
GROSS = ("größte", "maximum", "höchste", "hoechste", "max")

def _pruefe(werte, kleinste, groesste):
    eingaben = [len(werte)] + list(werte)
    bei = "Bei %s (das sind die Temperaturen %s)" % ("1 Tag" if len(werte) == 1 else "%d Tagen" % len(werte), ", ".join(str(w) for w in werte))
    # typischer Fehler: der Merker beginnt mit 0 statt mit dem ersten Element
    tipps = {} if 0 in werte else {0: "Der Merker beginnt mit dem ersten Element, nicht mit 0."}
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
