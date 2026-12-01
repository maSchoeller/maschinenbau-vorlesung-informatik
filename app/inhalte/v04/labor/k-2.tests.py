# Geprüft wird die Entscheidung (Ja oder Nein), nicht der genaue Satz. Die andere Antwort darf nicht erscheinen.

def _pruefe(a, b, c, ja):
    bei = "Bei den Tastern %s, %s, %s" % (a, b, c)
    if ja:
        pruefe_ausgabe([a, b, c], woerter=["Ja"], nicht=["Nein"], bei=bei, beispiel="Ja")
    else:
        pruefe_ausgabe([a, b, c], woerter=["Nein"], nicht=["Ja"], bei=bei, beispiel="Nein")

def test_keiner():
    """Grenzfall 0, 0, 0: Nein"""
    _pruefe(0, 0, 0, False)

def test_alle():
    """Grenzfall 1, 1, 1: Nein (drei sind zu viel)"""
    _pruefe(1, 1, 1, False)

def test_einer():
    """Einer gedrückt (1, 0, 0 und 0, 1, 0 und 0, 0, 1): Nein"""
    _pruefe(1, 0, 0, False)
    _pruefe(0, 1, 0, False)
    _pruefe(0, 0, 1, False)

def test_zwei_a_b():
    """1, 1, 0: Ja"""
    _pruefe(1, 1, 0, True)

def test_zwei_a_c():
    """1, 0, 1: Ja"""
    _pruefe(1, 0, 1, True)

def test_zwei_b_c():
    """0, 1, 1: Ja"""
    _pruefe(0, 1, 1, True)
