def _pruefe(liste, soll):
    pruefe_ausgabe([], liste=("folge", liste), zahlen=[soll])
    out, ns = mit_liste("folge", liste)
    z = [l for l in zeilen(out) if zahlen(l)]
    if len(z) != 1 or len(zahlen(z[0])) != 1:
        fehler("%d Zahlen in der Ausgabe statt 1" % sum(len(zahlen(l)) for l in z), ausgabe=z[0] if z else "",
               tipp="Als einzige Ausgabe nur die längste Serie zeigen.")

def test_beispiel():
    """folge = [3, 3, 5, 5, 5, 2, 2]: 3"""
    _pruefe([3, 3, 5, 5, 5, 2, 2], 3)

def test_grenzfall_ein_element():
    """Grenzfall folge = [4]: 1"""
    _pruefe([4], 1)

def test_keine_serie():
    """folge = [1, 2, 3]: 1"""
    _pruefe([1, 2, 3], 1)

def test_alles_gleich():
    """folge = [7, 7, 7, 7]: 4"""
    _pruefe([7, 7, 7, 7], 4)

def test_beste_in_der_mitte():
    """folge = [2, 2, 9, 9, 9, 9, 1, 1, 1]: 4"""
    _pruefe([2, 2, 9, 9, 9, 9, 1, 1, 1], 4)

def test_serie_am_ende():
    """folge = [5, 1, 1, 1, 5, 5]: 3"""
    _pruefe([5, 1, 1, 1, 5, 5], 3)
