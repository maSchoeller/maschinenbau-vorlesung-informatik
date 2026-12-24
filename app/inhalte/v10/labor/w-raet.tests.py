# Geprüft werden die gefragten Tipps und die Zahl der Versuche in der Schlusszeile, nicht der Wortlaut. Der Test antwortet so, als hätte er sich die Zahl gedacht.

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
    pruefe_ausgabe(ant, zahlen=[len(ant)],
                   tipps={len(ant) - 1: "Der Versuch mit dem Treffer zählt mit.",
                          len(ant) + 1: "Jeder Tipp zählt genau einmal."},
                   bei="Bei deiner Zahl %d (Antworten: %s)" % (geheim, ", ".join(ant)),
                   beispiel="Gefunden nach %d Versuchen" % len(ant))
    # Die Schlusszeile steht einmal da, nicht nach jedem Tipp
    import re
    form = [re.sub(r"\d+", "#", z) for z in zeilen(run_program(ant))]
    if sum(f.endswith(form[-1]) for f in form) > 1:
        fehler("Die Schlusszeile erscheint nach jedem Tipp", tipp="print steht nach der Schleife, ohne Einrückung.")

def _pruefe_tipps(geheim):
    ant = _antworten(geheim)
    soll, unten, oben = [], 1, 100
    for a in ant:
        tipp = int((unten + oben) / 2)
        soll.append(tipp)
        if a == "größer":
            unten = tipp + 1
        else:
            oben = tipp - 1
    rest = zeilen(run_program(ant))
    for tipp in soll:
        while rest and tipp not in zahlen(rest[0]):
            rest.pop(0)
        if not rest:
            fehler("Der Tipp %d wird nicht gefragt" % tipp, tipp="Steht der Tipp in deiner Frage? Prüf auch, welche Grenze sich bei größer ändert.")
        rest.pop(0)

def test_tipps():
    """Deine Zahl ist 80: Der Rechner fragt 50, 75, 88 und so weiter"""
    _pruefe_tipps(80)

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
        if len(ant) > 7:
            fehler("Mehr als 7 Versuche bei %d" % geheim, tipp="Tippt er immer die Mitte?")
        _pruefe(geheim)
