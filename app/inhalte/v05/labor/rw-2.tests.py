# Die größte Lücke liegt mal am Anfang, mal in der Mitte, mal am Ende, und einmal ist alles leer.

def groesste_luecke(lager):
    beste, jetzt = [], []
    for spalte in range(2, lager.spalten + 1):
        jetzt = [] if (spalte, 1) in lager.pakete else jetzt + [spalte]
        if len(jetzt) > len(beste):
            beste = jetzt
    return beste

def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_zahl():
    """Am Ende steht in jedem Lager die richtige Länge, einmal"""
    pruefe_ohne_abbruch()
    lager = run_program.__globals__
    for lauf in fahrten():
        lager["_WELT"][0] = lauf.nr
        try:
            text = run_program([])
        finally:
            lager["_WELT"][0] = 0
        soll = len(groesste_luecke(lauf.start))
        mit_zahl = [z for z in zeilen(text) if zahlen(z)]
        if not mit_zahl:
            lauf.fehler("Es wird keine Zahl ausgegeben.")
        elif len(mit_zahl) > 1:
            lauf.fehler("Es erscheinen %d Zeilen mit Zahlen statt einer." % len(mit_zahl), tipp="Ausgegeben wird erst, wenn alle 9 Felder abgefahren sind.")
        elif len(zahlen(mit_zahl[0])) > 1:
            lauf.fehler("In der Ausgabe steht mehr als eine Zahl: %s" % mit_zahl[0])
        elif zahlen(mit_zahl[0]) != [soll]:
            lauf.fehler("Die ausgegebene Länge stimmt hier nicht: %s" % mit_zahl[0],
                        tipp="Geh dieses Lager Feld für Feld durch und schreib auf, welchen Wert deine Variablen nach jedem Feld haben.")

def test_platz():
    """Der Roboter steht am Ende in der größten Lücke"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        if lauf.spalte not in groesste_luecke(lauf.start):
            lauf.fehler("Der Roboter steht am Ende in Spalte %d. Das ist nicht die größte Lücke." % lauf.spalte)

def test_pakete():
    """Alle Pakete liegen noch da, wo sie waren"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        if lauf.pakete != lauf.start.pakete:
            lauf.fehler("Mindestens ein Paket liegt nicht mehr an seinem Platz.")
