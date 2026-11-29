def _pruefe(liste, soll):
    out, ns = mit_liste("werte", liste)
    z = zeilen(out)
    letzte = z[-1] if z else ""
    erwartet = "Größte: %d" % soll
    hilfe = ""
    if letzte == "Größte: 0" and 0 not in liste:
        hilfe = "\nDie Liste enthält keine 0. Der Merker beginnt mit dem ersten Element, nicht mit 0."
    assert letzte == erwartet, "Bei werte = %s soll die letzte Zeile '%s' lauten. Dein Programm gibt zuletzt aus: '%s'%s" % (liste, erwartet, letzte, hilfe)

def test_minuszahlen():
    """werte = [-4, -9, -2, -7]: Größte: -2"""
    _pruefe([-4, -9, -2, -7], -2)

def test_pluszahlen():
    """werte = [3, 8, 5]: Größte: 8"""
    _pruefe([3, 8, 5], 8)

def test_grenzfall_ein_element():
    """Grenzfall werte = [-1]: Größte: -1"""
    _pruefe([-1], -1)

def test_maximum_zuletzt():
    """werte = [5, 2, 9]: Größte: 9"""
    _pruefe([5, 2, 9], 9)
