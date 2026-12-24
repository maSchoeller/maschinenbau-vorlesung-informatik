# Geprüft wird nur die Zahl der Werte über der Grenze, der Satz ist frei.

def _pruefe(grenze, werte, soll):
    pruefe_ausgabe([len(werte), grenze] + werte, zahlen=[soll],
                   bei="Bei der Grenze %s und den Werten %s" % (grenze, ", ".join(str(w) for w in werte)),
                   beispiel="Darüber: %d" % soll,
                   tipps={soll + 1: "Ein Wert genau auf der Grenze liegt nicht darüber.",
                         soll - 1: "Wird auch der letzte Wert gelesen? Der Stoppwert gehört nicht dazu."})

def test_bildschirmzeit():
    """Grenze 3 und die Werte 2, 3, 3.5, 6: zwei liegen darüber"""
    _pruefe(3, [2, 3, 3.5, 6], 2)

def test_laeufe():
    """Grenze 5 und die Werte 5.2, 4.9, 5, 7, 10: drei liegen darüber"""
    _pruefe(5, [5.2, 4.9, 5, 7, 10], 3)

def test_spiele():
    """Grenze 7 und die Werte 7, 8, 6: einer liegt darüber"""
    _pruefe(7, [7, 8, 6], 1)

def test_keiner():
    """Grenze 100 und die Werte 4, 9: keiner liegt darüber"""
    _pruefe(100, [4, 9], 0)

def test_alle():
    """Grenze 0 und die Werte 1, 2, 3, 4, 5, 6: alle sechs liegen darüber"""
    _pruefe(0, [1, 2, 3, 4, 5, 6], 6)
