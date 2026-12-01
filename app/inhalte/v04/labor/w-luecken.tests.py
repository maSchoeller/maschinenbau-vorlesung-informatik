# Geprüft werden der eingetragene Monat (die Zahl) und wie oft „Das gibt es nicht“ erscheint (die Zählung), nicht der genaue Satz.

def _pruefe(eingaben):
    monat = eingaben[-1]
    erwartet = len(eingaben) - 1
    text = ", ".join(str(e) for e in eingaben)
    pruefe_ausgabe(eingaben, zahlen=[monat], woerter=["eingetragen"], bei="Bei den Eingaben %s" % text, beispiel="Monat %s eingetragen" % monat)
    z = zeilen(run_program([str(e) for e in eingaben]))
    meldungen = [l for l in z if enthaelt(l, "gibt es nicht")]
    if len(meldungen) != erwartet:
        fehler("„Das gibt es nicht“ %d-mal statt %d-mal" % (len(meldungen), erwartet), ausgabe=meldungen[-1] if meldungen else (z[-1] if z else ""))

def test_gueltig():
    """Monat 3: eingetragen, keine Meldung"""
    _pruefe([3])

def test_grenzfall_1():
    """Grenzfall Monat 1: eingetragen, keine Meldung"""
    _pruefe([1])

def test_grenzfall_12():
    """Grenzfall Monat 12: eingetragen, keine Meldung"""
    _pruefe([12])

def test_zwei_fehler():
    """Eingaben 0, 13, 7: zweimal „Das gibt es nicht“, dann Monat 7 eingetragen"""
    _pruefe([0, 13, 7])

def test_ein_fehler():
    """Eingaben 13, 12: einmal „Das gibt es nicht“, dann Monat 12 eingetragen"""
    _pruefe([13, 12])
