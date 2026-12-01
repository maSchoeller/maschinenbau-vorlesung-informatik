# Geprüft werden die beiden Zahlen (Punkte und übrige Würfe) in einer Zeile, nicht der Wortlaut.

def _pruefe(wuerfe, ziel, punkte, uebrig):
    pruefe_ausgabe([wuerfe, ziel], zahlen=[punkte, uebrig], ungeordnet=True,
                   tipps={punkte + 5: "Das Spiel läuft einen Wurf zu lang. Prüf, wann die Schleife endet.",
                          uebrig - 1: "Das Spiel endet einen Wurf zu früh. Prüf, wann die Schleife endet."},
                   bei="Bei %s Würfen und dem Ziel %s" % (wuerfe, ziel),
                   beispiel="Punkte: %s, Würfe übrig: %s" % (punkte, uebrig))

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
