def _pruefe(text, b, n):
    pruefe_ausgabe([text, b], zahlen=[n], bei="Bei %s und %s" % (text, b))
    # Die Anzahl erscheint einmal, nicht in jeder Runde
    aus = run_program([text, b])
    ab = run_program.__globals__.get("_NACH_EINGABE", [0])[0]
    zl = [z for z in zeilen(aus[ab:]) if zahlen(z)]
    if len(zl) != 1:
        fehler("Die Anzahl erscheint %d-mal statt einmal" % len(zl), ausgabe=zl[-1],
               tipp="print steht nach der Schleife, ohne Einrückung.")

def test_banane():
    """BANANE und N: 2"""
    _pruefe("BANANE", "N", 2)

def test_mehrere_woerter():
    """EIN SEE und E: 3"""
    _pruefe("EIN SEE", "E", 3)

def test_keiner():
    """HALLO und Z: 0"""
    _pruefe("HALLO", "Z", 0)
