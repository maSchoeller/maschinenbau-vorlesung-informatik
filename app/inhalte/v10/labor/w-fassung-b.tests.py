HINWEISE = ("zu klein", "zu groß", "richtig!")

def _pruefe(werte, eingaben, soll, versuche):
    try:
        z, aufrufe = mit_zufall(werte, eingaben)
    except AssertionError as e:
        t = str(e)
        if "EOFError" in t:
            raise AssertionError("Dein Programm hat mehr Eingaben verlangt als vorgesehen: Wird nach dem Treffer noch einmal gelesen?\n" + t)
        raise
    assert aufrufe == [(1, 100)], "Zieh die Zahl genau einmal mit random.randint(1, 100). Dein Programm hat randint %s Mal aufgerufen." % len(aufrufe)
    ist = [l for l in z if l.lower() in HINWEISE]
    assert [l.lower() for l in ist] == [s.lower() for s in soll], "Bei den Eingaben %s sollen diese Hinweise erscheinen:\n%s\nDein Programm gibt aus:\n%s" % (", ".join(str(e) for e in eingaben), ausgabe_text(soll), ausgabe_text(ist))
    letzte = z[-1] if z else ""
    erwartet = "Versuche: %d" % versuche
    assert letzte.lower() == erwartet.lower(), "Bei den Eingaben %s soll die letzte Zeile '%s' lauten. Dein Programm gibt zuletzt aus: '%s'" % (", ".join(str(e) for e in eingaben), erwartet, letzte)

def test_drei_tipps():
    """Zahl 42, Tipps 60, 10, 42: Zu groß, Zu klein, Richtig!, Versuche: 3"""
    _pruefe([42], [60, 10, 42], ["Zu groß", "Zu klein", "Richtig!"], 3)

def test_grenzfall_ein_versuch():
    """Grenzfall Zahl 30, Tipp 30: Richtig!, Versuche: 1"""
    _pruefe([30], [30], ["Richtig!"], 1)

def test_grenzfall_unten():
    """Grenzfall Zahl 1, Tipps 100, 50, 1: Zu groß, Zu groß, Richtig!, Versuche: 3"""
    _pruefe([1], [100, 50, 1], ["Zu groß", "Zu groß", "Richtig!"], 3)

def test_grenzfall_oben():
    """Grenzfall Zahl 100, Tipps 1, 99, 100: Zu klein, Zu klein, Richtig!, Versuche: 3"""
    _pruefe([100], [1, 99, 100], ["Zu klein", "Zu klein", "Richtig!"], 3)
