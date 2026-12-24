def _pruefe(text, wort, soll):
    pruefe_ausgabe([text, wort], woerter=[soll], bei="Bei %s und %s" % (text, wort))
    aus = run_program([text, wort])
    ab = run_program.__globals__.get("_NACH_EINGABE", [0])[0]
    if len([z for z in zeilen(aus[ab:]) if z != soll and soll.startswith(z)]) > 1:
        fehler("Der Text erscheint nach jedem Zeichen", tipp="print steht nach der Schleife, ohne Einrückung.")

def test_kurz():
    """AAA BBB mit BC wird BCB DCD"""
    _pruefe("AAA BBB", "BC", "BCB DCD")

def test_satz():
    """GUT GEMACHT mit TOR wird ZIK ZSDTQYM"""
    _pruefe("GUT GEMACHT", "TOR", "ZIK ZSDTQYM")
