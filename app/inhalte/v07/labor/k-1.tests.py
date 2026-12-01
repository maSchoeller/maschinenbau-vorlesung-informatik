def _pruefe(grenze):
    z = zeilen(run_program([str(grenze)]))
    erwartet = [str(p) for p in range(2, grenze + 1) if all(p % t for t in range(2, p))]
    ist = [l for l in z if l.isdigit()]
    if ist == erwartet:
        return
    zuviel = [x for x in ist if x not in erwartet]
    fehlt = [x for x in erwartet if x not in ist]
    if zuviel:
        fehler("%s ist keine Primzahl" % zuviel[0], ausgabe=zuviel[0])
    if fehlt:
        tipp = "Die Grenze selbst zählt mit." if fehlt[0] == str(grenze) else None
        fehler("Primzahl %s fehlt" % fehlt[0], ausgabe=ist[-1] if ist else "", tipp=tipp)
    fehler("%d Zeilen statt %d (doppelt oder in falscher Reihenfolge)" % (len(ist), len(erwartet)), ausgabe=ist[-1] if ist else "")

def test_dreissig():
    """Grenze 30: je Zeile eine Primzahl: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29"""
    _pruefe(30)

def test_grenze_ist_prim():
    """Grenze 31: dieselben Zahlen und 31, die Grenze selbst zählt mit"""
    _pruefe(31)

def test_zehn():
    """Grenze 10: je Zeile eine Primzahl: 2, 3, 5, 7"""
    _pruefe(10)

def test_grenzfall_zwei():
    """Grenzfall Grenze 2: nur die 2"""
    _pruefe(2)

def test_grenzfall_eins():
    """Grenzfall Grenze 1: keine Zeile"""
    _pruefe(1)
