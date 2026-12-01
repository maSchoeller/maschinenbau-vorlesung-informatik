def _pruefe(ziel, betrag, soll):
    out = run_program([str(ziel), str(betrag)])
    z = zahlen(out)
    zeile = ([l for l in zeilen(out) if zahlen(l)] or [""])[-1]
    if not z:
        fehler("keine Zahl ausgegeben", ausgabe=zeile)
    if abs(z[-1] - soll) >= 0.01:
        fehler("%g statt %g" % (z[-1], soll), ausgabe=zeile)

def test_beispiel():
    """600 Euro Ziel, 25 Euro pro Woche: 24.0 Wochen"""
    _pruefe(600, 25, 24.0)

def test_kommazahl():
    """100 Euro Ziel, 8 Euro pro Woche: 12.5 Wochen"""
    _pruefe(100, 8, 12.5)
