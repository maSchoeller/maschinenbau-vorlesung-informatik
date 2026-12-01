def _zeilen_soll(liste):
    return ["%d: %d mal" % (k, liste.count(k)) for k in range(1, 7)]

def _pruefe(liste):
    try:
        out, ns = mit_liste("wuerfe", liste)
    except AssertionError as e:
        t = str(e)
        if "IndexError" in t:
            raise AssertionError("Eine 6 braucht den Platz 5: Die Liste beginnt bei 0. Der Platz für den Wurf w ist w - 1.\n" + t)
        raise
    z = zeilen(out)
    soll = _zeilen_soll(liste)
    hilfe = ""
    if z and z[0].startswith("0:"):
        hilfe = "\nDie Zeilen sollen mit 1 beginnen: Die Augenzahl ist i + 1."
    elif len(z) < 6:
        hilfe = "\nEs sollen sechs Zeilen erscheinen, eine für jede Augenzahl, auch für Zahlen ohne Wurf."
    assert z == soll, "Bei wuerfe = %s sollen diese Zeilen erscheinen:\n%s\nDein %s gibt aus:\n%s%s" % (liste, ausgabe_text(soll), "Programm", ausgabe_text(z), hilfe)

def test_gemischte_wuerfe():
    """wuerfe = [2, 5, 2, 6, 1, 2, 5]: 1: 1 mal, 2: 3 mal, 5: 2 mal, 6: 1 mal"""
    _pruefe([2, 5, 2, 6, 1, 2, 5])

def test_grenzfall_ein_wurf():
    """Grenzfall wuerfe = [4]: 4: 1 mal, sonst 0 mal"""
    _pruefe([4])

def test_grenzfall_letzter_platz():
    """Grenzfall wuerfe = [6, 6, 6]: 6: 3 mal"""
    _pruefe([6, 6, 6])

def test_grenzfall_erster_platz():
    """Grenzfall wuerfe = [1, 1, 1, 1]: 1: 4 mal"""
    _pruefe([1, 1, 1, 1])

def test_letzter_wurf_aendert():
    """wuerfe = [3, 3, 3, 5]: 3: 3 mal, 5: 1 mal"""
    _pruefe([3, 3, 3, 5])
