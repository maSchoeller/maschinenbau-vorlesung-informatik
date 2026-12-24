def hinter_dem_tunnel(lager):
    def eng(spalte):
        return (spalte, 1) in lager.regale and (spalte, 3) in lager.regale
    spalte = 1
    while not eng(spalte):
        spalte = spalte + 1
    while eng(spalte):
        spalte = spalte + 1
    return spalte

def test_ohne_abbruch():
    """Der Roboter fährt in jedem Lager ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_paket():
    """Das Paket steht auf dem ersten Feld hinter dem Tunnel"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        spalte = hinter_dem_tunnel(lauf.start)
        if lauf.traegt:
            lauf.fehler("Der Roboter trägt das Paket am Ende noch.")
        elif lauf.pakete and (min(lauf.pakete)[0], 1) in lauf.start.regale and (min(lauf.pakete)[0], 3) in lauf.start.regale:
            lauf.fehler("Das Paket steht noch im Tunnel, nicht dahinter.")
        elif lauf.pakete != {(spalte, 2)}:
            lauf.fehler("Das Paket steht nicht auf dem ersten Feld hinter dem Tunnel.",
                        tipp="Im Tunnel stehen auf beiden Seiten Regale. Ein Regal auf nur einer Seite ist noch kein Tunnel.")
