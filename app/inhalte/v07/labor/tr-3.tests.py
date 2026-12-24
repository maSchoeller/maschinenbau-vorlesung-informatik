# Geprüft wird die Entscheidung: Passt oder Passt nicht. Der genaue Satz ist egal.

def _pruefe(a, b, passt):
    bei = "Bei den Preisen %s und %s" % (a, b)
    if passt:
        text = run_program([str(a), str(b)])
        if enthaelt(text[run_program.__globals__.get("_NACH_EINGABE", [0])[0]:], "nicht"):
            fehler("Erwartet war: Passt", ausgabe="Passt nicht", tipp="%s + %s ist im Speicher nicht genau 0.3. Runde die Summe vor dem Vergleich." % (a, b))
        pruefe_ausgabe([a, b], woerter=["passt"], nicht=["nicht"], bei=bei, beispiel="Passt")
    else:
        pruefe_ausgabe([a, b], woerter=["passt", "nicht"], bei=bei, beispiel="Passt nicht")

def test_null_komma_eins_und_zwei():
    """0.1 und 0.2: Passt"""
    _pruefe(0.1, 0.2, True)

def test_vertauscht():
    """0.2 und 0.1: Passt"""
    _pruefe(0.2, 0.1, True)

def test_zweimal_fuenfzehn_cent():
    """0.15 und 0.15: Passt"""
    _pruefe(0.15, 0.15, True)

def test_zu_teuer():
    """0.1 und 0.3: Passt nicht, die Summe ist 0.4"""
    _pruefe(0.1, 0.3, False)

def test_zu_teuer_krumm():
    """0.1 und 0.25: Passt nicht, die Summe ist 0.35"""
    _pruefe(0.1, 0.25, False)

def test_grenzfall_null_dazu():
    """Grenzfall 0.3 und 0.0: Passt"""
    _pruefe(0.3, 0.0, True)
