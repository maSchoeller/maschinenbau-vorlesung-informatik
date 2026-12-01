# Geprüft wird die Tageszeit, nicht der Satz drumherum: Die richtige Tageszeit steht in der Ausgabe, keine der anderen drei.
TAGESZEITEN = ["Nacht", "Vormittag", "Nachmittag", "Abend"]

def _pruefe(stunde, soll):
    pruefe_ausgabe([stunde], woerter=[soll], nicht=[t for t in TAGESZEITEN if t != soll],
                   bei="Bei der Stunde %s" % stunde, beispiel=soll)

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
