# falsch: der Text, der in der anderen Richtung entsteht. Er darf nicht dabeistehen.
def _pruefe(richtung, text, k, soll, falsch):
    pruefe_ausgabe([richtung, text, k], woerter=[soll], nicht=[falsch], bei="Bei %s, %s, %s" % (richtung, text, k))
    aus = run_program([richtung, text, str(k)])
    ab = run_program.__globals__.get("_NACH_EINGABE", [0])[0]
    if len([z for z in zeilen(aus[ab:]) if z != soll and soll.startswith(z)]) > 1:
        fehler("Der Text erscheint nach jedem Zeichen", tipp="print steht nach der Schleife, ohne Einrückung.")

def test_verschluesseln():
    """v, GUT GEMACHT, 7 ergibt NBA NLTHJOA"""
    _pruefe("v", "GUT GEMACHT", 7, "NBA NLTHJOA", "ZNM ZXFTVAM")

def test_entschluesseln():
    """e, NBA NLTHJOA, 7 ergibt GUT GEMACHT"""
    _pruefe("e", "NBA NLTHJOA", 7, "GUT GEMACHT", "UIH USAOQVH")

def test_anderer_text():
    """v, ZUG AB, 3 ergibt CXJ DE"""
    _pruefe("v", "ZUG AB", 3, "CXJ DE", "WRD XY")
