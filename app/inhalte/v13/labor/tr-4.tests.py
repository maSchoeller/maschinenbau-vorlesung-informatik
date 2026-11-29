def _pruefe(liste):
    try:
        out, ns = mit_liste("wuerfe", liste)
    except AssertionError as e:
        t = str(e)
        if "IndexError" in t:
            raise AssertionError("Eine 6 braucht den Platz 5: Die Liste beginnt bei 0.\n" + t)
        raise
    z = zeilen(out)
    soll = ["%d: %d mal" % (k, liste.count(k)) for k in range(1, 7)]
    hilfe = ""
    if z and z[0].startswith("0:"):
        hilfe = "\nDie Zeilen sollen mit 1 beginnen."
    assert z == soll, "Bei wuerfe = %s sollen diese Zeilen erscheinen:\n%s\nDein Programm gibt aus:\n%s%s" % (liste, ausgabe_text(soll), ausgabe_text(z), hilfe)

def test_beispiel():
    """wuerfe = [4, 6, 2, 6, 1]: 1: 1 mal bis 6: 2 mal"""
    _pruefe([4, 6, 2, 6, 1])

def test_grenzfall_eins():
    """Grenzfall wuerfe = [1]: 1: 1 mal, sonst 0 mal"""
    _pruefe([1])

def test_grenzfall_sechs():
    """Grenzfall wuerfe = [6]: 6: 1 mal"""
    _pruefe([6])

def test_viermal_die_drei():
    """wuerfe = [3, 3, 3, 3]: 3: 4 mal"""
    _pruefe([3, 3, 3, 3])
