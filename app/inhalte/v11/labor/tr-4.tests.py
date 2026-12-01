def _pruefe(liste, erste, letzte):
    aus, ns = mit_liste("noten", liste)
    ist = [l for l in zeilen(aus) if l.lower().startswith(("erste", "letzte"))]
    soll = ["Erste Note: %s" % erste, "Letzte Note: %s" % letzte]
    assert [l.lower() for l in ist] == [s.lower() for s in soll], "Bei noten = %s sollen diese Zeilen erscheinen:\n%s\nDein Programm gibt aus:\n%s\nDie Zeile mit der Liste nicht ändern." % (liste, ausgabe_text(soll), ausgabe_text(ist))

def test_erste_und_letzte():
    """noten = [2, 1, 3, 4]: Erste Note: 2, Letzte Note: 4"""
    _pruefe([2, 1, 3, 4], 2, 4)

def test_grenzfall_zwei_elemente():
    """Grenzfall zwei Noten [5, 3]: Erste Note: 5, Letzte Note: 3"""
    _pruefe([5, 3], 5, 3)

def test_grenzfall_ein_element():
    """Grenzfall eine einzige Note [4]: Erste und Letzte sind dieselbe Note"""
    _pruefe([4], 4, 4)

def test_andere_liste():
    """Andere Liste [1, 6, 2, 5, 3]: der letzte Wert entscheidet"""
    _pruefe([1, 6, 2, 5, 3], 1, 3)
