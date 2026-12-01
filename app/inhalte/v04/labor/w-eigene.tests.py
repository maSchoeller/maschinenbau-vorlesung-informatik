# Geprüft werden, dass am Ende „Tür offen“ erscheint, und wie oft „Falsch“ gemeldet wird (die Zählung), nicht der genaue Satz.

def _pruefe(eingaben, falsch):
    text = ", ".join(str(e) for e in eingaben)
    pruefe_ausgabe(eingaben, woerter=["offen"], bei="Bei den Codes %s" % text, beispiel="Tür offen")
    z = zeilen(run_program([str(e) for e in eingaben]))
    meldungen = [l for l in z if enthaelt(l, "falsch")]
    if len(meldungen) != falsch:
        fehler("„Falsch“ %d-mal statt %d-mal" % (len(meldungen), falsch), ausgabe=meldungen[-1] if meldungen else (z[-1] if z else ""))

def test_gleich_richtig():
    """Grenzfall Code 4711: Tür offen, keine Meldung"""
    _pruefe([4711], 0)

def test_zwei_falsche():
    """Codes 1, 2, 4711: zweimal Falsch, dann Tür offen"""
    _pruefe([1, 2, 4711], 2)

def test_knapp_daneben():
    """Codes 4710, 4712, 4711: zweimal Falsch, dann Tür offen"""
    _pruefe([4710, 4712, 4711], 2)
