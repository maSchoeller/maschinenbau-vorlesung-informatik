def _pruefe(betrag, prozent, soll):
    out = run_program([str(betrag), str(prozent)])
    z = zahlen(out)
    zeile = ([l for l in zeilen(out) if zahlen(l)] or [""])[-1]
    if not z:
        fehler("keine Zahl ausgegeben", ausgabe=zeile)
    if abs(z[-1] - soll) >= 0.01:
        fehler("%g statt %g" % (z[-1], soll), ausgabe=zeile)

def test_beispiel():
    """40 Euro und 10 Prozent: zu zahlen 44.0"""
    _pruefe(40, 10, 44.0)

def test_andere_werte():
    """50 Euro und 20 Prozent: zu zahlen 60.0"""
    _pruefe(50, 20, 60.0)
