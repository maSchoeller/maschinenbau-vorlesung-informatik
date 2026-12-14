# Geprüft werden Zahl und Durchschnitt der Bestandenen, nicht der genaue Satz. Hat niemand bestanden, muss das dort stehen.

def _pruefe(punkte, anzahl, mittel):
    eingaben = [len(punkte)] + punkte
    bei = "Bei den Punkten %s" % ", ".join(str(p) for p in punkte)
    zeile = pruefe_ausgabe(eingaben, zahlen=[anzahl, mittel], bei=bei,
                           beispiel="Bestanden: %s, Durchschnitt: %.2f" % (anzahl, mittel))
    text = "%.2f" % mittel
    if text not in zeile.replace(":", " ").replace(",", " ").split():
        fehler("Durchschnitt nicht mit zwei Nachkommastellen", ausgabe=zeile, tipp="Formatiere die Zahl mit zwei Nachkommastellen, z. B. :.2f im f-String.")

def test_zwei_bestanden():
    """40, 60, 70: zwei bestanden, Durchschnitt 65.00"""
    _pruefe([40, 60, 70], 2, 65)

def test_grenzfall_50():
    """Grenzfall 50, 49: nur 50 besteht, Durchschnitt 50.00"""
    _pruefe([50, 49], 1, 50)

def test_krummer_schnitt():
    """80, 90, 75, 30: drei bestanden, Durchschnitt 81.67"""
    _pruefe([80, 90, 75, 30], 3, 81.67)

def test_alle_bestanden():
    """100, 50: zwei bestanden, Durchschnitt 75.00"""
    _pruefe([100, 50], 2, 75)

def test_niemand():
    """Grenzfall 10, 20: niemand hat bestanden, kein Absturz"""
    pruefe_ausgabe([2, 10, 20], woerter=[("niemand", "keiner")], bei="Bei den Punkten 10, 20", beispiel="Niemand hat bestanden")
