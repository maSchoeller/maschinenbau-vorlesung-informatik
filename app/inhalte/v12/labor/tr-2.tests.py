# Geprüft wird die Zahl der Sechsen (in einer Zeile mit dem Wort „Sechsen“), nicht der Satz drumherum.

def _pruefe(werte, soll):
    try:
        z, aufrufe = mit_zufall(werte)
    except AssertionError as e:
        t = str(e)
        if "name 'wuerfe' is not defined" in t:
            raise AssertionError("Die Liste wuerfe muss vor der Schleife angelegt werden, am besten leer: wuerfe = []\n" + t)
        raise
    assert aufrufe == [(1, 6)] * 6, "Der Rechner soll genau sechsmal mit random.randint(1, 6) würfeln. Dein Programm hat randint %s Mal aufgerufen." % len(aufrufe)
    pruefe_ausgabe([], zufall=werte, woerter=[("sechs", "6er", "die 6", "eine 6")], zahlen=[soll],
                   tipps={len(werte): "Das ist die Zahl aller Würfe. Gezählt werden nur die Sechsen."},
                   bei="Bei den Würfen %s" % ", ".join(str(w) for w in werte), beispiel="Sechsen: %d" % soll)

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
