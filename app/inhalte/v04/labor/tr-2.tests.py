def _pruefe(n, soll):
    z = zeilen(run_program([str(n)]))
    letzte = z[-1] if z else ""
    werte = zahlen(letzte)
    if len(werte) != 1:
        fehler("%d Zahlen in der letzten Zeile statt 1" % len(werte), ausgabe=letzte, tipp="Zuletzt nur die Summe ausgeben, nicht jeden Zwischenstand.")
    if werte[0] != float(soll):
        fehler("%g statt %g" % (werte[0], soll), ausgabe=letzte)

def test_vier():
    """n = 4: Summe 10"""
    _pruefe(4, 10)

def test_drei():
    """n = 3: Summe 6"""
    _pruefe(3, 6)

def test_grenzfall_eins():
    """Grenzfall n = 1: Summe 1 (der Rumpf läuft genau einmal)"""
    _pruefe(1, 1)

def test_grenzfall_null():
    """Grenzfall n = 0: Summe 0 (der Rumpf läuft nie)"""
    _pruefe(0, 0)

def test_zehn():
    """n = 10: Summe 55"""
    _pruefe(10, 55)
