def _pruefe(text, k, soll):
    pruefe_ausgabe([text, k], woerter=[soll], bei="Bei %s und Schlüssel %s" % (text, k))

def test_beispiel():
    """GUT GEMACHT mit Schlüssel 7 wird NBA NLTHJOA"""
    _pruefe("GUT GEMACHT", 7, "NBA NLTHJOA")

def test_umlauf():
    """ZUG AB mit Schlüssel 3 wird CXJ DE"""
    _pruefe("ZUG AB", 3, "CXJ DE")

def test_anderer():
    """HALLO mit Schlüssel 1 wird IBMMP"""
    _pruefe("HALLO", 1, "IBMMP")
