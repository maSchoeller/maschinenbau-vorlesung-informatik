# Geprüft werden Summe und teuerster Preis (die beiden Zahlen in dieser Reihenfolge), nicht der genaue Satz.

def _pruefe(preise, summe, teuer):
    eingaben = preise + [0]
    pruefe_ausgabe(eingaben, zahlen=[summe, teuer],
                   bei="Bei den Preisen %s" % ", ".join(str(p) for p in preise) if preise else "Bei sofort 0",
                   beispiel="Summe: %.2f Euro, teuerster Artikel: %.2f Euro" % (summe, teuer))

def test_drei_artikel():
    """2.5, 7.5, 4.5: Summe 14.50, teuerster 7.50"""
    _pruefe([2.5, 7.5, 4.5], 14.5, 7.5)

def test_grenzfall_nichts():
    """Grenzfall: sofort 0, Summe 0.00 und teuerster 0.00"""
    _pruefe([], 0, 0)

def test_teuerster_zuerst():
    """7.5, 2, 3: der teuerste steht am Anfang"""
    _pruefe([7.5, 2, 3], 12.5, 7.5)

def test_ein_artikel():
    """5: Summe und teuerster sind gleich"""
    _pruefe([5], 5, 5)

def test_gleiche_preise():
    """3, 3, 3: Summe 9.00, teuerster 3.00"""
    _pruefe([3, 3, 3], 9, 3)
