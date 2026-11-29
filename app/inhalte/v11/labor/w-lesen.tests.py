def _ist(aus):
    return [l for l in zeilen(aus) if l.lower().startswith(("anzahl", "punkte"))]

def _pruefe(liste, nr, soll):
    aus, ns = mit_liste("punkte", liste, [nr])
    ist = _ist(aus)
    assert [l.lower() for l in ist] == [s.lower() for s in soll], "Bei punkte = %s und dem Index %s sollen diese Zeilen erscheinen:\n%s\nDein Programm gibt aus:\n%s\nDie Zeile mit der Liste nicht ändern." % (liste, nr, ausgabe_text(soll), ausgabe_text(ist))

def test_index_zwei():
    """Index 2: Anzahl: 4, Punkte: 12"""
    _pruefe([8, 5, 12, 6], 2, ["Anzahl: 4", "Punkte: 12"])

def test_grenzfall_erstes_element():
    """Grenzfall Index 0, das erste Element: Punkte: 8"""
    _pruefe([8, 5, 12, 6], 0, ["Anzahl: 4", "Punkte: 8"])

def test_grenzfall_letztes_element():
    """Grenzfall Index 3, das letzte Element: Punkte: 6"""
    _pruefe([8, 5, 12, 6], 3, ["Anzahl: 4", "Punkte: 6"])

def test_index_eins():
    """Index 1: Punkte: 5"""
    _pruefe([8, 5, 12, 6], 1, ["Anzahl: 4", "Punkte: 5"])

def test_andere_liste():
    """Andere Liste mit fünf Elementen: Anzahl: 5, der letzte Wert entscheidet"""
    _pruefe([3, 9, 1, 7, 2], 4, ["Anzahl: 5", "Punkte: 2"])
