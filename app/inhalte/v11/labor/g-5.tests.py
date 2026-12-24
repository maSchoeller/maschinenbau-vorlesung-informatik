def _pruefe(text, b, n):
    pruefe_ausgabe([text, b], zahlen=[n], bei="Bei %s und %s" % (text, b))

def test_banane():
    """BANANE und N: 2"""
    _pruefe("BANANE", "N", 2)

def test_mehrere_woerter():
    """EIN SEE und E: 3"""
    _pruefe("EIN SEE", "E", 3)

def test_keiner():
    """HALLO und Z: 0"""
    _pruefe("HALLO", "Z", 0)
