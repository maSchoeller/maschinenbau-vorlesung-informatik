def _pruefe(text, soll):
    pruefe_ausgabe([text], woerter=[soll], bei="Bei %s" % text)
    aus = run_program([text])
    ab = run_program.__globals__.get("_NACH_EINGABE", [0])[0]
    if len([z for z in zeilen(aus[ab:]) if z != soll and soll.startswith(z)]) > 1:
        fehler("Der Text erscheint nach jedem Zeichen", tipp="print steht nach der Schleife, ohne Einrückung.")

def test_hallo():
    """HALLO wird HALEWALLOLEWO"""
    _pruefe("HALLO", "HALEWALLOLEWO")

def test_baum():
    """Jeder Selbstlaut einzeln: BAUM wird BALEWAULEWUM"""
    _pruefe("BAUM", "BALEWAULEWUM")

def test_satz():
    """DU UND ICH wird DULEWU ULEWUND ILEWICH"""
    _pruefe("DU UND ICH", "DULEWU ULEWUND ILEWICH")
