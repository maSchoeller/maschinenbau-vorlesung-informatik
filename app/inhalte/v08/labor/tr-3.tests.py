# Geprüft wird die Gesamtpunktzahl in einer Zeile mit dem Wort Gesamt.

def _pruefe(punkte, soll):
    tipps = {punkte: "Der Bonus fehlt. Zähl 10 zu den Punkten dazu.", punkte * 10: "Du multiplizierst mit dem Bonus. Zusammenzählen geht mit +."}
    if punkte:
        tipps[punkte * 100 + 10] = "Hier hängt + zwei Texte aneinander. Wandle die Eingabe gleich beim Einlesen in eine Zahl um."
    pruefe_ausgabe([punkte], zahlen=[soll], woerter=["gesamt"], tipps=tipps,
                   bei="Bei %s Punkten" % punkte, beispiel="Gesamt: %d" % soll)

def test_fuenfundzwanzig():
    """25 Punkte: Gesamt 35"""
    _pruefe(25, 35)

def test_grenzfall_null():
    """Grenzfall 0 Punkte: Gesamt 10"""
    _pruefe(0, 10)

def test_hundert():
    """100 Punkte: Gesamt 110"""
    _pruefe(100, 110)

def test_sieben():
    """7 Punkte: Gesamt 17"""
    _pruefe(7, 17)

def test_neunundachtzig():
    """89 Punkte: Gesamt 99"""
    _pruefe(89, 99)
