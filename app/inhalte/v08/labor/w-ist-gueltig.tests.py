def _pruefe(a, b, c, d, p, soll):
    assert "ist_gueltig" in globals(), "Die Funktion ist_gueltig fehlt."
    erg = ist_gueltig(a, b, c, d, p)
    assert erg is not None, "ist_gueltig(%d, %d, %d, %d, %d) gibt None zurück. Die Funktion braucht in jedem Zweig ein return." % (a, b, c, d, p)
    assert erg is soll, "ist_gueltig(%d, %d, %d, %d, %d) soll %s ergeben. Bei dir kommt %r heraus." % (a, b, c, d, p, soll, erg)

def test_richtig():
    """1 2 3 4 mit Prüfziffer 8 ist gültig"""
    _pruefe(1, 2, 3, 4, 8, True)

def test_dreher_faellt_auf():
    """2 1 3 4 mit Prüfziffer 8 ist ungültig (Dreher der ersten zwei Ziffern)"""
    _pruefe(2, 1, 3, 4, 8, False)

def test_dreher_mit_pruefziffer_faellt_auf():
    """1 2 3 8 mit Prüfziffer 4 ist ungültig (Dreher der letzten Ziffer und der Prüfziffer)"""
    _pruefe(1, 2, 3, 8, 4, False)

def test_falsche_pruefziffer():
    """1 2 3 4 mit Prüfziffer 3 ist ungültig"""
    _pruefe(1, 2, 3, 4, 3, False)

def test_pruefziffer_null():
    """Grenzfall 0 0 0 0 mit Prüfziffer 0 ist gültig"""
    _pruefe(0, 0, 0, 0, 0, True)

def test_summe_endet_auf_null():
    """Grenzfall 5 5 5 5: Die Summe 40 endet auf 0, die Prüfziffer ist 0"""
    _pruefe(5, 5, 5, 5, 0, True)

def test_ruft_pruefziffer_auf():
    """ist_gueltig ruft pruefziffer auf, statt selbst zu rechnen"""
    echt = globals()["pruefziffer"]
    globals()["pruefziffer"] = lambda a, b, c, d: 7
    try:
        assert ist_gueltig(1, 2, 3, 4, 7) is True and ist_gueltig(1, 2, 3, 4, 8) is False, "ist_gueltig soll die Funktion pruefziffer aufrufen und deren Ergebnis mit p vergleichen."
    finally:
        globals()["pruefziffer"] = echt
