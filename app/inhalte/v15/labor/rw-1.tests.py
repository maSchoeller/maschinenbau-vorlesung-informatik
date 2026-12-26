def waermstes(lager):
    return max(lager.temperaturen, key=lambda feld: lager.temperaturen[feld])

def test_feld():
    """Nur das wärmste Feld ist rot"""
    pruefe_farben(lambda lager: {waermstes(lager): "rot"})

def test_gesagt():
    """Der Roboter sagt die höchste Temperatur"""
    pruefe_gesagt(lambda lager: lager.temperaturen[waermstes(lager)])
