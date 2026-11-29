def _pruefe(liste, soll):
    out, ns = mit_liste("punkte", liste)
    z = zeilen(out)
    ist = [l for l in z if l.lower().startswith("durchschnitt")]
    hilfe = ""
    if ist and ist != [soll]:
        hilfe = "\nPasst die Summe zu den Zahlen? Wo steht summe = 0, vor oder in der Schleife?"
    assert ist == [soll], "Bei punkte = %s soll die Zeile '%s' erscheinen. Dein Programm gibt aus:\n%s%s" % (liste, soll, ausgabe_text(z), hilfe)

def test_vier_punkte():
    """punkte = [8, 5, 9, 6]: Durchschnitt: 7.00"""
    _pruefe([8, 5, 9, 6], "Durchschnitt: 7.00")

def test_grenzfall_ein_element():
    """Grenzfall punkte = [7]: Durchschnitt: 7.00"""
    _pruefe([7], "Durchschnitt: 7.00")

def test_zwei_punkte():
    """punkte = [2, 4]: Durchschnitt: 3.00"""
    _pruefe([2, 4], "Durchschnitt: 3.00")

def test_drei_punkte():
    """punkte = [1, 2, 2]: Durchschnitt: 1.67"""
    _pruefe([1, 2, 2], "Durchschnitt: 1.67")
