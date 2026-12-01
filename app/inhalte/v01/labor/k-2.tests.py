def _pruefe(abstand, lea, mia, minuten, km):
    out = run_program([str(abstand), str(lea), str(mia)])
    z = zahlen(out)
    zeile = ([l for l in zeilen(out) if zahlen(l)] or [""])[-1]
    if len(z) < 2:
        fehler("%d Zahl(en) statt 2 (Minuten, km)" % len(z), ausgabe=zeile, tipp="Erst die Minuten ausgeben, dann die Kilometer.")
    if abs(z[-2] - minuten) >= 0.01:
        fehler("Minuten: %g statt %g" % (z[-2], minuten), ausgabe=zeile)
    if abs(z[-1] - km) >= 0.01:
        fehler("Kilometer: %g statt %g" % (z[-1], km), ausgabe=zeile)

def test_beispiel():
    """20 km, Lea 15 km/h, Mia 25 km/h: zuerst 30.0 Minuten, dann 7.5 km"""
    _pruefe(20, 15, 25, 30.0, 7.5)

def test_gleich_schnell():
    """10 km, beide 20 km/h: zuerst 15.0 Minuten, dann 5.0 km"""
    _pruefe(10, 20, 20, 15.0, 5.0)

def test_lange_fahrt():
    """36 km, Lea 12 km/h, Mia 6 km/h: zuerst 120.0 Minuten, dann 24.0 km"""
    _pruefe(36, 12, 6, 120.0, 24.0)

def test_eine_stunde():
    """7 km, Lea 3 km/h, Mia 4 km/h: zuerst 60.0 Minuten, dann 3.0 km"""
    _pruefe(7, 3, 4, 60.0, 3.0)
