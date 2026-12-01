# Geprüft wird die Entscheidung (welche Art Dreieck oder keins), nicht der genaue Satz. Die anderen Arten dürfen nicht erscheinen.

_ARTEN = ["Kein Dreieck", "Gleichseitig", "Gleichschenklig", "Ungleichseitig"]

def _pruefe(a, b, c, soll):
    pruefe_ausgabe([a, b, c], woerter=[soll], nicht=[x for x in _ARTEN if x != soll],
                   bei="Bei den Stäben %s, %s und %s cm" % (a, b, c), beispiel=soll)

def test_beispiel():
    """3, 4 und 5: ungleichseitig"""
    _pruefe(3, 4, 5, "Ungleichseitig")

def test_gleichseitig():
    """5, 5 und 5: gleichseitig"""
    _pruefe(5, 5, 5, "Gleichseitig")

def test_gleichschenklig_an_jeder_stelle():
    """5, 5, 8 und 5, 8, 5 und 8, 5, 5: jedes Mal gleichschenklig"""
    _pruefe(5, 5, 8, "Gleichschenklig")
    _pruefe(5, 8, 5, "Gleichschenklig")
    _pruefe(8, 5, 5, "Gleichschenklig")

def test_zu_lang():
    """2, 3 und 9 in jeder Reihenfolge: kein Dreieck"""
    _pruefe(2, 3, 9, "Kein Dreieck")
    _pruefe(9, 2, 3, "Kein Dreieck")
    _pruefe(3, 9, 2, "Kein Dreieck")

def test_grenzfall_flach():
    """Grenzfall 1, 2 und 3 in jeder Reihenfolge: kein Dreieck (es liegt flach)"""
    _pruefe(1, 2, 3, "Kein Dreieck")
    _pruefe(3, 1, 2, "Kein Dreieck")
    _pruefe(2, 3, 1, "Kein Dreieck")

def test_zwei_gleich_aber_kein_dreieck():
    """2, 2 und 9 sowie Grenzfall 2, 2 und 4: kein Dreieck, obwohl zwei Stäbe gleich lang sind"""
    _pruefe(2, 2, 9, "Kein Dreieck")
    _pruefe(9, 2, 2, "Kein Dreieck")
    _pruefe(2, 4, 2, "Kein Dreieck")

def test_knapp_ein_dreieck():
    """2, 3 und 4 sowie 2, 2 und 3: knapp ein Dreieck"""
    _pruefe(2, 3, 4, "Ungleichseitig")
    _pruefe(4, 2, 3, "Ungleichseitig")
    _pruefe(3, 2, 2, "Gleichschenklig")
