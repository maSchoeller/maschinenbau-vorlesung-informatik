def _pruefe(text, soll):
    pruefe_ausgabe([text], woerter=[soll], bei="Bei %s" % text)

def test_hallo():
    """HALLO wird HALEWALLOLEWO"""
    _pruefe("HALLO", "HALEWALLOLEWO")

def test_baum():
    """Jeder Selbstlaut einzeln: BAUM wird BALEWAULEWUM"""
    _pruefe("BAUM", "BALEWAULEWUM")

def test_satz():
    """DU UND ICH wird DULEWU ULEWUND ILEWICH"""
    _pruefe("DU UND ICH", "DULEWU ULEWUND ILEWICH")
