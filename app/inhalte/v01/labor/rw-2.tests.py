def test_pakete():
    """Beide Pakete stehen auf Zielen"""
    pruefe_pakete()

def test_zeilen():
    """Höchstens 25 Befehlszeilen"""
    pruefe_zeilen(25, tipp="Probier in Gedanken eine andere Reihenfolge: Wo stehst du nach dem ersten Abstellen, und was liegt in der Nähe?")
