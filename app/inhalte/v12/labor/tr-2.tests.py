# Geprüft wird die Zahl der Sechsen (in einer Zeile mit dem Wort „Sechsen“), nicht der Satz drumherum.

def _pruefe(werte, soll):
    try:
        z, aufrufe = mit_zufall(werte)
    except AssertionError as e:
        t = str(e)
        if "name 'wuerfe' is not defined" in t:
            raise AssertionError("Lege die Liste wuerfe vor der Schleife an: wuerfe = []\n" + t)
        raise
    if aufrufe != [(1, 6)] * 6:
        fehler("randint %d-mal aufgerufen statt 6-mal" % len(aufrufe) if len(aufrufe) != 6 else "randint%s statt randint(1, 6)" % (aufrufe[0],),
               tipp="Der Rechner würfelt genau sechsmal mit random.randint(1, 6).")
    pruefe_ausgabe([], zufall=werte, woerter=[("sechs", "6er", "die 6", "eine 6")], zahlen=[soll],
                   tipps={len(werte): "Das ist die Zahl aller Würfe. Gezählt werden nur die Sechsen."})

def test_drei_sechsen():
    """Würfe 3, 6, 6, 1, 4, 6: drei Sechsen"""
    _pruefe([3, 6, 6, 1, 4, 6], 3)

def test_eine_sechs_am_ende():
    """Würfe 1, 2, 3, 4, 5, 6: eine Sechs"""
    _pruefe([1, 2, 3, 4, 5, 6], 1)

def test_grenzfall_keine_sechs():
    """Grenzfall Würfe 2, 2, 2, 2, 2, 2: keine Sechs"""
    _pruefe([2, 2, 2, 2, 2, 2], 0)

def test_grenzfall_nur_sechsen():
    """Grenzfall Würfe 6, 6, 6, 6, 6, 6: sechs Sechsen"""
    _pruefe([6, 6, 6, 6, 6, 6], 6)

def test_sechs_steht_vorn():
    """Würfe 6, 1, 1, 1, 1, 1: eine Sechs"""
    _pruefe([6, 1, 1, 1, 1, 1], 1)
