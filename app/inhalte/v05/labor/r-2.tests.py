# Jedes Lager wird für sich gefahren; geprüft wird die Zahl, die das Programm dort am Ende ausgibt.

def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_ganzer_gang():
    """Der Roboter war am Ende des Gangs"""
    pruefe_besucht([(10, 2)])

def test_anzahl():
    """Am Ende steht in jedem Lager die richtige Zahl der Pakete, einmal"""
    pruefe_ohne_abbruch()
    lager = run_program.__globals__
    for lauf in fahrten():
        lager["_WELT"][0] = lauf.nr
        try:
            text = run_program([])
        finally:
            lager["_WELT"][0] = 0
        soll = len(lauf.start.pakete)
        mit_zahl = [z for z in zeilen(text) if zahlen(z)]
        if not mit_zahl:
            lauf.fehler("Es wird keine Zahl ausgegeben.")
        elif len(mit_zahl) > 1:
            lauf.fehler("Es erscheinen %d Zeilen mit Zahlen statt einer." % len(mit_zahl), tipp="Ausgegeben wird erst, wenn der Gang zu Ende ist.")
        elif soll not in zahlen(mit_zahl[0]):
            lauf.fehler("%d Pakete erwartet, ausgegeben wurde: %s" % (soll, mit_zahl[0]),
                        tipp="Auf dem letzten Feld fragt der Roboter nicht mehr. Erst fahren, dann fragen." if soll - 1 in zahlen(mit_zahl[0]) else None)
