# Geprüft wird die Entscheidung (Lieferung gratis oder 3 Euro), nicht der genaue Satz.

def _pruefe(wert, km, gratis):
    bei = "Bei %s Euro Bestellwert und %s km" % (wert, km)
    if gratis:
        pruefe_ausgabe([wert, km], woerter=[("gratis", "kostenlos")], nicht=["3 Euro"], bei=bei, beispiel="Lieferung gratis")
    else:
        pruefe_ausgabe([wert, km], zahlen=[3], nicht=["gratis", "kostenlos"], bei=bei, beispiel="Lieferung 3 Euro")

def test_beides_stimmt():
    """25 Euro, 3 km: Lieferung gratis"""
    _pruefe(25, 3, True)

def test_grenzfall():
    """Grenzfall 20 Euro, 5 km: Lieferung gratis"""
    _pruefe(20, 5, True)

def test_zu_wenig_bestellt():
    """15 Euro, 3 km: Lieferung 3 Euro"""
    _pruefe(15, 3, False)

def test_zu_weit():
    """25 Euro, 8 km: Lieferung 3 Euro"""
    _pruefe(25, 8, False)

def test_beides_falsch():
    """10 Euro, 10 km: Lieferung 3 Euro"""
    _pruefe(10, 10, False)
