# Geprüft wird die Entscheidung (Treffer oder daneben) und bei „daneben“ die gewürfelte Zahl, nicht der Wortlaut.

def _pruefe(wurf, tipp):
    z, aufrufe = mit_zufall([wurf], [tipp])
    if aufrufe != [(1, 6)]:
        fehler("Zufallszahl %d-mal gezogen statt 1-mal" % len(aufrufe), tipp="Zieh die Zahl genau einmal mit random.randint(1, 6).")
    treffer = wurf == tipp
    if treffer:
        kw = dict(woerter=["Treffer"], nicht=["leider", "daneben", "nein", "falsch", "es war"])
    else:
        kw = dict(zahlen=[wurf], nicht=["Treffer"], tipps={tipp: "Im Text soll die gewürfelte Zahl stehen, nicht dein Tipp."})
    pruefe_ausgabe([tipp], zufall=[wurf], **kw)

def test_treffer():
    """Wurf 4, Tipp 4: Treffer"""
    _pruefe(4, 4)

def test_daneben():
    """Wurf 4, Tipp 2: daneben, mit der gewürfelten 4"""
    _pruefe(4, 2)

def test_grenzfall_eins():
    """Grenzfall Wurf 1, Tipp 1: Treffer"""
    _pruefe(1, 1)

def test_grenzfall_sechs():
    """Grenzfall Wurf 6, Tipp 5: daneben, mit der gewürfelten 6"""
    _pruefe(6, 5)
