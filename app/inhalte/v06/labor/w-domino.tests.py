# Geprüft wird die Anzahl der Steine in der letzten Ausgabezeile, nicht der Wortlaut. Steht die eingegebene Augensumme
# selbst in der Zeile („Augensumme 6: 4“), zählt sie nicht als Ergebnis.

def _pruefe(summe):
    erwartet = len([1 for a in range(0, 7) for b in range(a, 7) if a + b == summe])
    z = zeilen(run_program([str(summe)]))
    letzte = z[-1] if z else ""
    w = zahlen(letzte)
    if len(w) > 1 and summe in w:
        w.remove(summe)
    beispiel = "Steine mit Augensumme %s: %s" % (summe, erwartet)
    meldung = "Bei der Augensumme %s soll die Anzahl %s in der letzten Zeile stehen, zum Beispiel „%s“.\nDein Programm gibt zuletzt aus: „%s“." % (summe, erwartet, beispiel, letzte)
    if w and erwartet not in w and (erwartet + 1 in w or erwartet - 1 in w):
        meldung += "\nDie Anzahl ist um 1 daneben: Prüf, ob jeder Stein genau einmal gezählt wird."
    assert erwartet in w, meldung

def test_sechs():
    """Augensumme 6: 4 Steine (0-6, 1-5, 2-4, 3-3)"""
    _pruefe(6)

def test_sieben():
    """Augensumme 7: 3 Steine (1-6, 2-5, 3-4)"""
    _pruefe(7)

def test_null():
    """Grenzfall Augensumme 0: 1 Stein (0-0)"""
    _pruefe(0)

def test_zwoelf():
    """Grenzfall Augensumme 12: 1 Stein (6-6)"""
    _pruefe(12)

def test_zu_gross():
    """Augensumme 13: kein Stein, 0"""
    _pruefe(13)

def test_eins():
    """Augensumme 1: 1 Stein (0-1), der Stein 1-0 zählt nicht extra"""
    _pruefe(1)
