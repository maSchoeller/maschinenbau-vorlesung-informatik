def test_variablen():
    """karten hat den Wert 3, preis den Wert 9.5"""
    for name, soll in (("karten", 3), ("preis", 9.5)):
        if name not in globals():
            fehler("Variable %s fehlt" % name)
        if globals()[name] != soll:
            fehler("%s ist %r statt %r" % (name, globals()[name], soll))

def test_gesamt():
    """gesamt ist berechnet: 3 mal 9.5 sind 28.5"""
    if "gesamt" not in globals():
        fehler("Variable gesamt fehlt")
    if abs(gesamt - 28.5) >= 0.001:
        fehler("gesamt ist %r statt 28.5" % gesamt, tipp="gesamt soll aus karten und preis berechnet werden.")

def test_ausgabe():
    """Ausgabe: Gesamt: 28.5"""
    z = zeilen(AUSGABE)
    # wortlaut: die Aufgabe verlangt genau diese Ausgabezeile
    if "Gesamt: 28.5" not in z:
        fehler("„Gesamt: 28.5“ fehlt", ausgabe=z[-1] if z else "")
