# Die Lager sind unterschiedlich breit, eines hat nur eine Spalte. Die Farbe ist frei.

def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_treppe():
    """In jeder Spalte sind von unten so viele Felder bemalt wie ihre Nummer"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        unten = lauf.start.zeilen
        for spalte in range(1, lauf.start.spalten + 1):
            ist = {reihe for s, reihe in lauf.farben if s == spalte}
            soll = set(range(unten - spalte + 1, unten + 1))
            if ist != soll:
                if len(ist) == len(soll):
                    problem = "Die Felder in Spalte %d beginnen nicht unten oder haben Lücken." % spalte
                else:
                    problem = "In Spalte %d sind %d Felder bemalt, es sollen %d sein." % (spalte, len(ist), spalte)
                lauf.fehler(problem)
                break
