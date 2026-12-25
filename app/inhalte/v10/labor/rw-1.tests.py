# Verglichen werden die gefahrenen Felder mit dem Weg an der rechten Wand. Drehungen sind egal.

_NACH = ((0, -1), (1, 0), (0, 1), (-1, 0))

def _weg_rechts(w):
    spalte, zeile, blick = w.start
    weg = []
    while (spalte, zeile) not in w.ziele and len(weg) < 400:
        for dreh in (1, 0, 3, 2):
            r = (blick + dreh) % 4
            p = (spalte + _NACH[r][0], zeile + _NACH[r][1])
            if 1 <= p[0] <= w.spalten and 1 <= p[1] <= w.zeilen and p not in w.regale:
                break
        spalte, zeile, blick = p[0], p[1], r
        weg.append(p)
    return weg

def test_ohne_abbruch():
    """Der Roboter stößt nirgends an und kommt zu einem Ende"""
    pruefe_ohne_abbruch()

def test_ziel():
    """Am Ende steht er auf dem Ziel"""
    pruefe_position(am_ziel=True)

def test_rechte_wand():
    """Er behält die ganze Zeit die Wand an seiner rechten Seite"""
    for lauf in fahrten():
        soll = _weg_rechts(lauf.start)
        ist = [(s["s"], s["y"]) for s in lauf.spur if s["a"] == "vor"]
        for nr, (a, b) in enumerate(zip(ist, soll), 1):
            if a != b:
                lauf.fehler("Beim %d. Feld lässt er die rechte Wand los." % nr,
                            tipp="Welche Richtung probiert er zuerst, welche danach?")
        if len(ist) < len(soll):
            lauf.fehler("Der Weg an der rechten Wand ist noch nicht zu Ende gefahren.")
        if len(ist) > len(soll):
            lauf.fehler("Er fährt nach dem Ziel noch weiter.", tipp="Frag vor jedem Feld, ob er schon auf dem Ziel steht.")
