def _ist(name, soll):
    if name not in globals():
        fehler("%s fehlt" % name, tipp="Die Zeile soll stehen bleiben.")
    wert = globals()[name]
    if wert != soll:
        fehler("%s ist %r, das passt noch nicht" % (name, wert))

def test_zahlen():
    """Die Nummern von C und Z"""
    _ist("nummer_c", 67)
    _ist("nummer_z", 90)

def test_zeichen():
    """Die Zeichen zu 72, zum Byte und zur Hexzahl (Großbuchstaben)"""
    _ist("zeichen_72", "H")
    _ist("zeichen_byte", "B")
    _ist("zeichen_hex", "D")
