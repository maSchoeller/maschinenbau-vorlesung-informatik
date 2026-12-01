def _pruefe(stunde, soll):
    z = zeilen(run_program([str(stunde)]))
    letzte = z[-1] if z else ""
    assert letzte.lower() == soll.lower(), "Bei der Stunde %s soll zuletzt '%s' stehen. Dein Programm gibt zuletzt aus: '%s'" % (stunde, soll, letzte)

def test_nacht():
    """Stunde 0 und 5: Nacht"""
    _pruefe(0, "Nacht")
    _pruefe(5, "Nacht")

def test_grenzfall_6():
    """Grenzfall Stunde 6 und 11: Vormittag"""
    _pruefe(6, "Vormittag")
    _pruefe(11, "Vormittag")

def test_grenzfall_12():
    """Grenzfall Stunde 12 und 17: Nachmittag"""
    _pruefe(12, "Nachmittag")
    _pruefe(17, "Nachmittag")

def test_grenzfall_18():
    """Grenzfall Stunde 18 und 23: Abend"""
    _pruefe(18, "Abend")
    _pruefe(23, "Abend")
