def _pruefe(gewicht, soll):
    out = run_program([str(gewicht)])
    z = zahlen(out)
    zeile = ([l for l in zeilen(out) if zahlen(l)] or [""])[-1]
    if not z:
        fehler("keine Zahl ausgegeben", ausgabe=zeile)
    if abs(z[-1] - soll) >= 0.01:
        fehler("%g statt %g" % (z[-1], soll), ausgabe=zeile)

def test_leicht():
    """0.5 kg: Porto 5"""
    _pruefe(0.5, 5)

def test_grenzfall():
    """Grenzfall 2 kg: Porto 5"""
    _pruefe(2, 5)

def test_knapp_drueber():
    """2.5 kg: Porto 7"""
    _pruefe(2.5, 7)

def test_schwer():
    """10 kg: Porto 7"""
    _pruefe(10, 7)
