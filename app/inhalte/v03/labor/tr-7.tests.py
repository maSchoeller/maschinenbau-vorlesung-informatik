# Geprüft wird der Betrag in der letzten Zeile, mit zwei Nachkommastellen.

def _pruefe(stueck, betrag):
    z = zeilen(run_program([str(stueck), "0.5"]))
    letzte = z[-1] if z else ""
    zahl = zahlen(letzte)
    if not any(abs(x - float(betrag)) < 0.001 for x in zahl):
        fehler("%g statt %s" % (zahl[-1], betrag) if zahl else "keine Zahl", ausgabe=letzte)
    if betrag not in letzte.replace(":", " ").split():
        fehler("Betrag nicht mit zwei Nachkommastellen", ausgabe=letzte, tipp="Formatiere die Zahl mit zwei Nachkommastellen, z. B. :.2f im f-String.")

def test_ohne_rabatt():
    """50 Stück zu 0.50 Euro: 25.00 Euro"""
    _pruefe(50, "25.00")

def test_knapp_unter_100():
    """99 Stück: 49.50 Euro, noch kein Rabatt"""
    _pruefe(99, "49.50")

def test_grenzfall_100():
    """Grenzfall 100 Stück: 47.50 Euro (5 % Rabatt)"""
    _pruefe(100, "47.50")

def test_knapp_unter_500():
    """400 Stück: 190.00 Euro (5 % Rabatt)"""
    _pruefe(400, "190.00")

def test_grenzfall_500():
    """Grenzfall 500 Stück: 225.00 Euro (10 % Rabatt)"""
    _pruefe(500, "225.00")

def test_viele():
    """600 Stück: 270.00 Euro"""
    _pruefe(600, "270.00")
