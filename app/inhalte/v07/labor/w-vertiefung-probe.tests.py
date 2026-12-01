# Tabellenzeilen werden an den Zahlen erkannt (zwei Zahlen, die erste ist 0, 50 oder 100), nicht an einem festen Wortlaut.
# Zeilen der Probeaufrufe („erwartet“, „bekommen“) zählen nicht dazu.
_SOLL = [(0, 32.0), (50, 122.0), (100, 212.0)]

def _tabelle():
    text = run_program([])
    if "None" in text:
        fehler("None in der Ausgabe", ausgabe=[l for l in zeilen(text) if "None" in l][0], tipp="Die Funktion zeigt ihr Ergebnis nur an. Sie braucht return.")
    return [l for l in zeilen(text) if len(zahlen(l)) == 2 and zahlen(l)[0] in (0, 50, 100) and not enthaelt(l, ("erwartet", "bekommen"))]

def _drei(z):
    if len(z) != 3:
        fehler("%d Tabellenzeilen statt 3 (0, 50, 100 Grad)" % len(z), ausgabe=z[-1] if z else "")

def test_drei_zeilen():
    """Die Tabelle hat drei Zeilen mit Celsius und Fahrenheit: 0, 50 und 100 Grad"""
    _drei(_tabelle())

def test_umrechnung_stimmt():
    """0 Grad sind 32.0, 50 Grad sind 122.0 und 100 Grad sind 212.0 Grad Fahrenheit"""
    z = _tabelle()
    _drei(z)
    for zeile, (c, f) in zip(z, _SOLL):
        w = zahlen(zeile)
        if abs(w[0] - c) >= 0.05:
            fehler("Celsius %.10g statt %d" % (w[0], c), ausgabe=zeile)
        if abs(w[1] - f) >= 0.05:
            fehler("Bei %d Grad: %.1f statt %.1f" % (c, w[1], f), ausgabe=zeile,
                   tipp="Vergiss das + 32 nicht." if abs(w[1] - c * 1.8) < 0.05 else None)
