TIPP = "Gib den entschlüsselten Fahrplan mit print aus. Er beginnt mit V und enthält nur V, L, R, N und A."

def test_ohne_abbruch():
    """Der Roboter fährt den entschlüsselten Plan, ohne anzustoßen"""
    for lauf in fahrten():
        if lauf.abbruch:
            text, hinweis, zeile = lauf.abbruch
            lauf.fehler("Zeile %d: %s" % (zeile, text.replace("RoboterFehler: ", "")), tipp=hinweis or TIPP)

def test_paket():
    """Das Paket steht auf dem Ziel"""
    for lauf in fahrten():
        if not lauf.abbruch and not lauf.spur:
            lauf.fehler("Der Roboter hat keinen Befehl ausgeführt.", tipp=TIPP)
        if not lauf.abbruch and lauf.pakete != lauf.ziele:
            lauf.fehler("Das Paket steht am Ende nicht auf dem Ziel.", tipp=TIPP)
    pruefe_pakete()

def test_stand():
    """Der Roboter steht am Ende auf dem Ziel"""
    pruefe_position(am_ziel=True)
