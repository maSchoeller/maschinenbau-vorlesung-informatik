def test_paket():
    """Das Paket ist am Ende beim Startfeld: im Greifer oder dort abgelegt"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        if not lauf.traegt and lauf.start.start[:2] not in lauf.pakete:
            lauf.fehler("Der Roboter hat das Paket nicht zum Startfeld gebracht.", tipp="Fahr den Schildern nach, bis paket_da() True ist, und nimm das Paket.")

def test_start():
    """Am Ende steht er wieder auf seinem Startfeld"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        if (lauf.spalte, lauf.zeile) != lauf.start.start[:2]:
            lauf.fehler("Der Roboter steht am Ende in Spalte %d, Reihe %d. Dort ist er nicht losgefahren." % (lauf.spalte, lauf.zeile))

def test_derselbe_weg():
    """Auf dem Rückweg betritt er nur Felder des Hinwegs"""
    for lauf in fahrten():
        if lauf.abbruch and any(schritt["a"] == "nimm" for schritt in lauf.spur):
            lauf.fehler("Auf dem Rückweg kommt der Roboter vom Hinweg ab und stößt an.",
                        tipp="Vergleich die erste Drehung nach dem Umdrehen mit der letzten vor dem Paket.")
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        hinweg = {lauf.start.start[:2]}
        mit_paket = False
        for schritt in lauf.spur:
            if schritt["a"] == "nimm":
                mit_paket = True
            elif schritt["a"] == "vor":
                feld = (schritt["s"], schritt["y"])
                if not mit_paket:
                    hinweg.add(feld)
                elif feld not in hinweg:
                    lauf.fehler("Auf dem Rückweg fährt der Roboter auf Spalte %d, Reihe %d. Dort war er auf dem Hinweg nicht." % feld,
                                tipp="Die letzte Bewegung des Hinwegs ist die erste, die er rückgängig macht.")

def test_boden():
    """Er malt nichts auf den Boden"""
    for lauf in fahrten():
        if lauf.farben != lauf.start.farben:
            lauf.fehler("Der Roboter hat den Boden gefärbt. In dieser Aufgabe soll er nichts malen.")
