def _pruefe(liste, erster, letzter):
    aus, ns = mit_liste("werte", liste)
    mit_zahl = [z for z in zeilen(aus) if zahlen(z)]
    if len(mit_zahl) != 2:
        fehler("%d Zeilen mit Zahlen statt 2" % len(mit_zahl), tipp="Eine Zeile für den ersten und eine für den letzten Durchmesser.")
    for zeile, soll, welche in ((mit_zahl[0], erster, "erste"), (mit_zahl[1], letzter, "letzte")):
        if soll not in zahlen(zeile):
            fehler("Der %s Durchmesser ist %d" % (welche, soll), ausgabe=zeile,
                   tipp="Welche Nummer hat das %s Element?" % welche)

def test_erster_und_letzter():
    """werte = [20, 19, 21, 22]: erst 20, dann 22"""
    _pruefe([20, 19, 21, 22], 20, 22)

def test_grenzfall_zwei_elemente():
    """Grenzfall zwei Bolzen [25, 23]: erst 25, dann 23"""
    _pruefe([25, 23], 25, 23)

def test_grenzfall_ein_element():
    """Grenzfall ein Bolzen [24]: Erster und letzter sind derselbe"""
    _pruefe([24], 24, 24)

def test_andere_liste():
    """Andere Liste [30, 36, 32, 35, 33]: der letzte Wert entscheidet"""
    _pruefe([30, 36, 32, 35, 33], 30, 33)
