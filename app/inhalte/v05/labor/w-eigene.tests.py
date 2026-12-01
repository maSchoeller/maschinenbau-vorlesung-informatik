# Geprüft wird die Zahl der Sechsen in einer Zeile, die das Wort Sechsen nennt.

def _pruefe(eingaben, soll):
    wuerfe = eingaben[1:]
    tipps = {}
    tipps.setdefault(sum(1 for w in wuerfe if w >= 6), "Nur genau eine 6 zählt, eine 7 ist keine Sechs. Prüfe mit ==.")
    tipps.setdefault(eingaben[0], "Du gibst die Zahl aller Würfe aus, nicht die Zahl der Sechsen.")
    tipps.pop(soll, None)
    pruefe_ausgabe([str(e) for e in eingaben], zahlen=[soll], zeile_mit="sechs", tipps=tipps,
                   bei="Bei den Eingaben %s" % ", ".join(str(e) for e in eingaben),
                   beispiel="Sechsen: %d" % soll)

def test_zwei_sechsen():
    """5 Würfe: 6, 1, 6, 3, 4: zwei Sechsen"""
    _pruefe([5, 6, 1, 6, 3, 4], 2)

def test_ein_wurf():
    """Grenzfall ein Wurf, 6: eine Sechs"""
    _pruefe([1, 6], 1)

def test_keine_sechs():
    """3 Würfe: 1, 2, 3: keine Sechs"""
    _pruefe([3, 1, 2, 3], 0)

def test_kein_wurf():
    """Grenzfall 0 Würfe: keine Sechs, die Schleife läuft nie"""
    _pruefe([0], 0)

def test_letzter_wurf_zaehlt():
    """4 Würfe: 6, 6, 6, 6: vier Sechsen, auch der letzte Wurf zählt"""
    _pruefe([4, 6, 6, 6, 6], 4)

def test_fuenf_und_sieben():
    """3 Würfe: 5, 7, 6: eine Sechs, nur genau eine 6 zählt, eine 7 ist keine Sechs"""
    _pruefe([3, 5, 7, 6], 1)
