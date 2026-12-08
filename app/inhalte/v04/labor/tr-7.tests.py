# Geprüft wird die Entscheidung (Zugang oder Gesperrt), nicht der genaue Satz. Mehr als drei Eingaben gibt es nie.

def _pruefe(pins, zugang):
    bei = "Bei den Eingaben %s" % ", ".join(str(p) for p in pins)
    if zugang:
        pruefe_ausgabe(pins, woerter=["Zugang"], nicht=["Gesperrt"], bei=bei, beispiel="Zugang")
    else:
        pruefe_ausgabe(pins, woerter=["Gesperrt"], nicht=["Zugang"], bei=bei, beispiel="Gesperrt")

def test_gleich_richtig():
    """4711: Zugang"""
    _pruefe([4711], True)

def test_zweiter_versuch():
    """1234, 4711: Zugang"""
    _pruefe([1234, 4711], True)

def test_grenzfall_dritter_versuch():
    """Grenzfall 1, 2, 4711: Zugang im dritten Versuch"""
    _pruefe([1, 2, 4711], True)

def test_drei_falsche():
    """1, 2, 3: Gesperrt"""
    _pruefe([1, 2, 3], False)

def test_vierter_zaehlt_nicht():
    """1, 2, 3, 4711: nach drei Fehlversuchen Gesperrt, der vierte Versuch gibt es nicht mehr"""
    _pruefe([1, 2, 3, 4711], False)
