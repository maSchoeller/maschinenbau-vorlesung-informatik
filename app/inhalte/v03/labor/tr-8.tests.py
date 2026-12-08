# Geprüft wird die Entscheidung (Gesperrt, Eingeschränkt, Normal), nicht der genaue Satz.

_FAELLE = {
    "gesperrt": (["Gesperrt"], ["Eingeschränkt", "Normal"], "Gesperrt"),
    "eingeschraenkt": (["Eingeschränkt"], ["Gesperrt", "Normal"], "Eingeschränkt"),
    "normal": (["Normal"], ["Gesperrt", "Eingeschränkt"], "Normal"),
}

def _pruefe(wind, gewitter, fall):
    woerter, nicht, beispiel = _FAELLE[fall]
    pruefe_ausgabe([wind, gewitter], woerter=woerter, nicht=nicht,
                   bei="Bei %s km/h und Gewitter %s" % (wind, gewitter), beispiel=beispiel)

def test_ruhig():
    """20 km/h, kein Gewitter: Normal"""
    _pruefe(20, 0, "normal")

def test_grenzfall_40():
    """Grenzfall 40 km/h, kein Gewitter: Normal"""
    _pruefe(40, 0, "normal")

def test_maessig():
    """50 km/h, kein Gewitter: Eingeschränkt"""
    _pruefe(50, 0, "eingeschraenkt")

def test_grenzfall_60():
    """Grenzfall 60 km/h, kein Gewitter: Eingeschränkt"""
    _pruefe(60, 0, "eingeschraenkt")

def test_sturm():
    """70 km/h, kein Gewitter: Gesperrt"""
    _pruefe(70, 0, "gesperrt")

def test_gewitter_bei_windstille():
    """10 km/h, Gewitter: Gesperrt"""
    _pruefe(10, 1, "gesperrt")
