def _pruefe(kmh, soll):
    text = run_program([str(kmh)])
    z = zahlen(text)
    # Die Aufforderung enthält keine Zahl: Die letzte Zahl der Ausgabe ist das Ergebnis.
    if z and abs(z[-1] - soll) < 0.05:
        return
    zl = zeilen(text)
    tipp = None
    if z and kmh and abs(z[-1] - kmh * 3.6) < 0.05:
        tipp = "Für m/s teilst du durch 3.6, du multiplizierst nicht."
    fehler("%.1f statt %.1f" % (z[-1], soll) if z else "Zahl %.1f fehlt" % soll, ausgabe=zl[-1] if zl else "", tipp=tipp)

def test_sechsunddreissig():
    """36 km/h sind 10.0 m/s"""
    _pruefe(36, 10.0)

def test_zweiundsiebzig():
    """72 km/h sind 20.0 m/s"""
    _pruefe(72, 20.0)

def test_neunzig():
    """90 km/h sind 25.0 m/s"""
    _pruefe(90, 25.0)

def test_grenzfall_null():
    """Grenzfall 0 km/h: 0.0 m/s"""
    _pruefe(0, 0.0)

def test_hundert():
    """100 km/h sind 27.8 m/s"""
    _pruefe(100, 27.8)

def test_zehn():
    """10 km/h sind 2.8 m/s"""
    _pruefe(10, 2.8)
