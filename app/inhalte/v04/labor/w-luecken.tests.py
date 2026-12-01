# Geprüft werden der eingetragene Monat (die Zahl) und wie oft „Das gibt es nicht“ erscheint (die Zählung), nicht der genaue Satz.

def _pruefe(eingaben):
    monat = eingaben[-1]
    erwartet = len(eingaben) - 1
    text = ", ".join(str(e) for e in eingaben)
    pruefe_ausgabe(eingaben, zahlen=[monat], woerter=["eingetragen"], bei="Bei den Eingaben %s" % text, beispiel="Monat %s eingetragen" % monat)
    z = zeilen(run_program([str(e) for e in eingaben]))
    meldungen = [l for l in z if enthaelt(l, "gibt es nicht")]
    assert len(meldungen) == erwartet, "Bei den Eingaben %s soll „Das gibt es nicht.“ genau %s-mal erscheinen, dein Programm gibt es %s-mal aus." % (text, erwartet, len(meldungen))

def test_gueltig():
    """Monat 3: eingetragen, keine Meldung"""
    _pruefe([3])

def test_grenzfall_1():
    """Grenzfall Monat 1: keine Meldung"""
    _pruefe([1])

def test_grenzfall_12():
    """Grenzfall Monat 12: keine Meldung"""
    _pruefe([12])

def test_zwei_fehler():
    """0, 13, 7: zwei Meldungen, dann Monat 7"""
    _pruefe([0, 13, 7])

def test_ein_fehler():
    """13, 12: eine Meldung, dann Monat 12"""
    _pruefe([13, 12])
