HINWEISE = ("zu klein", "zu groß", "richtig!")

def _wichtig(z):
    return [l for l in z if l.lower() in HINWEISE or l.lower().startswith(("gewonnen", "verloren", "bestwert"))]

def _lauf(werte, eingaben):
    try:
        return mit_zufall(werte, eingaben)
    except AssertionError as e:
        t = str(e)
        if "name 'weiter' is not defined" in t:
            raise AssertionError("weiter braucht vor der Schleife einen Wert.\n" + t)
        if "name 'bestwert' is not defined" in t:
            raise AssertionError("bestwert braucht vor der Schleife einen Startwert.\n" + t)
        if "could not convert string to float" in t:
            raise AssertionError("weiter ist ein Text: Wähle bei der Eingabe den Datentyp Text.\n" + t)
        if "EOFError" in t:
            raise AssertionError("Dein Programm hat mehr Eingaben verlangt als vorgesehen: Fragt es nach jedem Spiel nur einmal 'Noch einmal? (ja/nein)' und endet es bei nein?\n" + t)
        raise

def _pruefe(werte, eingaben, soll):
    z, aufrufe = _lauf(werte, eingaben)
    assert aufrufe == [(1, 100)] * len(werte), "Es sollen %s Spiele laufen, jedes mit einer eigenen Zufallszahl von random.randint(1, 100). Dein Programm hat randint %s Mal aufgerufen." % (len(werte), len(aufrufe))
    ist = _wichtig(z)
    if "bestwert: 0" in [l.lower() for l in ist] and "bestwert: 0" not in [s.lower() for s in soll]:
        raise AssertionError("Der Bestwert steht auf 0. Ist 0 ein guter Startwert für den kleinsten Wert?\nDein Programm gibt aus:\n" + ausgabe_text(ist))
    assert [l.lower() for l in ist] == [s.lower() for s in soll], "Bei den Eingaben %s sollen diese Zeilen erscheinen:\n%s\nDein Programm gibt aus:\n%s" % (", ".join(str(e) for e in eingaben), ausgabe_text(soll), ausgabe_text(ist))

def test_drei_spiele():
    """Drei Spiele mit den Zahlen 30, 77 und 12: der letzte Wert verbessert den Bestwert"""
    _pruefe([30, 77, 12], [50, 30, "ja", 80, 70, 77, "ja", 12, "nein"],
            ["Zu groß", "Richtig!", "Gewonnen! Versuche: 2", "Bestwert: 2",
             "Zu groß", "Zu klein", "Richtig!", "Gewonnen! Versuche: 3", "Bestwert: 2",
             "Richtig!", "Gewonnen! Versuche: 1", "Bestwert: 1"])

def test_grenzfall_ein_spiel():
    """Grenzfall Zahl 57, ein Spiel, dann nein: Bestwert: 2"""
    _pruefe([57], [50, 57, "nein"], ["Zu klein", "Richtig!", "Gewonnen! Versuche: 2", "Bestwert: 2"])

def test_grenzfall_sieben_versuche():
    """Grenzfall Zahl 83, der siebte Tipp trifft: Bestwert: 7"""
    _pruefe([83], [50, 75, 90, 80, 85, 82, 83, "nein"],
            ["Zu klein", "Zu klein", "Zu groß", "Zu klein", "Zu groß", "Zu klein", "Richtig!", "Gewonnen! Versuche: 7", "Bestwert: 7"])

def test_bestwert_wird_kleiner():
    """Zahlen 30 und 77: Bestwert 3, dann 2"""
    _pruefe([30, 77], [50, 40, 30, "ja", 90, 77, "nein"],
            ["Zu groß", "Zu groß", "Richtig!", "Gewonnen! Versuche: 3", "Bestwert: 3",
             "Zu groß", "Richtig!", "Gewonnen! Versuche: 2", "Bestwert: 2"])

def test_verlorene_runde():
    """Zahlen 83 und 40: erst verloren (7 Versuche), dann gewonnen: Bestwert 7, dann 1"""
    _pruefe([83, 40], [50, 75, 90, 80, 85, 82, 1, "ja", 40, "nein"],
            ["Zu klein", "Zu klein", "Zu groß", "Zu klein", "Zu groß", "Zu klein", "Zu klein",
             "Verloren, die Zahl war 83", "Bestwert: 7",
             "Richtig!", "Gewonnen! Versuche: 1", "Bestwert: 1"])
