def _pruefe(anzahl, preis, soll):
    out = run_program([str(anzahl), str(preis)])
    z = zahlen(out)
    zeile = ([l for l in zeilen(out) if zahlen(l)] or [""])[-1]
    if not z:
        fehler("keine Zahl ausgegeben", ausgabe=zeile)
    if abs(z[-1] - soll) >= 0.01:
        fehler("%g statt %g" % (z[-1], soll), ausgabe=zeile)

def test_beispiel():
    """6 Flaschen zu 1.5 Euro: Gesamtpreis 9.0"""
    _pruefe(6, 1.5, 9.0)

def test_andere_werte():
    """10 Flaschen zu 0.8 Euro: Gesamtpreis 8.0"""
    _pruefe(10, 0.8, 8.0)
