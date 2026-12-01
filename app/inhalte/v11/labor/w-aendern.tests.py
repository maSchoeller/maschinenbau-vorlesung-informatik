import ast

def _pruefe(liste, nr, plus, soll):
    aus, ns = mit_liste("punkte", liste, [nr, plus])
    zl = [l for l in zeilen(aus) if l.startswith("[")]
    # wortlaut: die ausgegebene Liste selbst ist das Ergebnis
    if [l.replace(" ", "") for l in zl] == [str(soll).replace(" ", "")]:
        return
    ausgabe = zl[0] if zl else ""
    if not zl:
        fehler("Liste fehlt", ausgabe=ausgabe, tipp="Gib die Liste nach der Änderung mit print aus.")
    try:
        ist = ast.literal_eval(zl[0])
    except Exception:
        ist = None
    if len(zl) > 1:
        fehler("%d Listen statt 1" % len(zl), ausgabe=ausgabe)
    if not isinstance(ist, list):
        fehler("keine Liste", ausgabe=ausgabe)
    if len(ist) != len(soll):
        fehler("%d Elemente statt %d" % (len(ist), len(soll)), ausgabe=ausgabe)
    i = next((k for k in range(len(soll)) if ist[k] != soll[k]), None)
    if i is None:
        fehler("Schreibweise weicht ab", ausgabe=ausgabe, tipp="Es sind ganze Zahlen ohne Nachkommastellen.")
    fehler("punkte[%d] ist %s statt %s" % (i, ist[i], soll[i]), ausgabe=ausgabe,
           tipp="Die Liste ist noch unverändert." if ist == liste else None)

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
