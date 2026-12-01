# Geprüft wird die Entscheidung (Treffer, zu niedrig, zu hoch), nicht der genaue Satz.

_FAELLE = {
    "treffer": (["Treffer"], ["niedrig", "hoch"], "Treffer"),
    "niedrig": ([("niedrig", "klein", "tief")], ["hoch", "Treffer"], "Zu niedrig"),
    "hoch": ([("hoch", "groß", "größer")], ["niedrig", "Treffer"], "Zu hoch"),
}

def _pruefe(tipp, fall):
    woerter, nicht, beispiel = _FAELLE[fall]
    pruefe_ausgabe([tipp], woerter=woerter, nicht=nicht, bei="Beim Tipp %s" % tipp, beispiel=beispiel)

def test_treffer():
    """Grenzfall Tipp 7: Treffer"""
    _pruefe(7, "treffer")

def test_zu_niedrig():
    """Tipp 3: zu niedrig"""
    _pruefe(3, "niedrig")

def test_zu_hoch():
    """Tipp 9: zu hoch"""
    _pruefe(9, "hoch")
