# Tabellenzeilen werden an den Zahlen erkannt (zwei Zahlen, die erste ist 0, 50 oder 100), nicht an einem festen Wortlaut.
# Zeilen der Probeaufrufe („erwartet“, „bekommen“) zählen nicht dazu.
_SOLL = [(0, 32.0), (50, 122.0), (100, 212.0)]

def _tabelle():
    text = run_program([])
    assert "None" not in text, "In der Ausgabe steht None. Die Funktion zeigt ihr Ergebnis nur an, gibt aber nichts zurück. Sie braucht return."
    return [l for l in zeilen(text) if len(zahlen(l)) == 2 and zahlen(l)[0] in (0, 50, 100) and not enthaelt(l, ("erwartet", "bekommen"))]

def test_drei_zeilen():
    """Die Tabelle hat drei Zeilen: 0, 50 und 100 Grad"""
    z = _tabelle()
    assert len(z) == 3, "Die Tabelle soll 3 Zeilen mit je Celsius- und Fahrenheit-Wert für 0, 50 und 100 haben. Dein Programm gibt %d solche Zeilen aus." % len(z)

def test_umrechnung_stimmt():
    """0 Grad sind 32.0, 50 Grad sind 122.0 und 100 Grad sind 212.0 Grad Fahrenheit"""
    z = _tabelle()
    assert len(z) == 3, "Die Tabelle soll 3 Zeilen mit je Celsius- und Fahrenheit-Wert für 0, 50 und 100 haben. Dein Programm gibt %d solche Zeilen aus." % len(z)
    for zeile, (c, f) in zip(z, _SOLL):
        w = zahlen(zeile)
        assert len(w) == 2 and abs(w[0] - c) < 0.05 and abs(w[1] - f) < 0.05, "Bei %d Grad Celsius soll %.1f Grad Fahrenheit in der Zeile stehen. Dein Programm gibt aus: '%s'" % (c, f, zeile)
