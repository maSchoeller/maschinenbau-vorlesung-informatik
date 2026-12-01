def _pruefe(zeiten, soll):
    try:
        z = zeilen(run_program([str(t) for t in zeiten]))
    except AssertionError as e:
        t = str(e)
        if "EOFError" in t:
            raise AssertionError("Dein Programm hat mehr Eingaben verlangt als vorgesehen: Läuft die Schleife genau dreimal?\n" + t)
        raise
    ist = [l for l in z if l.lower().startswith("bestzeit")]
    assert len(ist) == 1, "Die Zeile 'Bestzeit: ...' soll genau einmal erscheinen, nach der Schleife. Dein Programm zeigt sie %s Mal." % len(ist)
    assert z[-1].lower() == soll.lower(), "Bei den Zeiten %s soll als letzte Zeile '%s' stehen. Dein Programm gibt zuletzt aus: '%s'" % (", ".join(str(t) for t in zeiten), soll, z[-1])

def test_mittlere_zeit():
    """Zeiten 54, 52, 57: Bestzeit: 52"""
    _pruefe([54, 52, 57], "Bestzeit: 52")

def test_grenzfall_letzter_lauf_am_besten():
    """Grenzfall Zeiten 60, 59, 58: der letzte Lauf ist der beste, Bestzeit: 58"""
    _pruefe([60, 59, 58], "Bestzeit: 58")

def test_grenzfall_erster_lauf_am_besten():
    """Grenzfall Zeiten 50, 70, 80: der erste Lauf ist der beste, Bestzeit: 50"""
    _pruefe([50, 70, 80], "Bestzeit: 50")

def test_gleiche_zeiten():
    """Zeiten 55, 55, 55: Bestzeit: 55"""
    _pruefe([55, 55, 55], "Bestzeit: 55")

def test_grosse_zeiten():
    """Zeiten 999, 1000, 1001: Bestzeit: 999"""
    _pruefe([999, 1000, 1001], "Bestzeit: 999")
