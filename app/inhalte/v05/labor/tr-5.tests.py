# Geprüft werden Tag und Temperatur (die beiden Zahlen in dieser Reihenfolge), nicht der genaue Satz.

def _pruefe(werte, tag, grad):
    pruefe_ausgabe([len(werte)] + werte, zahlen=[tag, grad],
                   bei="Bei den Temperaturen %s" % ", ".join(str(w) for w in werte),
                   beispiel="Wärmster Tag: %s mit %s Grad" % (tag, grad))

def test_mitte():
    """12, 18, 27, 9: Tag 3 mit 27 Grad"""
    _pruefe([12, 18, 27, 9], 3, 27)

def test_grenzfall_minusgrade():
    """Grenzfall -5, -2, -8: alle unter null, Tag 2 mit -2 Grad"""
    _pruefe([-5, -2, -8], 2, -2)

def test_gleichstand():
    """20, 25, 25: bei Gleichstand zählt der erste Tag (2)"""
    _pruefe([20, 25, 25], 2, 25)

def test_erster_tag():
    """30, 1, 2: der erste Tag ist der wärmste"""
    _pruefe([30, 1, 2], 1, 30)

def test_ein_tag():
    """Nur ein Tag: Tag 1 mit 7 Grad"""
    _pruefe([7], 1, 7)
