# Geprüft wird die Medaille (Entscheidung), nicht der Satz drumherum.

MEDAILLEN = ["Gold", "Silber", "Bronze", "keine"]

def _pruefe(punkte, soll):
    andere = [m for m in MEDAILLEN if m != soll]
    pruefe_ausgabe([punkte], woerter=[soll], nicht=andere,
                   bei="Bei %s Punkten" % punkte,
                   beispiel="Medaille: " + soll)

def test_fuenfundneunzig():
    """95 Punkte: Gold"""
    _pruefe(95, "Gold")

def test_grenzfall_neunzig():
    """Grenzfall 90 Punkte: Gold"""
    _pruefe(90, "Gold")

def test_neunundachtzig():
    """89 Punkte: Silber"""
    _pruefe(89, "Silber")

def test_grenzfall_siebzig():
    """Grenzfall 70 Punkte: Silber"""
    _pruefe(70, "Silber")

def test_neunundsechzig():
    """69 Punkte: Bronze"""
    _pruefe(69, "Bronze")

def test_grenzfall_fuenfzig():
    """Grenzfall 50 Punkte: Bronze"""
    _pruefe(50, "Bronze")

def test_neunundvierzig():
    """49 Punkte: keine Medaille"""
    _pruefe(49, "keine")

def test_grenzfall_null():
    """Grenzfall 0 Punkte: keine Medaille"""
    _pruefe(0, "keine")
