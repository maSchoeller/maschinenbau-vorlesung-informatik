# Geprüft werden Gewinn und Bilanz in den Zeilen mit diesen Wörtern. Die Lose sind für den Test festgelegt.

def _nicht_laufend(z, treffer):
    # Derselbe Satz mehrfach mit wachsenden Zahlen: print steht in der Schleife
    import re
    form = lambda t: re.sub(r"\d+(?:\.\d+)?", "#", t)
    gleich = [zahlen(t) for t in z if form(t) == form(treffer)]
    if len(gleich) > 1 and all(a <= b for alt, neu in zip(gleich, gleich[1:]) for a, b in zip(alt, neu)):
        fehler("Das Ergebnis erscheint %d-mal statt einmal" % len(gleich), ausgabe=treffer, tipp="print steht nach der Schleife, ohne Einrückung.")

def _pruefe(lose, gewinn_soll):
    z, aufrufe = mit_zufall(lose, [len(lose)])
    if aufrufe != [(1, 100)] * len(lose):
        fehler("%d Lose erwartet, %d-mal gezogen" % (len(lose), len(aufrufe)), tipp="Zieh für jedes Los neu mit random.randint(1, 100).")
    for wort, soll in (("Gewinn", gewinn_soll), ("Bilanz", gewinn_soll - len(lose))):
        kandidaten = [zeile for zeile in z if enthaelt(zeile, wort)]
        if not kandidaten or zahlen(kandidaten[-1])[-1:] != [soll]:
            fehler("Zeile mit %s: %d erwartet" % (wort, soll), ausgabe=z[-1] if z else "")
        if wort == "Gewinn":
            _nicht_laufend(z, kandidaten[-1])
        elif len(kandidaten) > 1:
            fehler("Die Bilanz erscheint %d-mal statt einmal" % len(kandidaten), ausgabe=kandidaten[-1], tipp="print steht nach der Schleife, ohne Einrückung.")

def test_grenzfaelle():
    """Grenzfälle 5, 6, 25, 26: Gewinn 54, Bilanz 50"""
    _pruefe([5, 6, 25, 26], 54)

def test_hauptgewinn():
    """Ein Los mit 1: Gewinn 50, Bilanz 49"""
    _pruefe([1], 50)

def test_nieten():
    """Drei Lose mit 100: Gewinn 0, Bilanz -3"""
    _pruefe([100, 100, 100], 0)

def test_gemischt():
    """20, 3, 80, 25: Gewinn 54"""
    _pruefe([20, 3, 80, 25], 54)

def _rueckgaben(name, starte):
    # Was die Funktion name zurückgibt, während das Programm läuft
    import sys
    werte = []
    def merke(rahmen, ereignis, wert):
        if ereignis == "return" and rahmen.f_code.co_name == name:
            werte.append(wert)
    sys.setprofile(merke)
    try:
        starte()
    finally:
        sys.setprofile(None)
    return werte

def test_funktion():
    """gewinn(los) gibt für die Lose 3, 10 und 90 die Beträge 50, 2 und 0 zurück"""
    werte = _rueckgaben("gewinn", lambda: mit_zufall([3, 10, 90], [3]))
    if not werte:
        fehler("Die Funktion gewinn(los) wird nicht aufgerufen.")
    if werte != [50, 2, 0]:
        fehler("Erwartet waren 50, 2 und 0, gewinn(los) gibt %s zurück." % ", ".join(str(w) for w in werte))
