def _pruefe(text, wort, soll):
    pruefe_ausgabe([text, wort], woerter=[soll], bei="Bei %s und %s" % (text, wort))

def test_kurz():
    """AAA BBB mit BC wird BCB DCD"""
    _pruefe("AAA BBB", "BC", "BCB DCD")

def test_satz():
    """GUT GEMACHT mit TOR wird ZIK ZSDTQYM"""
    _pruefe("GUT GEMACHT", "TOR", "ZIK ZSDTQYM")
