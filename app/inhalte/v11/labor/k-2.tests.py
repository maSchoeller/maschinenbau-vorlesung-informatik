def _mit(ersatz, f):
    echt = globals()["computer_raet"]
    globals()["computer_raet"] = ersatz
    try:
        return f()
    finally:
        globals()["computer_raet"] = echt

def _da(name):
    if name not in globals() or not callable(globals()[name]):
        fehler("Funktion %s() fehlt" % name, tipp="Steht def %s(): im Programm?" % name)

def _pruefe(aufruf, ist, soll, tipp=None):
    if ist is None or abs(ist - soll) >= 0.005:
        fehler("%s gibt %s statt %s" % (aufruf, ist, soll), tipp=tipp or ("Fehlt ein return?" if ist is None else None))

def test_schnitt():
    """schnitt() ergibt 5.8"""
    _da("schnitt")
    _pruefe("schnitt()", schnitt(), 5.8)

def test_schnitt_ruft_computer_raet():
    """schnitt() benutzt computer_raet: mit anderen Versuchszahlen ändert sich der Schnitt"""
    _da("schnitt")
    tipp = "Ruft schnitt() für jede Zahl computer_raet auf?"
    _pruefe("schnitt() mit computer_raet(n) = n", _mit(lambda n: n, schnitt), 50.5, tipp)
    _pruefe("schnitt() mit computer_raet(n) = 3", _mit(lambda n: 3, schnitt), 3.0, tipp)

def test_anzahl_sieben():
    """anzahl_sieben() ergibt 37"""
    _da("anzahl_sieben")
    _pruefe("anzahl_sieben()", anzahl_sieben(), 37)

def test_anzahl_sieben_ruft_computer_raet():
    """anzahl_sieben() benutzt computer_raet: mit anderen Versuchszahlen ändert sich die Anzahl"""
    _da("anzahl_sieben")
    tipp = "Ruft anzahl_sieben() für jede Zahl computer_raet auf?"
    _pruefe("anzahl_sieben() mit computer_raet(n) = 7", _mit(lambda n: 7, anzahl_sieben), 100, tipp)
    _pruefe("anzahl_sieben() mit computer_raet(n) = 3", _mit(lambda n: 3, anzahl_sieben), 0, tipp)

def test_grenzfall_alle_zahlen_bis_100():
    """Grenzfall: Die Zahl 100 gehört dazu (range(1, 101))"""
    _da("schnitt")
    gesehen = []
    def ersatz(n):
        gesehen.append(n)
        return 1
    _mit(ersatz, schnitt)
    if gesehen != list(range(1, 101)):
        fehler("computer_raet für %d Zahlen aufgerufen statt für 100" % len(gesehen) if len(gesehen) != 100
               else "Zahlen von %s bis %s statt von 1 bis 100" % (gesehen[0], gesehen[-1]),
               tipp="schnitt() probiert jede Zahl von 1 bis 100, auch die 100: range(1, 101).")
