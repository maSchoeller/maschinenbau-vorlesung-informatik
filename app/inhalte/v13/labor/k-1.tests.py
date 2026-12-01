def _pruefe(werte):
    if "umkehren" not in globals() or not callable(umkehren):
        fehler("Funktion umkehren(werte) fehlt", tipp="Steht def umkehren(werte): im Programm?")
    liste = list(werte)
    soll = list(liste)
    erwartet = list(reversed(soll))
    ist = umkehren(liste)
    if ist is not None:
        if isinstance(ist, list) and ist == erwartet and liste == soll:
            fehler("umkehren(%s) gibt eine neue Liste zurück" % soll, tipp="Die Liste draußen soll sich ändern, die Funktion gibt nichts zurück.")
        fehler("umkehren(%s) gibt %r statt nichts" % (soll, ist), tipp="Die Funktion ändert die Liste selbst, sie gibt nichts zurück.")
    if liste != erwartet:
        fehler("Liste danach %s statt %s" % (liste, erwartet))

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
