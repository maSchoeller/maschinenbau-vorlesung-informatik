_SOLL = [(0, 32.0), (50, 122.0), (100, 212.0)]

def _tabelle():
    text = run_program([])
    assert "None" not in text, "In der Ausgabe steht None. Die Funktion zeigt ihr Ergebnis nur an, gibt aber nichts zurück. Sie braucht return."
    return [l for l in zeilen(text) if "Grad Celsius" in l and "erwartet" not in l]

def test_drei_zeilen():
    """Die Tabelle hat drei Zeilen: 0, 50 und 100 Grad"""
    z = _tabelle()
    assert len(z) == 3, "Die Tabelle soll 3 Zeilen mit 'Grad Celsius' haben. Dein Programm gibt %d solche Zeilen aus." % len(z)

def test_umrechnung_stimmt():
    """0 Grad sind 32.0, 50 Grad sind 122.0 und 100 Grad sind 212.0 Grad Fahrenheit"""
    z = _tabelle()
    assert len(z) == 3, "Die Tabelle soll 3 Zeilen mit 'Grad Celsius' haben. Dein Programm gibt %d solche Zeilen aus." % len(z)
    for zeile, (c, f) in zip(z, _SOLL):
        w = zahlen(zeile)
        assert len(w) == 2 and abs(w[0] - c) < 0.05 and abs(w[1] - f) < 0.05, "Bei %d Grad Celsius soll %.1f Grad Fahrenheit in der Zeile stehen. Dein Programm gibt aus: '%s'" % (c, f, zeile)
