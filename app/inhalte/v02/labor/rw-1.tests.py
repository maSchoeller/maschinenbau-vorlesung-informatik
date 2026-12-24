def test_paket():
    """Ein Paket steht auf dem Ziel"""
    pruefe_pakete()

def test_richtiges_paket():
    """Das Ersatzpaket bleibt liegen, wenn vorne eines liegt"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        if (3, 3) in lauf.start.pakete and (3, 1) not in lauf.pakete:
            lauf.fehler("Das Ersatzpaket wurde geholt, obwohl zwei Felder vor dem Start eines liegt.")

def test_zeilen():
    """Höchstens 27 Befehlszeilen"""
    pruefe_zeilen(27, tipp="Welcher Teil der Fahrt ist in beiden Fällen gleich? Er muss nur einmal im Programm stehen.")
