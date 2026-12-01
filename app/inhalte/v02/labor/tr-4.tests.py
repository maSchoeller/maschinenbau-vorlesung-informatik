# Geprüft wird die Entscheidung: Einsteigen oder zu klein, nicht der genaue Satz.

def _pruefe(groesse, einsteigen):
    if einsteigen:
        pruefe_ausgabe([groesse], woerter=["Einsteigen"], nicht=["zu klein"], bei="Bei %s cm" % groesse, beispiel="Einsteigen")
    else:
        pruefe_ausgabe([groesse], woerter=["zu klein"], nicht=["Einsteigen"], bei="Bei %s cm" % groesse, beispiel="Leider zu klein")

def test_grenzfall():
    """Grenzfall 140 cm: Einsteigen"""
    _pruefe(140, True)

def test_zu_klein():
    """139 cm: zu klein"""
    _pruefe(139, False)

def test_gross():
    """150 cm: Einsteigen"""
    _pruefe(150, True)
