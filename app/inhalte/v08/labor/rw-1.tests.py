def halt_felder(lager):
    return {feld for feld, text in lager.schilder.items() if text == "halt"}

def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_paket():
    """Das Paket steht auf einem Feld mit dem Schild halt"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        if lauf.traegt:
            lauf.fehler("Der Roboter trägt das Paket am Ende noch.")
        elif not lauf.pakete <= halt_felder(lauf.start):
            lauf.fehler("Das Paket steht nicht bei „halt“.")

def test_stand():
    """Der Roboter bleibt am richtigen Schild halt stehen"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        hier = (lauf.spalte, lauf.zeile)
        if hier not in halt_felder(lauf.start) or hier not in lauf.pakete:
            lauf.fehler("Der Roboter steht am Ende in Spalte %d, Reihe %d. Dort sollte er nicht stehen bleiben." % hier)
