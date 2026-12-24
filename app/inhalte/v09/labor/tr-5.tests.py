# Geprüft werden beide Zahlen in einer Zeile und der Sieger in der letzten Zeile. Die Würfe sind für den Test festgelegt.

def _nicht_laufend(z, treffer):
    # Derselbe Satz mehrfach mit wachsenden Zahlen: print steht in der Schleife
    import re
    form = lambda t: re.sub(r"\d+(?:\.\d+)?", "#", t)
    gleich = [zahlen(t) for t in z if form(t) == form(treffer)]
    if len(gleich) > 1 and all(a <= b for alt, neu in zip(gleich, gleich[1:]) for a, b in zip(alt, neu)):
        fehler("Das Ergebnis erscheint %d-mal statt einmal" % len(gleich), ausgabe=treffer, tipp="print steht nach der Schleife, ohne Einrückung.")

def _pruefe(wuerfe, sieger):
    z, aufrufe = mit_zufall(wuerfe, [len(wuerfe)])
    if aufrufe != [(1, 2)] * len(wuerfe):
        fehler("%d Würfe erwartet, %d-mal gezogen" % (len(wuerfe), len(aufrufe)), tipp="Wirf je Runde nur einmal und merk dir das Ergebnis: wurf = muenze()." if len(aufrufe) > len(wuerfe) else "Zieh bei jedem Wurf neu mit random.randint(1, 2).")
    kopf = wuerfe.count(1)
    zahl = wuerfe.count(2)
    if not any(zahlen(zeile) == [kopf, zahl] for zeile in z):
        fehler("Eine Zeile mit %d (Kopf) und %d (Zahl) fehlt" % (kopf, zahl), ausgabe=z[-1] if z else "")
    _nicht_laufend(z, [zeile for zeile in z if zahlen(zeile) == [kopf, zahl]][-1])
    letzte = z[-1] if z else ""
    if sieger.lower() not in letzte.lower():
        fehler("In der letzten Zeile fehlt „%s“" % sieger, ausgabe=letzte)

def test_kopf():
    """Würfe 1, 1, 2, 1, 2: Kopf 3, Zahl 2, Kopf gewinnt"""
    _pruefe([1, 1, 2, 1, 2], "Kopf gewinnt")

def test_zahl():
    """Würfe 2, 2, 1: Zahl gewinnt"""
    _pruefe([2, 2, 1], "Zahl gewinnt")

def test_grenzfall_gleich():
    """Grenzfall 1, 2, 2, 1: Unentschieden"""
    _pruefe([1, 2, 2, 1], "Unentschieden")

def test_ein_wurf():
    """Ein Wurf mit 2: Zahl gewinnt"""
    _pruefe([2], "Zahl gewinnt")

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
    """muenze() wirft: Sie gibt 1 oder 2 zurück"""
    werte = _rueckgaben("muenze", lambda: mit_zufall([2, 1], [2]))
    if not werte:
        fehler("Die Funktion muenze() wird nicht aufgerufen.")
    if werte != [2, 1]:
        fehler("Erwartet waren die Würfe 2 und 1, muenze() gibt %s zurück." % " und ".join(str(w) for w in werte))
