def waermstes(lager):
    return max(lager.temperaturen, key=lambda feld: lager.temperaturen[feld])

def test_feld():
    """Nur das wärmste Feld ist rot"""
    pruefe_farben(lambda lager: {waermstes(lager): "rot"})

def test_gesagt():
    """Der Roboter sagt die höchste Temperatur"""
    pruefe_gesagt(lambda lager: lager.temperaturen[waermstes(lager)])

def test_dort():
    """Er sagt sie am wärmsten Feld"""
    for lauf in fahrten():
        gesagt = [s for s in lauf.spur if s["a"] == "sage"]
        if gesagt and (gesagt[-1]["s"], gesagt[-1]["y"]) != waermstes(lauf.start):
            lauf.fehler("Der Roboter spricht am falschen Feld.", tipp="Erst hinfahren, dann sagen.")
