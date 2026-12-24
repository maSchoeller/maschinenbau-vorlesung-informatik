def soll_spalte(lager):
    for spalte in range(3, lager.spalten + 1):
        if (spalte, 1) in lager.regale and (spalte, 3) in lager.regale:
            return spalte, True
    return lager.spalten, False

def test_ohne_abbruch():
    """Der Roboter fährt in jedem Lager ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_paket():
    """Das Paket steht auf dem engen Feld, ohne enges Feld auf dem letzten"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        spalte, eng = soll_spalte(lauf.start)
        if lauf.traegt:
            lauf.fehler("Der Roboter trägt das Paket am Ende noch.",
                        tipp="Fragt er auf jedem Feld des Gangs nach beiden Seiten?" if eng else "In diesem Lager ist kein Feld eng. Was soll dann passieren?")
        elif lauf.pakete != {(spalte, 2)}:
            lauf.fehler("Das Paket steht nicht auf dem Feld mit Regalen auf beiden Seiten." if eng else
                        "In diesem Lager ist kein Feld eng, das Paket gehört auf das letzte Feld.")

def test_ende():
    """Der Roboter steht am Ende auf dem letzten Feld des Gangs"""
    pruefe_position(spalte=lambda lager: lager.spalten, zeile=2)
