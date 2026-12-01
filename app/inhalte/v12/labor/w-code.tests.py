import re

def _pruefe(liste, soll):
    zeile = pruefe_ausgabe([], liste=("noten", liste), zeile_mit="durchschnitt", zahlen=[soll], toleranz=0.005,
                           tipps={liste[-1]: "Das ist die letzte Note. Gesucht ist der Durchschnitt."})
    # Form: Die Aufgabe verlangt zwei Nachkommastellen.
    soll_text = "%.2f" % soll
    zahl = next((x for x in re.findall(r"-?\d+(?:\.\d+)?", zeile) if abs(float(x) - soll) <= 0.005), None)
    if zahl is None:
        fehler("Zahl mit Komma statt Punkt", ausgabe=zeile)
    if zahl != soll_text:
        fehler("%s statt %s" % (zahl, soll_text), ausgabe=zeile, tipp="Zwei Nachkommastellen, zum Beispiel mit :.2f.")

def test_fuenf_noten():
    """noten = [2, 1, 3, 2, 4]: Durchschnitt: 2.40"""
    _pruefe([2, 1, 3, 2, 4], 2.4)

def test_grenzfall_ein_element():
    """Grenzfall noten = [5]: Durchschnitt: 5.00"""
    _pruefe([5], 5.0)

def test_zwei_noten():
    """noten = [1, 5]: Durchschnitt: 3.00"""
    _pruefe([1, 5], 3.0)

def test_sechs_noten():
    """noten = [3, 1, 4, 1, 5, 2]: Durchschnitt: 2.67"""
    _pruefe([3, 1, 4, 1, 5, 2], 2.67)

def test_gleiche_noten():
    """noten = [4, 4, 4]: Durchschnitt: 4.00"""
    _pruefe([4, 4, 4], 4.0)
