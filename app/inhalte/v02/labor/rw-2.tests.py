def test_paket():
    """Das Paket steht auf dem Ziel"""
    pruefe_pakete()

def test_gerade():
    """Ist der gerade Weg frei, nimmt er ihn"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        for feld in [(3, 5), (6, 3)]:
            if feld not in lauf.start.regale and feld not in lauf.besucht:
                lauf.fehler("In Spalte %d, Reihe %d ist kein Regal, trotzdem fährt der Roboter außen herum." % feld,
                            tipp="Frag an beiden Stellen mit frei(), bevor du dich für einen Weg entscheidest.")

def test_zeilen():
    """Höchstens 37 Befehlszeilen"""
    pruefe_zeilen(37, tipp="Welche Stücke der Fahrt stehen bei dir mehrmals? Hängt die zweite Entscheidung wirklich von der ersten ab?")
