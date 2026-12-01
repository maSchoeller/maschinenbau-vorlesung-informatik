_SOLL = [(-20, -4.0), (-10, 14.0), (0, 32.0), (10, 50.0), (20, 68.0), (30, 86.0), (40, 104.0)]

def _tabelle():
    text = run_program([])
    if "None" in text:
        fehler("None in der Ausgabe", ausgabe=[l for l in zeilen(text) if "None" in l][0], tipp="Die Funktion muss mit return zurückgeben, nicht mit print anzeigen.")
    return zeilen(text)

def _sieben(z):
    if len(z) != 7:
        fehler("%d Zeilen statt 7 (-20 bis 40 in 10er-Schritten)" % len(z), ausgabe=z[-1] if z else "")

def _zeile(zeile, c, f):
    w = zahlen(zeile)
    if len(w) != 2:
        fehler("%d Zahlen statt 2 (Celsius, Fahrenheit)" % len(w), ausgabe=zeile)
    if abs(w[0] - c) >= 0.05:
        fehler("Celsius %.10g statt %d" % (w[0], c), ausgabe=zeile)
    if abs(w[1] - f) >= 0.05:
        fehler("Bei %d Grad: %.1f statt %.1f" % (c, w[1], f), ausgabe=zeile,
               tipp="Vergiss das + 32 nicht." if abs(w[1] - c * 1.8) < 0.05 else None)

def test_sieben_zeilen():
    """Die Tabelle hat sieben Zeilen: -20, -10, 0, 10, 20, 30 und 40 Grad"""
    _sieben(_tabelle())

def test_jede_zeile_stimmt():
    """Jede Zeile enthält die Celsius- und die Fahrenheit-Temperatur, zum Beispiel 0 Grad Celsius = 32.0 Grad Fahrenheit"""
    z = _tabelle()
    _sieben(z)
    for zeile, (c, f) in zip(z, _SOLL):
        _zeile(zeile, c, f)

def test_grenzfall_null_grad():
    """Grenzfall 0 Grad: 32.0 Grad Fahrenheit, die Zeile steht an dritter Stelle"""
    z = _tabelle()
    if len(z) < 3:
        fehler("Dritte Zeile fehlt (0 Grad)", ausgabe=z[-1] if z else "")
    _zeile(z[2], 0, 32.0)
