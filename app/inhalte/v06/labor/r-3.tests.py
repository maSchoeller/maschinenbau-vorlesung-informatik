# Zwei Hallen: 10 und 9 Felder breit. Die Farben sind frei, das Muster zählt.

def test_muster():
    """Ein Schachbrettmuster, oben links gefärbt"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        felder = [(s, z) for z in range(1, lauf.start.zeilen + 1) for s in range(1, lauf.start.spalten + 1)]
        dunkel = lauf.farben.get((1, 1))
        if dunkel is None:
            lauf.fehler("Das Feld oben links ist noch nicht gefärbt.")
            continue
        hell = lauf.farben.get((2, 1))
        falsch = [p for p in felder if lauf.farben.get(p) != (dunkel if (p[0] + p[1]) % 2 == 0 else hell)]
        if hell == dunkel:
            lauf.fehler("Nebeneinander liegende Felder sehen gleich aus.")
        elif falsch:
            s, z = falsch[0]
            lauf.fehler("Das Muster stimmt in Spalte %d, Zeile %d nicht." % (s, z))
