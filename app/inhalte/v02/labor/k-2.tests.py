# Geprüft werden Ergebnis und Aussage, nicht der Wortlaut: der Faktor (± 0.01) und welches Angebot zuerst genannt wird.

def _pruefe(gross, klein, anzahl, faktor, gewinner):
    verlierer = "klein" if gewinner == "groß" else "groß"
    if gewinner == "groß":
        beispiel = "Die große Pizza ist %.2f-mal so viel wie die %s kleinen" % (faktor, anzahl)
    else:
        beispiel = "Die %s kleinen sind %.2f-mal so viel wie die große Pizza" % (anzahl, faktor)
    # typischer Fehler: Durchmesser statt Flächen verglichen
    d = gross / (anzahl * klein)
    pruefe_ausgabe([gross, klein, anzahl], zahlen=[faktor], zuerst=[gewinner, verlierer],
                   tipps={d: "Du vergleichst die Durchmesser. Mehr Pizza heißt mehr Fläche.", 1 / d: "Du vergleichst die Durchmesser. Mehr Pizza heißt mehr Fläche."},
                   bei="Bei einer großen Pizza mit %s cm und %s kleinen mit je %s cm" % (gross, anzahl, klein), beispiel=beispiel)

def test_beispiel():
    """40 cm gegen 2 mal 25 cm: die große Pizza ist 1.28-mal so viel"""
    _pruefe(40, 25, 2, 1.28, "groß")

def test_knapp():
    """32 cm gegen 2 mal 22 cm: die große Pizza ist 1.06-mal so viel"""
    _pruefe(32, 22, 2, 1.06, "groß")

def test_grenzfall():
    """Grenzfall: 30 cm gegen 4 mal 15 cm, beide gleich viel: die große Pizza gilt, Faktor 1.00"""
    _pruefe(30, 15, 4, 1.00, "groß")

def test_kleine_gewinnen():
    """28 cm gegen 2 mal 24 cm: die 2 kleinen sind 1.47-mal so viel"""
    _pruefe(28, 24, 2, 1.47, "klein")

def test_kommazahl():
    """33 cm gegen 3 mal 16.5 cm: die große Pizza ist 1.33-mal so viel"""
    _pruefe(33, 16.5, 3, 1.33, "groß")

def test_drei_kleine():
    """32 cm gegen 3 mal 20 cm: die 3 kleinen sind 1.17-mal so viel"""
    _pruefe(32, 20, 3, 1.17, "klein")
