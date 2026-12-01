def _mit(ersatz, f):
    echt = globals()["computer_raet"]
    globals()["computer_raet"] = ersatz
    try:
        return f()
    finally:
        globals()["computer_raet"] = echt

def test_schnitt():
    """schnitt() ergibt 5.8"""
    ist = schnitt()
    assert ist is not None and abs(ist - 5.8) < 0.005, "Der Schnitt der Versuche für 1 bis 100 ist 5.8. Dein Programm gibt %s zurück." % ist

def test_schnitt_ruft_computer_raet():
    """schnitt() benutzt computer_raet: mit anderen Versuchszahlen ändert sich der Schnitt"""
    ist = _mit(lambda n: n, schnitt)
    assert ist is not None and abs(ist - 50.5) < 0.005, "Wenn computer_raet(n) immer n zurückgibt, ist der Schnitt der Zahlen 1 bis 100 gleich 50.5. Dein Programm gibt %s zurück. Ruft schnitt() für jede Zahl computer_raet auf?" % ist
    ist = _mit(lambda n: 3, schnitt)
    assert ist is not None and abs(ist - 3.0) < 0.005, "Wenn computer_raet(n) immer 3 zurückgibt, ist der Schnitt 3.0. Dein Programm gibt %s zurück." % ist

def test_anzahl_sieben():
    """anzahl_sieben() ergibt 37"""
    ist = anzahl_sieben()
    assert ist == 37, "Genau 37 der Zahlen von 1 bis 100 brauchen 7 Versuche. Dein Programm gibt %s zurück." % ist

def test_anzahl_sieben_ruft_computer_raet():
    """anzahl_sieben() benutzt computer_raet: mit anderen Versuchszahlen ändert sich die Anzahl"""
    ist = _mit(lambda n: 7, anzahl_sieben)
    assert ist == 100, "Wenn computer_raet(n) immer 7 zurückgibt, brauchen alle 100 Zahlen 7 Versuche. Dein Programm gibt %s zurück." % ist
    ist = _mit(lambda n: 3, anzahl_sieben)
    assert ist == 0, "Wenn computer_raet(n) immer 3 zurückgibt, braucht keine Zahl 7 Versuche. Dein Programm gibt %s zurück." % ist

def test_grenzfall_alle_zahlen_bis_100():
    """Grenzfall: Die Zahl 100 gehört dazu (range(1, 101))"""
    gesehen = []
    def ersatz(n):
        gesehen.append(n)
        return 1
    _mit(ersatz, schnitt)
    assert gesehen == list(range(1, 101)), "schnitt() soll computer_raet für jede Zahl von 1 bis 100 aufrufen. Dein Programm hat %s Zahlen probiert, die erste war %s, die letzte %s." % (len(gesehen), gesehen[0] if gesehen else "keine", gesehen[-1] if gesehen else "keine")
