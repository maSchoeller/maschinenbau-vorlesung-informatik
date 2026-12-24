def _pruefe(richtung, text, k, soll):
    pruefe_ausgabe([richtung, text, k], woerter=[soll], bei="Bei %s, %s, %s" % (richtung, text, k))

def test_verschluesseln():
    """v, GUT GEMACHT, 7 ergibt NBA NLTHJOA"""
    _pruefe("v", "GUT GEMACHT", 7, "NBA NLTHJOA")

def test_entschluesseln():
    """e, NBA NLTHJOA, 7 ergibt GUT GEMACHT"""
    _pruefe("e", "NBA NLTHJOA", 7, "GUT GEMACHT")

def test_anderer_text():
    """v, ZUG AB, 3 ergibt CXJ DE"""
    _pruefe("v", "ZUG AB", 3, "CXJ DE")
