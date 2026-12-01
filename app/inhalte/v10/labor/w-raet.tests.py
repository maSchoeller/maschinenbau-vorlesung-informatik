def _antworten(geheim):
    # So antwortest du, wenn du dir die Zahl geheim gedacht hast: größer, kleiner oder richtig.
    unten, oben = 1, 100
    liste = []
    while True:
        tipp = int((unten + oben) / 2)
        if tipp == geheim:
            liste.append("richtig")
            return liste
        if tipp < geheim:
            liste.append("größer")
            unten = tipp + 1
        else:
            liste.append("kleiner")
            oben = tipp - 1

def _pruefe(geheim):
    ant = _antworten(geheim)
    z = zeilen(run_program(ant))
    letzte = z[-1] if z else ""
    soll = "Gefunden nach %d Versuchen" % len(ant)
    assert letzte.lower() == soll.lower(), "Bei deiner Zahl %d sind es %d Versuche (Antworten: %s). Dein Programm gibt zuletzt aus: '%s'" % (geheim, len(ant), ", ".join(ant), letzte)

def test_sofort():
    """Deine Zahl ist 50: der erste Tipp trifft, 1 Versuch"""
    _pruefe(50)

def test_mitte_oben():
    """Deine Zahl ist 80: größer, größer, kleiner, kleiner, größer, größer, richtig, 7 Versuche"""
    _pruefe(80)

def test_grenzfall_eins():
    """Grenzfall Deine Zahl ist 1: fünfmal kleiner, dann richtig, 6 Versuche"""
    _pruefe(1)

def test_grenzfall_hundert():
    """Grenzfall Deine Zahl ist 100: sechsmal größer, dann richtig, 7 Versuche"""
    _pruefe(100)

def test_hoechstens_sieben():
    """Jede Zahl von 1 bis 100 findet der Rechner in höchstens 7 Versuchen"""
    for geheim in range(1, 101):
        ant = _antworten(geheim)
        assert len(ant) <= 7, "Der Rechner braucht bei %d mehr als 7 Versuche. Tippt er immer die Mitte?" % geheim
        z = zeilen(run_program(ant))
        letzte = z[-1] if z else ""
        assert letzte.lower() == ("Gefunden nach %d Versuchen" % len(ant)).lower(), "Bei deiner Zahl %d sind es %d Versuche. Dein Programm gibt zuletzt aus: '%s'" % (geheim, len(ant), letzte)
