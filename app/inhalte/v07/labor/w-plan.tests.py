# Geprüft wird die Entscheidung: ja oder nein. Groß/klein und Satzzeichen sind egal.

def _pruefe(a, b, ja):
    bei = "Bei %s und %s" % (a, b)
    if ja:
        pruefe_ausgabe([a, b], woerter=["ja"], nicht=["nein"], bei=bei, beispiel="ja")
    else:
        pruefe_ausgabe([a, b], woerter=["nein"], nicht=["ja"], bei=bei, beispiel="nein")

def test_null_komma_eins_und_zwei():
    """0.1 und 0.2: ja, die Summe stimmt nach dem Runden"""
    _pruefe(0.1, 0.2, True)

def test_vertauscht():
    """0.2 und 0.1: ja"""
    _pruefe(0.2, 0.1, True)

def test_zweimal_null_komma_fuenfzehn():
    """0.15 und 0.15: ja"""
    _pruefe(0.15, 0.15, True)

def test_summe_zu_gross():
    """0.1 und 0.3: nein, die Summe ist 0.4"""
    _pruefe(0.1, 0.3, False)

def test_summe_null_komma_fuenfunddreissig():
    """0.1 und 0.25: nein, die Summe ist 0.35"""
    _pruefe(0.1, 0.25, False)

def test_grenzfall_null_addiert():
    """Grenzfall 0.3 und 0.0: ja"""
    _pruefe(0.3, 0.0, True)
