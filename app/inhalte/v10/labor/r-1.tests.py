# Drei Lager: Paket vorn, hinten und direkt daneben.

def test_paket():
    """Der Roboter hat in jedem Lager das Paket"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        if not lauf.traegt:
            lauf.fehler("Der Roboter trägt am Ende kein Paket.", tipp="Steht am Ende ein nimm()?")

def test_weg():
    """Er merkt am Schild, ob die Richtung stimmt"""
    for lauf in fahrten():
        start = lauf.start.schilder[(lauf.start.start[0], lauf.start.start[1])]
        schritte = sum(1 for s in lauf.spur if s["a"] == "vor")
        if schritte > int(start) + 2:
            lauf.fehler("Der Roboter fährt %d Felder, höchstens %d reichen." % (schritte, int(start) + 2),
                        tipp="Vergleich nach dem ersten Schritt die neue Zahl mit der alten.")
