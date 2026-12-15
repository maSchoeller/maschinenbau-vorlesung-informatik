# Geprüft wird die Summe als Zahl in der Ausgabe, nicht der Wortlaut. Zusätzliche Zahlen (zum Beispiel das n im Satz
# „Die Summe von 1 bis 4 ist 10“) sind erlaubt; zählen darf aber nur die Summe, nicht jeder Zwischenstand.

def _pruefe(n, soll):
    pruefe_ausgabe([n], zahlen=[soll], ungeordnet=True,
                   bei="Bei n = %s" % n, beispiel="Summe: %s" % soll)

def test_vier():
    """n = 4: Summe 10"""
    _pruefe(4, 10)

def test_drei():
    """n = 3: Summe 6"""
    _pruefe(3, 6)

def test_grenzfall_eins():
    """Grenzfall n = 1: Summe 1 (der Rumpf läuft genau einmal)"""
    _pruefe(1, 1)

def test_grenzfall_null():
    """Grenzfall n = 0: Summe 0 (der Rumpf läuft nie)"""
    _pruefe(0, 0)

def test_zehn():
    """n = 10: Summe 55"""
    _pruefe(10, 55)
