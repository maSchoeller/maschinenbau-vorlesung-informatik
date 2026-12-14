# Geprüft werden die gewonnenen Runden (Anna, dann Ben) und der Sieger in der letzten Zeile. Die Würfe sind für den Test festgelegt.
# Reihenfolge je Runde: Würfel 1 und 2 von Anna, dann Würfel 1 und 2 von Ben.

def _pruefe(wuerfe, anna, ben, sieger):
    runden = len(wuerfe) // 4
    z, aufrufe = mit_zufall(wuerfe, [runden])
    if aufrufe != [(1, 6)] * len(wuerfe):
        fehler("%d Würfe erwartet, %d-mal gewürfelt" % (len(wuerfe), len(aufrufe)), tipp="Je Runde vier Würfel: zwei für Anna, dann zwei für Ben.")
    if not any(zahlen(zeile) == [anna, ben] for zeile in z):
        fehler("Eine Zeile mit %d (Anna) und %d (Ben) fehlt" % (anna, ben), ausgabe=z[-1] if z else "",
               tipp="Ein Pasch zählt doppelt. Erst zwei Würfel für Anna, dann zwei für Ben.")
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
