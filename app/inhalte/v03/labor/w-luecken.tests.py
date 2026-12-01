# Geprüft wird die Entscheidung (Ich gewinne, Du gewinnst, Unentschieden), nicht der genaue Satz.

_AUSGANG = {
    "ich": (["Ich gewinne"], ["Du gewinnst", "Unentschieden"], "Ich gewinne"),
    "du": (["Du gewinnst"], ["Ich gewinne", "Unentschieden"], "Du gewinnst"),
    "gleich": (["Unentschieden"], ["Ich gewinne", "Du gewinnst"], "Unentschieden"),
}

def _pruefe(ich, du, ausgang):
    woerter, nicht, beispiel = _AUSGANG[ausgang]
    pruefe_ausgabe([ich, du], woerter=woerter, nicht=nicht, bei="Bei ich = %s und du = %s" % (ich, du), beispiel=beispiel)

def test_schere_papier():
    """Schere (1) gegen Papier (3): Ich gewinne"""
    _pruefe(1, 3, "ich")

def test_stein_schere():
    """Stein (2) gegen Schere (1): Ich gewinne"""
    _pruefe(2, 1, "ich")

def test_papier_stein():
    """Papier (3) gegen Stein (2): Ich gewinne"""
    _pruefe(3, 2, "ich")

def test_unentschieden():
    """Stein (2) gegen Stein (2): Unentschieden"""
    _pruefe(2, 2, "gleich")

def test_schere_stein():
    """Schere (1) gegen Stein (2): Du gewinnst"""
    _pruefe(1, 2, "du")

def test_papier_schere():
    """Papier (3) gegen Schere (1): Du gewinnst"""
    _pruefe(3, 1, "du")
