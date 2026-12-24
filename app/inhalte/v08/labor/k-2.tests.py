def _pruefe(grenze, soll):
    z = zeilen(run_program([str(grenze)]))
    # Je Zeile zählt die erste Zahl, „6 ist vollkommen“ gilt also auch. Die Eingabeaufforderung endet auf : oder ? und zählt nicht.
    ist = [str(int(zahlen(l)[0])) for l in z if zahlen(l) and l[-1] not in ":?"]
    soll = [str(s) for s in soll]
    if ist != soll:
        zeige = ", ".join(ist)
        if len(ist) != len(soll):
            fehler("%d Zahlen statt %d" % (len(ist), len(soll)), ausgabe=zeige,
                   tipp="Zählt die Grenze selbst mit?" if ist and str(grenze) in soll and str(grenze) not in ist else None)
        a, b = next((a, b) for a, b in zip(ist, soll) if a != b)
        fehler("%s statt %s" % (a, b), ausgabe=zeige)

def test_dreissig():
    """Grenze 30: 6 und 28"""
    _pruefe(30, [6, 28])

def test_hundert():
    """Grenze 100: 6 und 28"""
    _pruefe(100, [6, 28])

def test_grenze_zaehlt_mit():
    """Grenze 28: 6 und 28, die Grenze selbst zählt mit"""
    _pruefe(28, [6, 28])

def test_siebenundzwanzig():
    """Grenze 27: nur die 6, die 28 liegt über der Grenze"""
    _pruefe(27, [6])

def test_sechs():
    """Grenze 6: nur die 6"""
    _pruefe(6, [6])

def test_grenzfall_fuenf():
    """Grenzfall Grenze 5: keine Zeile"""
    _pruefe(5, [])
