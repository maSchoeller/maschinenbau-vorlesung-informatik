# Geprüft wird die Entscheidung (nochmal würfeln oder der Nächste ist dran), nicht der genaue Satz.

def _pruefe(wurf, nochmal):
    bei = "Bei Wurf %s" % wurf
    if nochmal:
        pruefe_ausgabe([wurf], woerter=["nochmal"], nicht=["Nächste"], bei=bei, beispiel="Nochmal würfeln")
    else:
        pruefe_ausgabe([wurf], woerter=["Nächste"], nicht=["nochmal"], bei=bei, beispiel="Der Nächste ist dran")

def test_eins():
    """Wurf 1: nochmal würfeln"""
    _pruefe(1, True)

def test_sechs():
    """Wurf 6: nochmal würfeln"""
    _pruefe(6, True)

def test_drei():
    """Wurf 3: der Nächste ist dran"""
    _pruefe(3, False)
