def _pruefe(werte):
    assert "umkehren" in globals() and callable(umkehren), "Die Funktion umkehren(werte) fehlt. Steht def umkehren(werte): im Programm?"
    liste = list(werte)
    soll = list(liste)
    erwartet = list(reversed(soll))
    ist = umkehren(liste)
    if ist is not None:
        if isinstance(ist, list) and ist == erwartet and liste == soll:
            raise AssertionError("Du hast eine neue Liste gebaut und zurückgegeben. Die Liste draußen soll sich ändern, und die Funktion gibt nichts zurück.")
        raise AssertionError("Die Funktion soll nichts zurückgeben. Sie ändert die Liste selbst. Deine Funktion gibt %r zurück." % (ist,))
    assert liste == erwartet, "Nach umkehren(%s) soll die Liste %s heißen. Bei dir steht darin %s." % (soll, erwartet, liste)

def test_fuenf_elemente():
    """[1, 2, 3, 4, 5] wird [5, 4, 3, 2, 1]"""
    _pruefe([1, 2, 3, 4, 5])

def test_vier_elemente():
    """[1, 2, 3, 4] wird [4, 3, 2, 1]"""
    _pruefe([1, 2, 3, 4])

def test_grenzfall_ein_element():
    """Grenzfall [7] bleibt [7]"""
    _pruefe([7])

def test_doppelte_werte():
    """[4, 4, 9] wird [9, 4, 4]"""
    _pruefe([4, 4, 9])

def test_grenzfall_leere_liste():
    """Grenzfall [] bleibt [] ohne Fehler"""
    _pruefe([])
