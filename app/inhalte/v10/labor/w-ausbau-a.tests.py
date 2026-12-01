# Geprüft werden Sieg oder Niederlage und die Zahl der Versuche beziehungsweise die gesuchte Zahl, nicht der Wortlaut.

def _pruefe(zahl, eingaben, gewonnen, versuche=None):
    try:
        z, aufrufe = mit_zufall([zahl], eingaben)
    except AssertionError as e:
        t = str(e)
        if "EOFError" in t:
            raise AssertionError("Mehr Eingaben verlangt als vorgesehen: Endet die Schleife nach 7 Versuchen?" + t)
        raise
    if aufrufe != [(1, 100)]:
        fehler("Zufallszahl %d-mal gezogen statt 1-mal" % len(aufrufe), tipp="Zieh die Zahl genau einmal mit random.randint(1, 100).")
    if gewonnen:
        pruefe_ausgabe(eingaben, zufall=[zahl], woerter=[("gewonnen", "geschafft", "treffer", "richtig")], zahlen=[versuche], nicht=["verloren"],
                       tipps={versuche - 1: "Der Versuch mit dem Treffer zählt mit."})
    else:
        pruefe_ausgabe(eingaben, zufall=[zahl], woerter=[("verloren", "leider", "nicht geschafft")], zahlen=[zahl], nicht=["gewonnen"])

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
