def _pruefe(kmh, soll):
    out = run_program([str(kmh)])
    z = zahlen(out)
    zeile = ([l for l in zeilen(out) if zahlen(l)] or [""])[-1]
    if not z:
        fehler("keine Zahl ausgegeben", ausgabe=zeile)
    if abs(z[-1] - soll) >= 0.01:
        fehler("%g statt %g" % (z[-1], soll), ausgabe=zeile)

def test_beispiel():
    """90 km/h sind 25.0 m/s"""
    _pruefe(90, 25.0)

def test_stadt():
    """36 km/h sind 10.0 m/s"""
    _pruefe(36, 10.0)

def test_stillstand():
    """0 km/h sind 0.0 m/s"""
    _pruefe(0, 0.0)
