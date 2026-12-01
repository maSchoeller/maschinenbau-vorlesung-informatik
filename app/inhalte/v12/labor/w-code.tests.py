def _pruefe(liste, soll):
    out, ns = mit_liste("noten", liste)
    z = zeilen(out)
    ist = [l for l in z if l.lower().startswith("durchschnitt")]
    hilfe = ""
    if not ist:
        hilfe = "\nEs fehlt die Zeile mit der Ausgabe. Sie beginnt mit 'Durchschnitt:'."
    assert ist == [soll], "Bei noten = %s soll die Zeile '%s' erscheinen. Dein Programm gibt aus:\n%s%s" % (liste, soll, ausgabe_text(z), hilfe)

def test_fuenf_noten():
    """noten = [2, 1, 3, 2, 4]: Durchschnitt: 2.40"""
    _pruefe([2, 1, 3, 2, 4], "Durchschnitt: 2.40")

def test_grenzfall_ein_element():
    """Grenzfall noten = [5]: Durchschnitt: 5.00"""
    _pruefe([5], "Durchschnitt: 5.00")

def test_zwei_noten():
    """noten = [1, 5]: Durchschnitt: 3.00"""
    _pruefe([1, 5], "Durchschnitt: 3.00")

def test_sechs_noten():
    """noten = [3, 1, 4, 1, 5, 2]: Durchschnitt: 2.67"""
    _pruefe([3, 1, 4, 1, 5, 2], "Durchschnitt: 2.67")

def test_gleiche_noten():
    """noten = [4, 4, 4]: Durchschnitt: 4.00"""
    _pruefe([4, 4, 4], "Durchschnitt: 4.00")
