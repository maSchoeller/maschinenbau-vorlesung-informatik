_SOLL = [(-20, -4.0), (-10, 14.0), (0, 32.0), (10, 50.0), (20, 68.0), (30, 86.0), (40, 104.0)]

def _tabelle():
    text = run_program([])
    assert "None" not in text, "In der Tabelle steht None. Die Funktion muss mit return zurückgeben, nicht mit print anzeigen."
    return zeilen(text)

def test_sieben_zeilen():
    """Die Tabelle hat sieben Zeilen: -20, -10, 0, 10, 20, 30 und 40 Grad"""
    z = _tabelle()
    assert len(z) == 7, "Die Tabelle soll 7 Zeilen haben (-20 bis 40 in 10er-Schritten). Dein Programm gibt %d Zeilen aus." % len(z)

def test_jede_zeile_stimmt():
    """Jede Zeile enthält die Celsius- und die Fahrenheit-Temperatur"""
    z = _tabelle()
    assert len(z) == 7, "Die Tabelle soll 7 Zeilen haben. Dein Programm gibt %d Zeilen aus." % len(z)
    for zeile, (c, f) in zip(z, _SOLL):
        w = zahlen(zeile)
        assert len(w) == 2 and abs(w[0] - c) < 0.05 and abs(w[1] - f) < 0.05, "Bei %d Grad Celsius soll %.1f Grad Fahrenheit in der Zeile stehen, zum Beispiel '%d Grad Celsius = %.1f Grad Fahrenheit'. Dein Programm gibt aus: '%s'" % (c, f, c, f, zeile)

def test_grenzfall_null_grad():
    """Grenzfall 0 Grad: 32.0 Grad Fahrenheit, die Zeile steht an dritter Stelle"""
    z = _tabelle()
    assert len(z) >= 3, "Die dritte Zeile fehlt. Sie gehört zu 0 Grad."
    w = zahlen(z[2])
    assert len(w) == 2 and abs(w[0]) < 0.05 and abs(w[1] - 32.0) < 0.05, "Die dritte Zeile soll zu 0 Grad gehören: '0 Grad Celsius = 32.0 Grad Fahrenheit'. Dein Programm gibt aus: '%s'" % z[2]
