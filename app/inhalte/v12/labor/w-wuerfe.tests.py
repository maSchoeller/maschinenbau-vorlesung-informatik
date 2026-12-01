# Geprüft werden die fünf Würfe in der richtigen Reihenfolge (als Liste oder hintereinander), nicht der Wortlaut.

def _pruefe(werte):
    z, aufrufe = mit_zufall(werte)
    if aufrufe != [(1, 6)] * 5:
        fehler("randint %d-mal aufgerufen statt 5-mal" % len(aufrufe) if len(aufrufe) != 5 else "randint%s statt randint(1, 6)" % (aufrufe[0],),
               tipp="Der Rechner würfelt genau fünfmal mit random.randint(1, 6).")
    pruefe_ausgabe([], zufall=werte, zahlen=werte)

def test_gemischte_wuerfe():
    """Würfe 4, 2, 6, 1, 3: die Liste mit diesen fünf Würfen"""
    _pruefe([4, 2, 6, 1, 3])

def test_letzter_wurf_aendert():
    """Würfe 6, 6, 1, 1, 6: die Liste mit diesen fünf Würfen"""
    _pruefe([6, 6, 1, 1, 6])
