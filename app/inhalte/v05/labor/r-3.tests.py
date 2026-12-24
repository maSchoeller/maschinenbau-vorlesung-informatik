# Jedes Lager wird für sich gefahren; der Gang ist jedes Mal anders lang.

def test_am_ende():
    """Der Roboter steht am Ende des Gangs"""
    pruefe_position(am_ziel=True)

def test_anzahl():
    """Am Ende steht in jedem Lager die Zahl der gefahrenen Felder, einmal"""
    pruefe_ohne_abbruch()
    lager = run_program.__globals__
    for lauf in fahrten():
        lager["_WELT"][0] = lauf.nr
        try:
            text = run_program([])
        finally:
            lager["_WELT"][0] = 0
        soll = min(s for s, z in lauf.ziele) - lauf.start.start[0]
        mit_zahl = [z for z in zeilen(text) if zahlen(z)]
        if not mit_zahl:
            lauf.fehler("Es wird keine Zahl ausgegeben.")
        elif len(mit_zahl) > 1:
            lauf.fehler("Es erscheinen %d Zeilen mit Zahlen statt einer." % len(mit_zahl), tipp="Ausgegeben wird erst, wenn er angekommen ist.")
        elif soll not in zahlen(mit_zahl[0]):
            lauf.fehler("%d Felder erwartet, ausgegeben wurde: %s" % (soll, mit_zahl[0]))
