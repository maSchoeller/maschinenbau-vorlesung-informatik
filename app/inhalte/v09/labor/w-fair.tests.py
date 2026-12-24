# Geprüft werden die Zahl der Würfe (zweimal randint(1, 6) je Wurf) und der Anteil mit Pasch in einer Zeile, nicht der Wortlaut.

def _pruefe(werte, n, soll, tipps=None):
    # werte: die Augenzahlen, die random.randint(1, 6) nacheinander liefert (der letzte gilt weiter)
    z, aufrufe = mit_zufall(werte, [n])
    if aufrufe != [(1, 6)] * (2 * n):
        fehler("randint %d-mal aufgerufen statt %d-mal" % (len(aufrufe), 2 * n),
               tipp="Zwei Würfel je Wurf: zweimal wurf() und beide Zahlen merken.")
    pruefe_ausgabe([n], zufall=werte, zahlen=[soll], toleranz=0.0006, tipps=tipps,
                   bei="Bei %s Würfen" % n, beispiel="Anteil Pasch: %.3f" % soll)

# zehn Würfe zu je zwei Würfeln, davon einer ein Pasch
_REIHE = [1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 1, 3, 2, 4, 3, 5, 4, 6]

def test_einer_von_zehn():
    """60 Würfe, genau 6 mit Pasch: Anteil 0.100"""
    _pruefe(_REIHE * 6, 60, 6 / 60, tipps={6 / 6: "Teile durch die Zahl der Würfe n, nicht durch 6."})

def test_grenzfall_immer_pasch():
    """Grenzfall 10 Würfe, immer zwei Sechsen: Anteil 1.000"""
    _pruefe([6], 10, 1.0)

def test_grenzfall_nie_pasch():
    """Grenzfall 10 Würfe, nie gleiche Zahlen: Anteil 0.000"""
    _pruefe([1, 2] * 10, 10, 0.0)

def test_auch_andere_zahlen():
    """Grenzfall 5 Würfe, immer zwei Dreien: Anteil 1.000 (jeder Pasch zählt)"""
    _pruefe([3], 5, 1.0)

def test_grosses_n():
    """600 Würfe, davon 60 mit Pasch: Anteil 0.100"""
    _pruefe(_REIHE * 60, 600, 60 / 600)

def test_echter_zufall():
    """6000 echte Würfe: Der Anteil liegt nahe bei einem Sechstel (zwischen 0.14 und 0.195)"""
    pruefe_ausgabe([6000], zahlen=[1 / 6], toleranz=0.0275,
                   bei="Bei 6000 Würfen", beispiel="Anteil Pasch: 0.167")
