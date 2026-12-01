# Geprüft werden die fünf Würfe in der richtigen Reihenfolge (als Liste oder hintereinander), nicht der Wortlaut.

def _pruefe(werte):
    z, aufrufe = mit_zufall(werte)
    assert aufrufe == [(1, 6)] * 5, "Der Rechner soll genau fünfmal mit random.randint(1, 6) würfeln. Dein Programm hat randint %s Mal aufgerufen." % len(aufrufe)
    pruefe_ausgabe([], zufall=werte, zahlen=werte,
                   bei="Bei den Würfen %s" % ", ".join(str(w) for w in werte), beispiel=str(list(werte)))

def test_gemischte_wuerfe():
    """Würfe 4, 2, 6, 1, 3: die Liste mit diesen fünf Würfen"""
    _pruefe([4, 2, 6, 1, 3])

def test_letzter_wurf_aendert():
    """Würfe 6, 6, 1, 1, 6: die Liste mit diesen fünf Würfen"""
    _pruefe([6, 6, 1, 1, 6])
