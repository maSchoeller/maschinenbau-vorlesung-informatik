def _pruefe(liter, preis, soll):
    out = run_program([str(liter), str(preis)])
    z = zahlen(out)
    zeile = ([l for l in zeilen(out) if zahlen(l)] or [""])[-1]
    if not z:
        fehler("keine Zahl ausgegeben", ausgabe=zeile)
    if abs(z[-1] - soll) >= 0.01:
        fehler("%g statt %g" % (z[-1], soll), ausgabe=zeile)

def test_beispiel():
    """40 Liter zu 1.8 Euro: Kosten 72.0"""
    _pruefe(40, 1.8, 72.0)

def test_andere_werte():
    """10 Liter zu 2 Euro: Kosten 20.0"""
    _pruefe(10, 2, 20.0)
