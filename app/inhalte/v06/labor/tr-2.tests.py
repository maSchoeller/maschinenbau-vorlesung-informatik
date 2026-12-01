# Geprüft wird die Anzahl der Paare in einer Zeile, die Paare (oder Anzahl) nennt.

def _pruefe(summe, soll):
    tipps = {}
    tipps.setdefault(len([1 for i in range(1, 7) for j in range(1, 7) if i <= j and i + j == summe]), "Du zählst (3, 4) und (4, 3) nur einmal. Die beiden Würfel sind verschieden, beide Reihenfolgen zählen.")
    tipps.setdefault(len([1 for i in range(1, 6) for j in range(1, 6) if i + j == summe]), "Ein Würfel hat 6 Augen. range(1, 6) hört schon bei 5 auf.")
    tipps.pop(soll, None)
    pruefe_ausgabe([summe], zahlen=[soll], woerter=[("Paare", "Paar", "Kombinationen", "Möglichkeiten", "Anzahl")], tipps=tipps,
                   bei="Bei der Augensumme %s" % summe, beispiel="Paare: %d" % soll)

def test_sieben():
    """Summe 7: sechs Paare"""
    _pruefe(7, 6)

def test_zwoelf_beide_grenzen():
    """Summe 12: ein Paar, nur 6 und 6, beide Schleifen laufen bis 6"""
    _pruefe(12, 1)

def test_zwei():
    """Summe 2: ein Paar, nur 1 und 1"""
    _pruefe(2, 1)

def test_acht():
    """Summe 8: fünf Paare"""
    _pruefe(8, 5)

def test_grenzfall_dreizehn():
    """Grenzfall Summe 13: kein Paar"""
    _pruefe(13, 0)

def test_grenzfall_eins():
    """Grenzfall Summe 1: kein Paar, die kleinste Summe ist 2"""
    _pruefe(1, 0)
