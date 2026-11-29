def _lauf(werte, eingaben):
    try:
        return mit_zufall(werte, eingaben)
    except AssertionError as e:
        t = str(e)
        if "EOFError" in t:
            raise AssertionError("Dein Programm hat mehr Eingaben verlangt als vorgesehen: Endet die Schleife nach 7 Versuchen?\n" + t)
        raise

def _pruefe(zahl, eingaben, soll):
    z, aufrufe = _lauf([zahl], eingaben)
    assert aufrufe == [(1, 100)], "Zieh die Zahl genau einmal mit random.randint(1, 100). Dein Programm hat randint %s Mal aufgerufen." % len(aufrufe)
    letzte = z[-1] if z else ""
    assert letzte.lower() == soll.lower(), "Bei der Zahl %s und den Eingaben %s soll als letzte Zeile '%s' stehen. Dein Programm gibt zuletzt aus: '%s'" % (zahl, ", ".join(str(e) for e in eingaben), soll, letzte)

def test_grenzfall_gewonnen_im_siebten():
    """Grenzfall Zahl 83, sieben Tipps, der siebte trifft: Gewonnen! Versuche: 7"""
    _pruefe(83, [50, 75, 90, 80, 85, 82, 83], "Gewonnen! Versuche: 7")

def test_verloren_nach_sieben():
    """Zahl 83, sieben Tipps, der siebte trifft nicht: Verloren, die Zahl war 83"""
    _pruefe(83, [50, 75, 90, 80, 85, 82, 1], "Verloren, die Zahl war 83")

def test_gewonnen_zahl_61():
    """Zahl 61, Tipps 50, 75, 62, 56, 59, 60, 61: Gewonnen! Versuche: 7"""
    _pruefe(61, [50, 75, 62, 56, 59, 60, 61], "Gewonnen! Versuche: 7")

def test_grenzfall_gleich_beim_ersten():
    """Grenzfall Zahl 42, Tipp 42: Gewonnen! Versuche: 1"""
    _pruefe(42, [42], "Gewonnen! Versuche: 1")

def test_gliederung():
    """Gliederung: Die Zufallszahl wird in der Funktion spiel() gezogen"""
    import random, sys
    orte = []
    echt = random.randint
    def fest(a, b):
        orte.append(sys._getframe(1).f_code.co_name)
        return 30
    random.randint = fest
    try:
        run_program(["50", "20", "30"])
    finally:
        random.randint = echt
    assert orte == ["spiel"], "Gliedere dein Spiel: Zieh die Zahl in der Funktion spiel(), vor der Schleife. Dein Programm zieht sie hier: %s." % (", ".join(o if o != "<module>" else "im Hauptprogramm" for o in orte) or "gar nicht")
