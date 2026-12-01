# Geprüft wird, wer Sieger ist: der Name, der zuerst genannt wird („Anna gewinnt gegen Ben“ zählt für Anna). Der genaue Satz ist egal.

def _pruefe(anna, ben, name):
    andere = "Ben" if name == "Anna" else "Anna"
    pruefe_ausgabe([anna, ben], zuerst=[name, andere],
                   bei="Bei %s und %s Fingern" % (anna, ben), beispiel="Sieger: %s" % name)

def test_drei_und_fuenf():
    """3 und 5 Finger: Summe 8, Anna gewinnt"""
    _pruefe(3, 5, "Anna")

def test_drei_und_vier():
    """3 und 4 Finger: Summe 7, Ben gewinnt"""
    _pruefe(3, 4, "Ben")

def test_grenzfall_kleinste_summe():
    """Grenzfall 1 und 1 Finger: Summe 2, Anna gewinnt"""
    _pruefe(1, 1, "Anna")

def test_grenzfall_groesste_summe():
    """Grenzfall 5 und 5 Finger: Summe 10, Anna gewinnt"""
    _pruefe(5, 5, "Anna")

def test_fuenf_und_vier():
    """5 und 4 Finger: Summe 9, Ben gewinnt"""
    _pruefe(5, 4, "Ben")

def test_zwei_und_drei():
    """2 und 3 Finger: Summe 5, Ben gewinnt"""
    _pruefe(2, 3, "Ben")
