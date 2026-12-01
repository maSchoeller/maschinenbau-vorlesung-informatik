# Geprüft wird die kleinste Zeit (steht irgendwo in der Ausgabe), nicht der Satz drumherum.

def _pruefe(zeiten, soll):
    try:
        pruefe_ausgabe(zeiten, woerter=[("bestzeit", "beste zeit", "kleinste", "schnellste", "minimum")], zahlen=[soll],
                       tipps={max(zeiten): "Das ist die größte Zeit. Gesucht ist die kleinste.",
                              1000: "Das ist der Startwert. Wird er durch die Zeiten ersetzt?"},
                       bei="Bei den Zeiten %s" % ", ".join(str(t) for t in zeiten), beispiel="Bestzeit: %d" % soll)
    except AssertionError as e:
        t = str(e)
        if "EOFError" in t:
            raise AssertionError("Dein Programm hat mehr Eingaben verlangt als vorgesehen: Läuft die Schleife genau dreimal?\n" + t)
        raise

def test_mittlere_zeit():
    """Zeiten 54, 52, 57: kleinste Zeit 52"""
    _pruefe([54, 52, 57], 52)

def test_grenzfall_letzter_lauf_am_besten():
    """Grenzfall Zeiten 60, 59, 58: der letzte Lauf ist der beste, 58"""
    _pruefe([60, 59, 58], 58)

def test_grenzfall_erster_lauf_am_besten():
    """Grenzfall Zeiten 50, 70, 80: der erste Lauf ist der beste, 50"""
    _pruefe([50, 70, 80], 50)

def test_gleiche_zeiten():
    """Zeiten 55, 55, 55: kleinste Zeit 55"""
    _pruefe([55, 55, 55], 55)

def test_grosse_zeiten():
    """Zeiten 999, 1000, 1001: kleinste Zeit 999"""
    _pruefe([999, 1000, 1001], 999)
