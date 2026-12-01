def _pruefe(werte, n, soll):
    # werte: die Augenzahlen, die random.randint(1, 6) nacheinander liefert (der letzte gilt weiter)
    z, aufrufe = mit_zufall(werte, [n])
    assert aufrufe == [(1, 6)] * n, "Bei %s Würfen soll genau %s Mal randint(1, 6) aufgerufen werden, eine Zahl je Wurf. Dein Programm hat randint %s Mal aufgerufen." % (n, n, len(aufrufe))
    letzte = z[-1] if z else ""
    z_ = zahlen(letzte)
    assert letzte.lower().startswith("anteil der sechsen:") and len(z_) == 1, "Die letzte Zeile soll 'Anteil der Sechsen: ' und den Anteil zeigen, zum Beispiel 'Anteil der Sechsen: 0.167'. Dein Programm gibt zuletzt aus: '%s'" % letzte
    assert abs(z_[0] - soll) < 0.0006, "Bei diesen Würfen ist der Anteil der Sechsen %.3f. Dein Programm gibt zuletzt aus: '%s'" % (soll, letzte)

def test_zehn_von_sechzig():
    """60 Würfe, genau 10 Sechsen: Anteil 0.167"""
    _pruefe([1, 2, 3, 4, 5, 6] * 10, 60, 10 / 60)

def test_grenzfall_nur_sechsen():
    """Grenzfall 10 Würfe, alle eine Sechs: Anteil 1.000"""
    _pruefe([6], 10, 1.0)

def test_grenzfall_keine_sechs():
    """Grenzfall 10 Würfe, keine Sechs: Anteil 0.000"""
    _pruefe([1, 5, 2, 4, 3], 10, 0.0)

def test_nur_fuenfen():
    """Grenzfall 5 Würfe, nur Fünfen: Anteil 0.000 (nur die Sechs zählt)"""
    _pruefe([5], 5, 0.0)

def test_grosses_n():
    """600 Würfe mit 100 Sechsen: Anteil 0.167"""
    _pruefe([1, 2, 3, 4, 5, 6] * 100, 600, 100 / 600)

def test_echter_zufall():
    """6000 echte Würfe: Der Anteil liegt nahe bei einem Sechstel"""
    z = zeilen(run_program(["6000"]))
    z_ = zahlen(z[-1]) if z else []
    assert len(z_) == 1, "Die letzte Zeile soll den Anteil zeigen. Dein Programm gibt zuletzt aus: '%s'" % (z[-1] if z else "")
    assert 0.14 < z_[0] < 0.195, "Bei 6000 Würfen liegt der Anteil der Sechsen fast immer zwischen 0.14 und 0.195. Dein Programm zeigt %s. Teilst du durch die Zahl der Würfe n?" % z_[0]
