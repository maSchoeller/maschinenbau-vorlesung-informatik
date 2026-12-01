def _pruefe(laenge, breite, flaeche, umfang):
    out = run_program([str(laenge), str(breite)])
    z = zahlen(out)
    zeile = ([l for l in zeilen(out) if zahlen(l)] or [""])[-1]
    if len(z) < 2:
        fehler("%d Zahl(en) statt 2 (Fläche, Umfang)" % len(z), ausgabe=zeile, tipp="Erst die Fläche ausgeben, dann den Umfang.")
    if abs(z[-2] - flaeche) >= 0.01:
        fehler("Fläche: %g statt %g" % (z[-2], flaeche), ausgabe=zeile)
    if abs(z[-1] - umfang) >= 0.01:
        fehler("Umfang: %g statt %g" % (z[-1], umfang), ausgabe=zeile)

def test_beispiel():
    """Länge 4 und Breite 3: zuerst Fläche 12.0, dann Umfang 14.0"""
    _pruefe(4, 3, 12.0, 14.0)

def test_kommazahl():
    """Länge 2.5 und Breite 2: zuerst Fläche 5.0, dann Umfang 9.0"""
    _pruefe(2.5, 2, 5.0, 9.0)
