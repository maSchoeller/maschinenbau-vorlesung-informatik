# Geprüft werden die Zahl der Würfe und die Zahl der gefallenen Würfel, nicht der Wortlaut der Ausgabe.

def _pruefe(werte):
    # werte: die Augenzahlen, die random.randint(1, 6) nacheinander liefert; der letzte Wurf des letzten Paares ist der Pasch.
    paare = len(werte) // 2
    z, aufrufe = mit_zufall(werte, [])
    assert aufrufe == [(1, 6)] * len(werte), "Bei diesen Würfen sollen genau %s Würfel fallen (zwei je Wurf, %s Würfe). Dein Plan hat randint %s Mal aufgerufen. Wirft er beide Würfel in jeder Runde und hört er beim Pasch auf?" % (len(werte), paare, len(aufrufe))
    pruefe_ausgabe([], zufall=werte, zahlen=[paare],
                   tipps={len(werte): "Du zählst einzelne Würfel. Ein Wurf sind beide Würfel zusammen.", paare - 1: "Der Wurf mit dem Pasch zählt mit."},
                   bei="Bei den Würfen %s" % ", ".join(str(w) for w in werte), beispiel="Würfe bis zum Pasch: %d" % paare)

def test_dritte_runde():
    """Würfe 3 5, 2 6, 4 4: Würfe bis zum Pasch: 3"""
    _pruefe([3, 5, 2, 6, 4, 4])

def test_grenzfall_gleich_beim_ersten():
    """Grenzfall 6 6 gleich zu Beginn: Würfe bis zum Pasch: 1"""
    _pruefe([6, 6])

def test_grenzfall_eins_eins_zuletzt():
    """Würfe 1 2, 2 1, 1 1: Würfe bis zum Pasch: 3 (nur gleiche Augenzahlen zählen, nicht die Summe)"""
    _pruefe([1, 2, 2, 1, 1, 1])

def test_viele_runden():
    """Würfe 1 2, 3 4, 5 6, 6 5, 2 3, 4 1, 5 5: Würfe bis zum Pasch: 7"""
    _pruefe([1, 2, 3, 4, 5, 6, 6, 5, 2, 3, 4, 1, 5, 5])
