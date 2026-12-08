# Geprüft werden Zahl der Münzen und Rückgeld (die beiden Zahlen in dieser Reihenfolge), nicht der genaue Satz.

def _pruefe(muenzen, anzahl, rueckgeld):
    zeile = pruefe_ausgabe(muenzen, zahlen=[anzahl, rueckgeld],
                           bei="Bei den Münzen %s" % ", ".join(str(m) for m in muenzen),
                           beispiel="%s Münzen, Rückgeld: %.2f Euro" % (anzahl, rueckgeld))
    text = "%.2f" % rueckgeld
    if text not in zeile.replace(":", " ").replace(",", " ").split():
        fehler("Rückgeld nicht mit zwei Nachkommastellen", ausgabe=zeile, tipp="Formatiere die Zahl mit zwei Nachkommastellen, z. B. :.2f im f-String.")

def test_eine_muenze():
    """2: eine Münze, Rückgeld 0.00"""
    _pruefe([2], 1, 0)

def test_grenzfall_genau():
    """Grenzfall 1, 0.5, 0.5: genau 2 Euro, drei Münzen, Rückgeld 0.00"""
    _pruefe([1, 0.5, 0.5], 3, 0)

def test_zu_viel():
    """1, 2: zwei Münzen, Rückgeld 1.00"""
    _pruefe([1, 2], 2, 1)

def test_knapp_darueber():
    """0.5, 2: zwei Münzen, Rückgeld 0.50"""
    _pruefe([0.5, 2], 2, 0.5)

def test_viele_kleine():
    """0.5 dreimal, dann 1: vier Münzen, Rückgeld 0.50"""
    _pruefe([0.5, 0.5, 0.5, 1], 4, 0.5)
