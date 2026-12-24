# Geprüft wird der zweitgrößte Wert als einzige Zahl, nicht der Satz drumherum.

def _pruefe(liste, soll):
    pruefe_ausgabe([], liste=("werte", liste), zahlen=[soll], tipps={max(liste): "Das ist der größte Wert. Gesucht ist der zweitgrößte."})
    out, ns = mit_liste("werte", liste)
    mit_zahlen = [l for l in zeilen(out) if zahlen(l)]
    if len(mit_zahlen) != 1 or len(zahlen(mit_zahlen[0])) != 1:
        fehler("%d Zahlen in der Ausgabe statt 1" % sum(len(zahlen(l)) for l in mit_zahlen), ausgabe=mit_zahlen[0] if mit_zahlen else "",
               tipp="Der zweitgrößte Wert soll die einzige Zahl sein.")

def test_beispiel():
    """werte = [4, 9, 2, 7]: der zweitgrößte ist 7"""
    _pruefe([4, 9, 2, 7], 7)

def test_grenzfall_zwei_werte():
    """Grenzfall werte = [1, 2]: der zweitgrößte ist 1"""
    _pruefe([1, 2], 1)

def test_zwei_werte_umgekehrt():
    """werte = [2, 1]: der zweitgrößte ist 1"""
    _pruefe([2, 1], 1)

def test_absteigend():
    """werte = [9, 8, 7]: der zweitgrößte ist 8"""
    _pruefe([9, 8, 7], 8)

def test_aufsteigend():
    """werte = [7, 8, 9]: der zweitgrößte ist 8"""
    _pruefe([7, 8, 9], 8)

def test_gemischt():
    """werte = [5, 9, 1, 8, 3]: der zweitgrößte ist 8"""
    _pruefe([5, 9, 1, 8, 3], 8)

def test_minuszahlen():
    """werte = [-4, -9, -2, -7]: der zweitgrößte ist -4"""
    _pruefe([-4, -9, -2, -7], -4)
