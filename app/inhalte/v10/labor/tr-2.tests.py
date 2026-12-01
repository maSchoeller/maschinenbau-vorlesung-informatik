# Geprüft werden Treffer oder Niederlage und die Zahl der Versuche beziehungsweise die gewürfelte Zahl, nicht der Wortlaut.

def _pruefe(wurf, eingaben, versuche=None):
    try:
        z, aufrufe = mit_zufall([wurf], eingaben)
    except AssertionError as e:
        t = str(e)
        if "EOFError" in t:
            raise AssertionError("Dein Programm hat mehr Eingaben verlangt als vorgesehen: Endet die Schleife nach 3 Versuchen?\n" + t)
        raise
    assert aufrufe == [(1, 6)], "Würfle genau einmal mit random.randint(1, 6), vor der Schleife. Dein Programm hat randint %s Mal aufgerufen." % len(aufrufe)
    bei = "Beim Wurf %s und den Tipps %s" % (wurf, ", ".join(str(e) for e in eingaben))
    if versuche:
        pruefe_ausgabe(eingaben, zufall=[wurf], woerter=[("treffer", "gewonnen", "richtig")], zahlen=[versuche], nicht=["verloren"],
                       bei=bei, beispiel="Treffer, Versuche: %d" % versuche)
    else:
        # kein „nicht“: „Kein Treffer“ wäre eine richtige Formulierung; die Treffer-Fälle fangen Programme ab, die alles ausgeben
        pruefe_ausgabe(eingaben, zufall=[wurf], woerter=[("verloren", "leider", "nicht geschafft")], zahlen=[wurf],
                       bei=bei, beispiel="Verloren, es war %d" % wurf)

def test_treffer_beim_ersten():
    """Wurf 4, Tipp 4: Treffer nach einem Versuch"""
    _pruefe(4, [4], 1)

def test_grenzfall_treffer_beim_dritten():
    """Grenzfall Wurf 4, Tipps 1, 2, 4: Treffer nach 3 Versuchen"""
    _pruefe(4, [1, 2, 4], 3)

def test_grenzfall_verloren_nach_drei():
    """Wurf 4, Tipps 1, 2, 3: verloren, es war 4"""
    _pruefe(4, [1, 2, 3])

def test_dreimal_daneben():
    """Wurf 4, Tipps 6, 6, 6: verloren, es war 4"""
    _pruefe(4, [6, 6, 6])

def test_grenzfall_wurf_eins():
    """Grenzfall Wurf 1, Tipp 1: Treffer nach einem Versuch"""
    _pruefe(1, [1], 1)

def test_grenzfall_wurf_sechs():
    """Grenzfall Wurf 6, Tipps 2, 6: Treffer nach 2 Versuchen"""
    _pruefe(6, [2, 6], 2)
