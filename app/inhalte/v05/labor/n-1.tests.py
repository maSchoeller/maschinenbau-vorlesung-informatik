import bauteil3d as _b

def _teile():
    if not ("treppe" in globals() and isinstance(treppe, dict) and "vertices" in treppe):
        fehler("Variable treppe fehlt", tipp="Die Treppe soll weiter in treppe stehen.")
    return treppe["vertices"]

def _hoehe(i):
    werte = [p[2] for p in _teile() if abs(p[0] - 25 * i) <= 10.5]
    return max(werte) if werte else 0

def test_hoechste_links():
    """Die Säule ganz links ist 60 mm hoch"""
    if abs(_hoehe(0) - 60) > 0.5:
        fehler("%d mm statt 60 mm links" % _hoehe(0), tipp="Die erste Säule entsteht vor der Schleife.")

def test_stufen():
    """Von links nach rechts 60, 50, 40, 30, 20 und 10 mm"""
    ist = [int(round(_hoehe(i))) for i in range(6)]
    soll = [60, 50, 40, 30, 20, 10]
    if ist != soll:
        k = [i for i in range(6) if ist[i] != soll[i]][0]
        fehler("Säule %d ist %d mm statt %d mm hoch" % (k + 1, ist[k], soll[k]))

def test_sechs_saeulen():
    """Es sind sechs Säulen, die erste bei x = 0, die letzte bei x = 125"""
    breite = _b.abmessungen(treppe)[0]
    links = min(p[0] for p in _teile())
    if abs(breite - 145) > 0.5 or abs(links + 10) > 0.5:
        fehler("Die Treppe ist %.0f mm breit statt 145 mm" % breite, tipp="Sechs Säulen im Abstand von 25 mm.")
