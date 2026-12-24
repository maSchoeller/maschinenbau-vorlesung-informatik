def vollster_eingang(lager):
    anzahlen = {}
    spalte = 1
    while spalte <= lager.spalten and (spalte, lager.zeilen) not in lager.regale:
        anzahlen[spalte] = sum(1 for p in lager.pakete if p[0] == spalte)
        spalte = spalte + 2
    return max(anzahlen, key=lambda s: anzahlen[s])

def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_eingang():
    """Am Ende steht er am Eingang des vollsten Gangs, bei Gleichstand am ersten"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        soll = vollster_eingang(lauf.start)
        if lauf.zeile != lauf.start.zeilen:
            lauf.fehler("Der Roboter steht am Ende nicht auf dem Fahrweg in der untersten Reihe.")
        elif lauf.spalte != soll:
            lauf.fehler("Der Roboter steht am Ende in Spalte %d. Das ist nicht der Eingang des vollsten Gangs." % lauf.spalte,
                        tipp="Zähl in diesem Lager selbst nach. Haben mehrere Gänge gleich viele, gilt der erste von links.")
