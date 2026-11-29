def _pruefe(liste, nr, plus, soll):
    aus, ns = mit_liste("punkte", liste, [nr, plus])
    ist = [l.replace(" ", "") for l in zeilen(aus) if l.startswith("[")]
    erwartet = str(soll).replace(" ", "")
    assert ist == [erwartet], "Bei punkte = %s, dem Index %s und %s Punkten dazu soll die Liste %s erscheinen:\n%s\nDein Programm gibt aus:\n%s\nDie Zeile mit der Liste nicht ändern." % (liste, nr, plus, soll, ausgabe_text([erwartet]), ausgabe_text(ist))

def test_index_eins():
    """Index 1, dazu 3: [8, 8, 12, 6]"""
    _pruefe([8, 5, 12, 6], 1, 3, [8, 8, 12, 6])

def test_grenzfall_letztes_element():
    """Grenzfall Index 3, das letzte Element, dazu 4: [8, 5, 12, 10]"""
    _pruefe([8, 5, 12, 6], 3, 4, [8, 5, 12, 10])

def test_grenzfall_erstes_element():
    """Grenzfall Index 0, das erste Element, dazu 1: [9, 5, 12, 6]"""
    _pruefe([8, 5, 12, 6], 0, 1, [9, 5, 12, 6])

def test_index_zwei():
    """Index 2, dazu 10: [8, 5, 22, 6]"""
    _pruefe([8, 5, 12, 6], 2, 10, [8, 5, 22, 6])

def test_andere_liste():
    """Andere Liste mit drei Elementen, Index 1, dazu 10: der letzte Wert ändert das Ergebnis"""
    _pruefe([1, 2, 3], 1, 10, [1, 12, 3])
