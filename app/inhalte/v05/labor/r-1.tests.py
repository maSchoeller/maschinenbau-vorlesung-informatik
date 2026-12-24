def test_paket():
    """Das Paket steht am Ende auf dem Zielfeld"""
    pruefe_pakete()

def test_stand():
    """Der Roboter steht am Ende auf dem Zielfeld"""
    pruefe_position(spalte=9, zeile=5)

def test_kurz():
    """Höchstens 7 Befehlszeilen"""
    pruefe_zeilen(7)
