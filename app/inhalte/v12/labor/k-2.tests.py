def _pruefe(liste, soll):
    assert sorted(liste)[-2] == soll
    out, ns = mit_liste("werte", liste)
    z = zeilen(out)
    assert z == [str(soll)], "Bei werte = %s soll als einzige Ausgabe %s erscheinen. Dein Programm gibt aus:\n%s" % (liste, soll, ausgabe_text(z))

def test_beispiel():
    """werte = [4, 9, 2, 7]: 7"""
    _pruefe([4, 9, 2, 7], 7)

def test_grenzfall_zwei_werte():
    """Grenzfall werte = [1, 2]: 1"""
    _pruefe([1, 2], 1)

def test_zwei_werte_umgekehrt():
    """werte = [2, 1]: 1"""
    _pruefe([2, 1], 1)

def test_absteigend():
    """werte = [9, 8, 7]: 8"""
    _pruefe([9, 8, 7], 8)

def test_aufsteigend():
    """werte = [7, 8, 9]: 8"""
    _pruefe([7, 8, 9], 8)

def test_gemischt():
    """werte = [5, 9, 1, 8, 3]: 8"""
    _pruefe([5, 9, 1, 8, 3], 8)

def test_minuszahlen():
    """werte = [-4, -9, -2, -7]: -4"""
    _pruefe([-4, -9, -2, -7], -4)
