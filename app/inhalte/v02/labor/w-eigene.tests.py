# Geprüft wird die Entscheidung: Jacke oder T-Shirt, nicht der genaue Satz.

def _pruefe(temperatur, jacke):
    if jacke:
        pruefe_ausgabe([temperatur], woerter=["Jacke"], nicht=["T-Shirt"], bei="Bei %s Grad" % temperatur, beispiel="Jacke anziehen")
    else:
        pruefe_ausgabe([temperatur], woerter=["T-Shirt"], nicht=["Jacke"], bei="Bei %s Grad" % temperatur, beispiel="T-Shirt reicht")

def test_kalt():
    """8 Grad: Jacke anziehen"""
    _pruefe(8, True)

def test_knapp_drunter():
    """14.5 Grad: Jacke anziehen"""
    _pruefe(14.5, True)

def test_grenzfall():
    """Grenzfall 15 Grad: T-Shirt reicht"""
    _pruefe(15, False)

def test_warm():
    """22.5 Grad: T-Shirt reicht"""
    _pruefe(22.5, False)
