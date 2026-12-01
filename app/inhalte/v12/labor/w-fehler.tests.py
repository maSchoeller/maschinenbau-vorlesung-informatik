# Geprüft wird das größte Element (in einer Zeile mit dem Wort „größte“), nicht der Satz drumherum.

def _pruefe(liste, soll):
    tipps = {}
    if 0 not in liste:
        tipps[0] = "Die Liste enthält keine 0. Der Merker beginnt mit dem ersten Element, nicht mit 0."
    pruefe_ausgabe([], liste=("werte", liste), woerter=[("größte", "maximum", "max")], zahlen=[soll], tipps=tipps,
                   bei="Bei werte = %s" % liste, beispiel="Größte: %d" % soll)

def test_minuszahlen():
    """werte = [-4, -9, -2, -7]: das größte Element ist -2"""
    _pruefe([-4, -9, -2, -7], -2)

def test_pluszahlen():
    """werte = [3, 8, 5]: das größte Element ist 8"""
    _pruefe([3, 8, 5], 8)

def test_grenzfall_ein_element():
    """Grenzfall werte = [-1]: das größte Element ist -1"""
    _pruefe([-1], -1)

def test_maximum_zuletzt():
    """werte = [5, 2, 9]: das größte Element ist 9"""
    _pruefe([5, 2, 9], 9)
