def _pruefe(werte, soll):
    try:
        z, aufrufe = mit_zufall(werte)
    except AssertionError as e:
        t = str(e)
        if "name 'wuerfe' is not defined" in t:
            raise AssertionError("Die Liste wuerfe muss vor der Schleife angelegt werden, am besten leer: wuerfe = []\n" + t)
        raise
    assert aufrufe == [(1, 6)] * 6, "Der Rechner soll genau sechsmal mit random.randint(1, 6) würfeln. Dein Programm hat randint %s Mal aufgerufen." % len(aufrufe)
    erwartet = "Sechsen: %d" % soll
    letzte = z[-1] if z else ""
    assert letzte.lower() == erwartet.lower(), "Bei den Würfen %s soll als letzte Zeile '%s' stehen. Dein Programm gibt zuletzt aus: '%s'" % (", ".join(str(w) for w in werte), erwartet, letzte)

def test_drei_sechsen():
    """Würfe 3, 6, 6, 1, 4, 6: Sechsen: 3"""
    _pruefe([3, 6, 6, 1, 4, 6], 3)

def test_eine_sechs_am_ende():
    """Würfe 1, 2, 3, 4, 5, 6: Sechsen: 1"""
    _pruefe([1, 2, 3, 4, 5, 6], 1)

def test_grenzfall_keine_sechs():
    """Grenzfall Würfe 2, 2, 2, 2, 2, 2: Sechsen: 0"""
    _pruefe([2, 2, 2, 2, 2, 2], 0)

def test_grenzfall_nur_sechsen():
    """Grenzfall Würfe 6, 6, 6, 6, 6, 6: Sechsen: 6"""
    _pruefe([6, 6, 6, 6, 6, 6], 6)

def test_sechs_steht_vorn():
    """Würfe 6, 1, 1, 1, 1, 1: Sechsen: 1"""
    _pruefe([6, 1, 1, 1, 1, 1], 1)
