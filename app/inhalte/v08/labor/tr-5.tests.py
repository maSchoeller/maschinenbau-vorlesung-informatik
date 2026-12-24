# Geprüft werden die beiden Zahlen (je Person, übrig) und in der letzten Zeile, ob es aufgeht.

def _pruefe(kekse, personen, je, rest):
    z = zeilen(run_program([str(kekse), str(personen)]))
    if not any([x for x in zahlen(zeile)] == [je, rest] for zeile in z):
        fehler("Eine Zeile mit %s und %s (je Person, dann übrig) fehlt" % (je, rest), ausgabe=z[-1] if z else "",
               tipp="Ganze Kekse: int(kekse / personen). Was übrig bleibt: kekse % personen.")
    letzte = z[-1].lower() if z else ""
    stimmt = "geht" in letzte or "auf" in letzte
    if not stimmt or ("nicht" in letzte) != (rest != 0):
        fehler("In der letzten Zeile fehlt „%s“" % ("Es geht auf" if rest == 0 else "Es geht nicht auf"), ausgabe=z[-1] if z else "")

def test_geht_auf():
    """12 Kekse, 4 Personen: je 3, übrig 0, Es geht auf"""
    _pruefe(12, 4, 3, 0)

def test_rest():
    """14 Kekse, 4 Personen: je 3, übrig 2, Es geht nicht auf"""
    _pruefe(14, 4, 3, 2)

def test_grenzfall_weniger_kekse():
    """Grenzfall 3 Kekse, 5 Personen: je 0, übrig 3"""
    _pruefe(3, 5, 0, 3)

def test_eine_person():
    """20 Kekse, 1 Person: je 20, übrig 0"""
    _pruefe(20, 1, 20, 0)
