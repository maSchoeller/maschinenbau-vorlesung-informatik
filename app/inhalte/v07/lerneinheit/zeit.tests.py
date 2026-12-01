def _pruefe(zehntel, soll):
    assert "zeit" in globals(), "Die Funktion zeit fehlt."
    erg = zeit(zehntel)
    assert erg is not None, "zeit(%d) gibt None zurück. Die Funktion braucht ein return, print zeigt nur an." % zehntel
    assert erg == soll, "zeit(%d) soll genau %r ergeben. Bei dir kommt %r heraus. Zähl in ganzen Zehnteln und teile erst am Ende durch 10." % (zehntel, soll, erg)

def test_eine_stunde():
    """36000 Zehntel sind genau 3600.0 Sekunden"""
    _pruefe(36000, 3600.0)

def test_eine_sekunde():
    """10 Zehntel sind genau 1.0 Sekunden"""
    _pruefe(10, 1.0)

def test_krumme_zeit():
    """25 Zehntel sind genau 2.5 Sekunden"""
    _pruefe(25, 2.5)

def test_ein_zehntel():
    """1 Zehntel ist genau 0.1 Sekunden"""
    _pruefe(1, 0.1)

def test_sieben_zehntel():
    """7 Zehntel sind genau 0.7 Sekunden"""
    _pruefe(7, 0.7)

def test_grenzfall_null():
    """Grenzfall 0 Zehntel: 0 Sekunden"""
    _pruefe(0, 0)
