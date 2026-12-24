# Geprüft werden die gewonnenen Runden (Anna, dann Ben) und der Sieger in der letzten Zeile. Die Würfe sind für den Test festgelegt.
# Reihenfolge je Runde: Würfel 1 und 2 von Anna, dann Würfel 1 und 2 von Ben.

def _nicht_laufend(z, treffer):
    # Derselbe Satz mehrfach mit wachsenden Zahlen: print steht in der Schleife
    import re
    form = lambda t: re.sub(r"\d+(?:\.\d+)?", "#", t)
    gleich = [zahlen(t) for t in z if form(t) == form(treffer)]
    if len(gleich) > 1 and all(a <= b for alt, neu in zip(gleich, gleich[1:]) for a, b in zip(alt, neu)):
        fehler("Das Ergebnis erscheint %d-mal statt einmal" % len(gleich), ausgabe=treffer, tipp="print steht nach der Schleife, ohne Einrückung.")

def _pruefe(wuerfe, anna, ben, sieger):
    runden = len(wuerfe) // 4
    z, aufrufe = mit_zufall(wuerfe, [runden])
    if aufrufe != [(1, 6)] * len(wuerfe):
        fehler("%d Würfe erwartet, %d-mal gewürfelt" % (len(wuerfe), len(aufrufe)), tipp="Je Runde vier Würfel: zwei für Anna, dann zwei für Ben.")
    if not any(zahlen(zeile) == [anna, ben] for zeile in z):
        fehler("Eine Zeile mit %d (Anna) und %d (Ben) fehlt" % (anna, ben), ausgabe=z[-1] if z else "",
               tipp="Ein Pasch zählt doppelt. Erst zwei Würfel für Anna, dann zwei für Ben.")
    _nicht_laufend(z, [zeile for zeile in z if zahlen(zeile) == [anna, ben]][-1])
    letzte = z[-1] if z else ""
    if sieger.lower() not in letzte.lower():
        fehler("In der letzten Zeile fehlt „%s“" % sieger, ausgabe=letzte)

def test_pasch_gewinnt():
    """Anna 3 und 3 gegen Ben 5 und 6: der Pasch zählt 12, Anna gewinnt"""
    _pruefe([3, 3, 5, 6], 1, 0, "Anna gewinnt")

def test_unentschieden():
    """Zwei Runden, jeder eine: Unentschieden"""
    _pruefe([1, 2, 3, 4, 6, 5, 1, 1], 1, 1, "Unentschieden")

def test_grenzfall_gleiche_punkte():
    """Grenzfall 7 gegen 7 zählt für keinen, danach zweimal Anna"""
    _pruefe([2, 5, 3, 4, 1, 1, 1, 2, 6, 6, 5, 5], 2, 0, "Anna gewinnt")

def test_ben():
    """Ben gewinnt beide Runden"""
    _pruefe([1, 2, 6, 6, 2, 3, 4, 4], 0, 2, "Ben gewinnt")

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
    """punkte(w1, w2) gibt für 3 und 3 die 12 zurück, für 5 und 6 die 11"""
    werte = _rueckgaben("punkte", lambda: mit_zufall([3, 3, 5, 6], [1]))
    if not werte:
        fehler("Die Funktion punkte(w1, w2) wird nicht aufgerufen.")
    if 12 not in werte or 11 not in werte:
        fehler("Erwartet waren 12 und 11, punkte gibt %s zurück." % ", ".join(str(w) for w in werte))
