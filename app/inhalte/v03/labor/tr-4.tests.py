# Geprüft wird die Entscheidung (Alles in Ordnung, Verwarnung oder Bußgeld), nicht der genaue Satz.

_STUFEN = {
    "ok": ([("Ordnung", "erlaubt", "ok")], ["Verwarnung", "Bußgeld"], "Alles in Ordnung"),
    "verwarnung": (["Verwarnung"], ["Bußgeld", "Ordnung"], "Verwarnung"),
    "bussgeld": (["Bußgeld"], ["Verwarnung", "Ordnung"], "Bußgeld"),
}

def _pruefe(tempo, stufe):
    woerter, nicht, beispiel = _STUFEN[stufe]
    pruefe_ausgabe([tempo], woerter=woerter, nicht=nicht, bei="Bei %s km/h" % tempo, beispiel=beispiel)

def test_80():
    """80 km/h: Bußgeld"""
    _pruefe(80, "bussgeld")

def test_71():
    """71 km/h: Bußgeld"""
    _pruefe(71, "bussgeld")

def test_grenzfall_70():
    """Grenzfall 70 km/h: Verwarnung"""
    _pruefe(70, "verwarnung")

def test_60():
    """60 km/h: Verwarnung"""
    _pruefe(60, "verwarnung")

def test_grenzfall_50():
    """Grenzfall 50 km/h: Alles in Ordnung"""
    _pruefe(50, "ok")
