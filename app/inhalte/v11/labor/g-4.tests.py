# falsch: der Text, der in der anderen Richtung entsteht. Er darf nicht dabeistehen.
def _pruefe(richtung, text, k, soll, falsch):
    pruefe_ausgabe([richtung, text, k], woerter=[soll], nicht=[falsch], bei="Bei %s, %s, %s" % (richtung, text, k))

def test_verschluesseln():
    """v, GUT GEMACHT, 7 ergibt NBA NLTHJOA"""
    _pruefe("v", "GUT GEMACHT", 7, "NBA NLTHJOA", "ZNM ZXFTVAM")

def test_entschluesseln():
    """e, NBA NLTHJOA, 7 ergibt GUT GEMACHT"""
    _pruefe("e", "NBA NLTHJOA", 7, "GUT GEMACHT", "UIH USAOQVH")

def test_anderer_text():
    """v, ZUG AB, 3 ergibt CXJ DE"""
    _pruefe("v", "ZUG AB", 3, "CXJ DE", "WRD XY")
