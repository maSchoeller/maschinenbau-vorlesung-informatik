# Vier Regale, immer gleich. Die Pakete liegen in jedem Lager anders.

def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_slalom():
    """Er fährt an den Regalen abwechselnd oben und unten vorbei"""
    pruefe_ohne_abbruch()
    richtig = [(2, 1), (4, 3), (6, 1), (8, 3)]
    falsch = [(2, 3), (4, 1), (6, 3), (8, 1)]
    for lauf in fahrten():
        for nr in range(4):
            if falsch[nr] in lauf.besucht or richtig[nr] not in lauf.besucht:
                seite = "oben" if nr % 2 == 0 else "unten"
                lauf.fehler("Am %d. Regal von links soll der Roboter %s vorbeifahren, und nur dort." % (nr + 1, seite))
                break

def test_ecke():
    """Er steht am Ende in der oberen rechten Ecke"""
    pruefe_position(spalte=9, zeile=1)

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
            lauf.fehler("Es erscheinen %d Zeilen mit Zahlen statt einer." % len(mit_zahl), tipp="Ausgegeben wird erst, wenn die Fahrt zu Ende ist.")
        elif len(zahlen(mit_zahl[0])) > 1:
            lauf.fehler("In der Ausgabe steht mehr als eine Zahl: %s" % mit_zahl[0])
        elif zahlen(mit_zahl[0]) != [soll]:
            lauf.fehler("Die ausgegebene Zahl passt nicht zu diesem Lager: %s" % mit_zahl[0],
                        tipp="Auf jedem Feld des Wegs kann ein Paket liegen. Fragst du nach jedem vor()?")

def test_zeilen():
    """Höchstens 20 Befehlszeilen"""
    pruefe_zeilen(20, tipp="Vergleich die geraden Strecken des Wegs miteinander. Was ist gleich, was ist anders?")
