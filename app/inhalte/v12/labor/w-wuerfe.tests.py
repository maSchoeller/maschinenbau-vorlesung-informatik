def _pruefe(werte):
    z, aufrufe = mit_zufall(werte)
    assert aufrufe == [(1, 6)] * 5, "Der Rechner soll genau fünfmal mit random.randint(1, 6) würfeln. Dein Programm hat randint %s Mal aufgerufen." % len(aufrufe)
    soll = str(list(werte))
    letzte = z[-1] if z else ""
    assert letzte == soll, "Bei den Würfen %s soll als letzte Zeile %s stehen. Dein Programm gibt zuletzt aus: '%s'" % (", ".join(str(w) for w in werte), soll, letzte)

def test_gemischte_wuerfe():
    """Würfe 4, 2, 6, 1, 3: [4, 2, 6, 1, 3]"""
    _pruefe([4, 2, 6, 1, 3])

def test_letzter_wurf_aendert():
    """Würfe 6, 6, 1, 1, 6: [6, 6, 1, 1, 6]"""
    _pruefe([6, 6, 1, 1, 6])
