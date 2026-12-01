# Geprüft wird der zweitgrößte Wert als einzige Ausgabe, nicht der Satz drumherum.

def _pruefe(liste, soll):
    assert soll == sorted(liste)[-2]
    pruefe_ausgabe([], liste=("werte", liste), zahlen=[soll], tipps={max(liste): "Das ist der größte Wert. Gesucht ist der zweitgrößte."},
                   bei="Bei werte = %s" % liste, beispiel=str(soll))
    out, ns = mit_liste("werte", liste)
    mit_zahlen = [l for l in zeilen(out) if zahlen(l)]
    assert len(mit_zahlen) == 1 and len(zahlen(mit_zahlen[0])) == 1, "Bei werte = %s soll nur der zweitgrößte Wert erscheinen, ohne weitere Zahlen. Dein Programm gibt aus:\n%s" % (liste, ausgabe_text(zeilen(out)))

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
