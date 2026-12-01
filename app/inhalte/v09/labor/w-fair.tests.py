# Geprüft werden die Zahl der Würfe (ein randint(1, 6) je Wurf) und der Anteil der Sechsen in einer Zeile, nicht der Wortlaut.

def _pruefe(werte, n, soll):
    # werte: die Augenzahlen, die random.randint(1, 6) nacheinander liefert (der letzte gilt weiter)
    z, aufrufe = mit_zufall(werte, [n])
    if aufrufe != [(1, 6)] * n:
        fehler("randint %d-mal aufgerufen statt %d-mal" % (len(aufrufe), n),
               tipp="Ein Aufruf von randint(1, 6) je Wurf, nicht mehr und nicht weniger.")
    pruefe_ausgabe([n], zufall=werte, zahlen=[soll], toleranz=0.0006,
                   bei="Bei %s Würfen" % n, beispiel="Anteil der Sechsen: %.3f" % soll)

def test_zehn_von_sechzig():
    """60 Würfe, genau 10 Sechsen: Anteil 0.167"""
    _pruefe([1, 2, 3, 4, 5, 6] * 10, 60, 10 / 60)

def test_grenzfall_nur_sechsen():
    """Grenzfall 10 Würfe, alle eine Sechs: Anteil 1.000"""
    _pruefe([6], 10, 1.0)

def test_grenzfall_keine_sechs():
    """Grenzfall 10 Würfe, keine Sechs: Anteil 0.000"""
    _pruefe([1, 5, 2, 4, 3], 10, 0.0)

def test_nur_fuenfen():
    """Grenzfall 5 Würfe, nur Fünfen: Anteil 0.000 (nur die Sechs zählt)"""
    _pruefe([5], 5, 0.0)

def test_grosses_n():
    """600 Würfe mit 100 Sechsen: Anteil 0.167"""
    _pruefe([1, 2, 3, 4, 5, 6] * 100, 600, 100 / 600)

def test_echter_zufall():
    """6000 echte Würfe: Der Anteil liegt nahe bei einem Sechstel (zwischen 0.14 und 0.195)"""
    pruefe_ausgabe([6000], zahlen=[1 / 6], toleranz=0.0275,
                   tipps={6000 / 6: "Teile durch die Zahl der Würfe n, nicht durch 6."},
                   bei="Bei 6000 Würfen", beispiel="Anteil der Sechsen: 0.167")
