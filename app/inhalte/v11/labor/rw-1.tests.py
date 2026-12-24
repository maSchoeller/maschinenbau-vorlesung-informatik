TIPP = "Spiel die Fahrt ab und vergleich sie Zeichen für Zeichen mit dem Fahrplan. Eine Ziffer gilt nur für das eine V direkt danach."

def test_ohne_abbruch():
    """Der Roboter fährt den Plan, ohne anzustoßen"""
    for lauf in fahrten():
        if lauf.abbruch:
            text, hinweis, zeile = lauf.abbruch
            lauf.fehler("Zeile %d: %s" % (zeile, text.replace("RoboterFehler: ", "")), tipp=hinweis or TIPP)

def test_paket():
    """Das Paket steht auf dem Ziel"""
    for lauf in fahrten():
        if not lauf.abbruch and lauf.pakete != lauf.ziele:
            lauf.fehler("Das Paket steht am Ende nicht auf dem Ziel.", tipp=TIPP if lauf.spur else None)
    pruefe_pakete()

def test_stand():
    """Der Roboter steht am Ende auf dem Ziel"""
    pruefe_position(am_ziel=True)
