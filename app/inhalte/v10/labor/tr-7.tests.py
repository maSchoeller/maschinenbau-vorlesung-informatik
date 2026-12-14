# Geprüft werden Kontostand und Zahl der Buchungen (in dieser Reihenfolge) und bei Überziehen der Hinweis „Nicht genug“.

def _pruefe(eingaben, stand, buchungen, abgelehnt=False):
    z = zeilen(run_program(eingaben))
    zeilen_konto = [zeile for zeile in z if enthaelt(zeile, "Kontostand")]
    if not zeilen_konto or zahlen(zeilen_konto[-1]) != [stand, buchungen]:
        fehler("Zeile mit Kontostand: %d Euro und %d Buchungen erwartet" % (stand, buchungen), ausgabe=z[-1] if z else "")
    hinweis_da = any("nicht genug" in zeile.lower() for zeile in z)
    if abgelehnt and not hinweis_da:
        fehler("Beim Überziehen fehlt „Nicht genug Geld“", ausgabe=z[-1] if z else "")
    if not abgelehnt and hinweis_da:
        fehler("„Nicht genug Geld“ erscheint, obwohl das Geld reicht", ausgabe=z[-1] if z else "")

def test_ein_und_abheben():
    """100 einzahlen, 30 abheben: 70 Euro, 2 Buchungen"""
    _pruefe(["einzahlen", "100", "abheben", "30", "ende"], 70, 2)

def test_grenzfall_alles():
    """Grenzfall: genau den ganzen Stand abheben, 0 Euro"""
    _pruefe(["einzahlen", "50", "abheben", "50", "ende"], 0, 2)

def test_ueberziehen():
    """20 einzahlen, 25 abheben: abgelehnt, 20 Euro, 1 Buchung"""
    _pruefe(["einzahlen", "20", "abheben", "25", "ende"], 20, 1, True)

def test_sofort_ende():
    """Grenzfall sofort ende: 0 Euro, 0 Buchungen"""
    _pruefe(["ende"], 0, 0)

def test_mehrere():
    """Mehrere Buchungen: 45 Euro, 3 Buchungen"""
    _pruefe(["einzahlen", "40", "abheben", "100", "einzahlen", "10", "abheben", "5", "ende"], 45, 3, True)
