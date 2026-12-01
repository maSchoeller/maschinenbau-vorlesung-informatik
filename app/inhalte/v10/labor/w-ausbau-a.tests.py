# Geprüft werden Sieg oder Niederlage und die Zahl der Versuche beziehungsweise die gesuchte Zahl, nicht der Wortlaut.

def _pruefe(zahl, eingaben, gewonnen, versuche=None):
    try:
        z, aufrufe = mit_zufall([zahl], eingaben)
    except AssertionError as e:
        t = str(e)
        if "EOFError" in t:
            raise AssertionError("Dein Programm hat mehr Eingaben verlangt als vorgesehen: Endet die Schleife nach 7 Versuchen?\n" + t)
        raise
    assert aufrufe == [(1, 100)], "Zieh die Zahl genau einmal mit random.randint(1, 100). Dein Programm hat randint %s Mal aufgerufen." % len(aufrufe)
    bei = "Bei der Zahl %s und den Eingaben %s" % (zahl, ", ".join(str(e) for e in eingaben))
    if gewonnen:
        pruefe_ausgabe(eingaben, zufall=[zahl], woerter=[("gewonnen", "geschafft", "treffer", "richtig")], zahlen=[versuche], nicht=["verloren"],
                       bei=bei, beispiel="Gewonnen! Versuche: %d" % versuche)
    else:
        pruefe_ausgabe(eingaben, zufall=[zahl], woerter=[("verloren", "leider", "nicht geschafft")], zahlen=[zahl], nicht=["gewonnen"],
                       bei=bei, beispiel="Verloren, die Zahl war %d" % zahl)

def test_gewonnen_im_siebten():
    """Zahl 57, sieben Tipps, der siebte trifft: gewonnen nach 7 Versuchen"""
    _pruefe(57, [50, 75, 60, 55, 58, 56, 57], True, 7)

def test_verloren_nach_sieben():
    """Zahl 57, sieben Tipps, der siebte trifft nicht: verloren, die Zahl war 57"""
    _pruefe(57, [50, 75, 60, 55, 58, 56, 1], False)

def test_gewonnen_zahl_sieben():
    """Zahl 7, Tipps 50, 25, 12, 6, 9, 8, 7: gewonnen nach 7 Versuchen"""
    _pruefe(7, [50, 25, 12, 6, 9, 8, 7], True, 7)

def test_grenzfall_gleich_beim_ersten():
    """Grenzfall Zahl 30, Tipp 30: gewonnen nach einem Versuch"""
    _pruefe(30, [30], True, 1)
