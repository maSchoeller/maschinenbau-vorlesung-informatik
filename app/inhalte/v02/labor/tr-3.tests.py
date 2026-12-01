# Geprüft wird die Entscheidung: Treffer oder Daneben, nicht der genaue Satz.

def _pruefe(tipp, richtig):
    if richtig:
        pruefe_ausgabe([tipp], woerter=["Treffer"], nicht=["Daneben"], bei="Beim Tipp %s" % tipp, beispiel="Treffer")
    else:
        pruefe_ausgabe([tipp], woerter=["Daneben"], nicht=["Treffer"], bei="Beim Tipp %s" % tipp, beispiel="Daneben")

def test_treffer():
    """Grenzfall Tipp 7: Treffer"""
    _pruefe(7, True)

def test_daneben():
    """Tipp 3: Daneben"""
    _pruefe(3, False)

def test_daneben_darueber():
    """Tipp 9: Daneben (über dem geheimen Wert)"""
    _pruefe(9, False)

def test_daneben_knapp():
    """Tipp 6: Daneben (knapp darunter)"""
    _pruefe(6, False)
