# Geprüft wird die Entscheidung (Cola oder zu wenig Geld) und dass „Danke“ in beiden Fällen danach kommt.

def _pruefe(geld, genug):
    if genug:
        pruefe_ausgabe([geld], woerter=["Cola"], nicht=["zu wenig"], bei="Bei %s Euro" % geld, beispiel="Cola kommt")
    else:
        pruefe_ausgabe([geld], woerter=["zu wenig"], nicht=["Cola"], bei="Bei %s Euro" % geld, beispiel="Zu wenig Geld")
    z = zeilen(run_program([str(geld)]))
    if not (z and enthaelt(z[-1], "Danke")):
        fehler("„Danke“ fehlt in der letzten Zeile", ausgabe=z[-1] if z else "", tipp="Die Zeile mit „Danke“ steht hinter dem if/else, ohne Einrückung.")

def test_genug():
    """2 Euro: Cola kommt, dann Danke"""
    _pruefe(2, True)

def test_grenzfall():
    """Grenzfall 1.5 Euro: Cola kommt, dann Danke"""
    _pruefe(1.5, True)

def test_zu_wenig():
    """1 Euro: Zu wenig Geld, dann Danke"""
    _pruefe(1, False)
