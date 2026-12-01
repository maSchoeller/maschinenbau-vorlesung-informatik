def _pruefe(alter, soll):
    out = run_program([str(alter)])
    z = zahlen(out)
    zeile = ([l for l in zeilen(out) if zahlen(l)] or [""])[-1]
    if not z:
        fehler("keine Zahl ausgegeben", ausgabe=zeile)
    if abs(z[-1] - soll) >= 0.01:
        fehler("%g statt %g" % (z[-1], soll), ausgabe=zeile)

def test_kind():
    """12 Jahre: Preis 3"""
    _pruefe(12, 3)

def test_unter_18():
    """17 Jahre: Preis 3"""
    _pruefe(17, 3)

def test_grenzfall():
    """Grenzfall 18 Jahre: Preis 5"""
    _pruefe(18, 5)

def test_erwachsen():
    """40 Jahre: Preis 5"""
    _pruefe(40, 5)
