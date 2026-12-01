# Funktionstest ohne Ausgabe: zeit(zehntel) muss die Sekunden genau zurückgeben (ohne Rest der Kommazahl-Addition).

def _pruefe(zehntel, soll):
    if "zeit" not in globals():
        fehler("Funktion zeit fehlt")
    erg = zeit(zehntel)
    if erg is None:
        fehler("zeit(%d) gibt None zurück" % zehntel, tipp="Die Funktion braucht ein return, print zeigt nur an.")
    if erg != soll:
        fehler("zeit(%d) gibt %r statt %r" % (zehntel, erg, soll),
               tipp="Zähl in ganzen Zehnteln und teile erst am Ende durch 10.")

def test_eine_stunde():
    """36000 Zehntel sind genau 3600.0 Sekunden"""
    _pruefe(36000, 3600.0)

def test_eine_sekunde():
    """10 Zehntel sind genau 1.0 Sekunden"""
    _pruefe(10, 1.0)

def test_krumme_zeit():
    """25 Zehntel sind genau 2.5 Sekunden"""
    _pruefe(25, 2.5)

def test_ein_zehntel():
    """1 Zehntel ist genau 0.1 Sekunden"""
    _pruefe(1, 0.1)

def test_sieben_zehntel():
    """7 Zehntel sind genau 0.7 Sekunden"""
    _pruefe(7, 0.7)

def test_grenzfall_null():
    """Grenzfall 0 Zehntel: 0 Sekunden"""
    _pruefe(0, 0)
