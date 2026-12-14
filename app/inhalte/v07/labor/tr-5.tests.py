# Geprüft wird die Tageseinnahme in der Zeile mit dem Wort Tageseinnahme, nicht der genaue Satz.

def _pruefe(zeiten, summe):
    pruefe_ausgabe([len(zeiten)] + zeiten, zahlen=[summe], zeile_mit="Tageseinnahme",
                   bei="Bei den Parkzeiten %s" % ", ".join(str(t) for t in zeiten),
                   beispiel="Tageseinnahme: %s Euro" % summe)

def test_gemischt():
    """45, 10, 200 Minuten: 7 Euro"""
    _pruefe([45, 10, 200], 7)

def test_grenzfaelle():
    """Grenzfälle 30, 31, 120, 121 Minuten: 9 Euro"""
    _pruefe([30, 31, 120, 121], 9)

def test_alle_frei():
    """10 und 30 Minuten: 0 Euro"""
    _pruefe([10, 30], 0)

def test_lange():
    """500 und 500 Minuten: 10 Euro"""
    _pruefe([500, 500], 10)
