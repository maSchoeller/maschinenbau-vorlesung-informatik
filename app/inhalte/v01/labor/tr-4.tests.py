def _pruefe(stunden, lohn, soll):
    out = run_program([str(stunden), str(lohn)])
    z = zahlen(out)
    zeile = ([l for l in zeilen(out) if zahlen(l)] or [""])[-1]
    if not z:
        fehler("keine Zahl ausgegeben", ausgabe=zeile)
    if abs(z[-1] - soll) >= 0.01:
        fehler("%g statt %g" % (z[-1], soll), ausgabe=zeile)

def test_beispiel():
    """12 Stunden zu 13.5 Euro: Verdienst 162.0"""
    _pruefe(12, 13.5, 162.0)

def test_andere_werte():
    """8 Stunden zu 15 Euro: Verdienst 120.0"""
    _pruefe(8, 15, 120.0)
