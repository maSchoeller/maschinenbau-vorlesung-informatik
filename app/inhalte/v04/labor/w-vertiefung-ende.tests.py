def _pruefe(wuerfe, ziel, punkte, uebrig):
    z = zeilen(run_program([str(wuerfe), str(ziel)]))
    letzte = z[-1] if z else ""
    soll = "Punkte: %s, Würfe übrig: %s" % (punkte, uebrig)
    assert letzte.lower() == soll.lower(), "Bei %s Würfen und dem Ziel %s soll zuletzt '%s' stehen. Dein Programm gibt zuletzt aus: '%s'" % (wuerfe, ziel, soll, letzte)

def test_ziel_zuerst():
    """3 Würfe, Ziel 10: nach 2 Würfen ist das Ziel erreicht, ein Wurf bleibt übrig"""
    _pruefe(3, 10, 10, 1)

def test_wuerfe_zuerst():
    """2 Würfe, Ziel 20: nach 2 Würfen sind die Würfe aufgebraucht, das Ziel wird nicht erreicht"""
    _pruefe(2, 20, 10, 0)

def test_ein_wurf():
    """3 Würfe, Ziel 5: schon nach einem Wurf ist das Ziel erreicht"""
    _pruefe(3, 5, 5, 2)

def test_ziel_drueber():
    """4 Würfe, Ziel 12: nach 3 Würfen sind es 15 Punkte, ein Wurf bleibt übrig"""
    _pruefe(4, 12, 15, 1)

def test_grenzfall_ein_wurf_uebrig():
    """Grenzfall 1 Wurf, Ziel 100: ein Wurf, dann ist Schluss"""
    _pruefe(1, 100, 5, 0)

def test_grenzfall_kein_wurf():
    """Grenzfall 0 Würfe: die Schleife läuft gar nicht"""
    _pruefe(0, 10, 0, 0)
