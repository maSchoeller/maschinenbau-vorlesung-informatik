# Geprüft werden die Punktzahl in der Zeile mit dem Wort Ergebnis und die Zahl der Würfe. Die Würfe sind für den Test festgelegt.

def _pruefe(wuerfe, antworten, punkte):
    z, aufrufe = mit_zufall(wuerfe, antworten)
    if aufrufe != [(1, 6)] * len(wuerfe):
        fehler("%d Würfe erwartet, %d-mal gewürfelt" % (len(wuerfe), len(aufrufe)), tipp="Nach jedem Wurf fragt das Programm, außer bei einer 1. Bei nein oder 1 ist Schluss.")
    ergebnis = [zeile for zeile in z if enthaelt(zeile, "Ergebnis")]
    if not ergebnis or zahlen(ergebnis[-1])[-1:] != [punkte]:
        fehler("Zeile mit Ergebnis: %d Punkte erwartet" % punkte, ausgabe=z[-1] if z else "")
    if len(ergebnis) > 1:
        fehler("Das Ergebnis erscheint %d-mal statt einmal" % len(ergebnis), ausgabe=ergebnis[-1], tipp="print steht nach der Schleife, ohne Einrückung.")

def test_zwei_wuerfe():
    """4, 5, dann nein: 9 Punkte"""
    _pruefe([4, 5], ["ja", "nein"], 9)

def test_grenzfall_sofort_eins():
    """Grenzfall: erster Wurf 1, keine Frage, 0 Punkte"""
    _pruefe([1], [], 0)

def test_eins_loescht():
    """3, 6, dann 1: alle Punkte weg"""
    _pruefe([3, 6, 1], ["ja", "ja"], 0)

def test_grenzfall_sofort_nein():
    """6 und sofort nein: 6 Punkte"""
    _pruefe([6], ["nein"], 6)

def test_viele():
    """Viermal 2: 8 Punkte"""
    _pruefe([2, 2, 2, 2], ["ja", "ja", "ja", "nein"], 8)
