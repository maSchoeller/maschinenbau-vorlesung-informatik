# Geprüft werden Kosten, Gratiskaffees und Kuchen (in dieser Reihenfolge) in einer Zeile, nicht der genaue Satz.

def _pruefe(n, kosten, gratis, kuchen):
    zeile = pruefe_ausgabe([n], zahlen=[kosten, gratis, kuchen], bei="Bei %s Kaffees" % n,
                           beispiel="Kosten: %.2f Euro, gratis: %s, Kuchen: %s" % (kosten, gratis, kuchen))
    text = "%.2f" % kosten
    if text not in zeile.replace(":", " ").replace(",", " ").split():
        fehler("Kosten nicht mit zwei Nachkommastellen", ausgabe=zeile, tipp="Formatiere die Zahl mit zwei Nachkommastellen, z. B. :.2f im f-String.")

def test_vier():
    """4 Kaffees: 10.00 Euro, 0 gratis, 0 Kuchen"""
    _pruefe(4, 10, 0, 0)

def test_grenzfall_fuenf():
    """Grenzfall 5: der fünfte ist gratis, 10.00 Euro, 1 gratis"""
    _pruefe(5, 10, 1, 0)

def test_grenzfall_zehn():
    """Grenzfall 10: 20.00 Euro, 2 gratis, 1 Kuchen"""
    _pruefe(10, 20, 2, 1)

def test_viele():
    """23 Kaffees: 47.50 Euro, 4 gratis, 2 Kuchen"""
    _pruefe(23, 47.5, 4, 2)
