# Geprüft wird die Entscheidung (Gut, Nacharbeit, Ausschuss), nicht der genaue Satz.

_FAELLE = {
    "gut": (["Gut"], ["Nacharbeit", "Ausschuss"], "Gut"),
    "dick": (["Nacharbeit"], ["Gut", "Ausschuss"], "Nacharbeit"),
    "duenn": (["Ausschuss"], ["Gut", "Nacharbeit"], "Ausschuss"),
}

def _pruefe(wert, fall):
    woerter, nicht, beispiel = _FAELLE[fall]
    pruefe_ausgabe([wert], woerter=woerter, nicht=nicht, bei="Bei %s mm" % wert, beispiel=beispiel)

def test_mitte():
    """20 mm: Gut"""
    _pruefe(20, "gut")

def test_untere_grenze():
    """Grenzfall 19.5 mm: Gut"""
    _pruefe(19.5, "gut")

def test_obere_grenze():
    """Grenzfall 20.5 mm: Gut"""
    _pruefe(20.5, "gut")

def test_zu_dick():
    """21 mm: Nacharbeit"""
    _pruefe(21, "dick")

def test_zu_duenn():
    """19 mm: Ausschuss"""
    _pruefe(19, "duenn")
