# Geprüft werden Gewinn und Bilanz in den Zeilen mit diesen Wörtern. Die Lose sind für den Test festgelegt.

def _pruefe(lose, gewinn_soll):
    z, aufrufe = mit_zufall(lose, [len(lose)])
    if aufrufe != [(1, 100)] * len(lose):
        fehler("%d Lose erwartet, %d-mal gezogen" % (len(lose), len(aufrufe)), tipp="Zieh für jedes Los neu mit random.randint(1, 100).")
    for wort, soll in (("Gewinn", gewinn_soll), ("Bilanz", gewinn_soll - len(lose))):
        kandidaten = [zeile for zeile in z if enthaelt(zeile, wort)]
        if not kandidaten or zahlen(kandidaten[-1])[-1:] != [soll]:
            fehler("Zeile mit %s: %d erwartet" % (wort, soll), ausgabe=z[-1] if z else "")

def test_grenzfaelle():
    """Grenzfälle 5, 6, 25, 26: Gewinn 54, Bilanz 50"""
    _pruefe([5, 6, 25, 26], 54)

def test_hauptgewinn():
    """Ein Los mit 1: Gewinn 50, Bilanz 49"""
    _pruefe([1], 50)

def test_nieten():
    """Drei Lose mit 100: Gewinn 0, Bilanz -3"""
    _pruefe([100, 100, 100], 0)

def test_gemischt():
    """20, 3, 80, 25: Gewinn 54"""
    _pruefe([20, 3, 80, 25], 54)
