def test_paket():
    """Das Paket steht auf dem Ziel"""
    pruefe_pakete()

def test_zeilen():
    """Höchstens 23 Befehlszeilen"""
    pruefe_zeilen(23, tipp="Jede Drehung kostet eine Zeile. Vergleich die Wege: Auf welchem dreht er sich seltener?")
