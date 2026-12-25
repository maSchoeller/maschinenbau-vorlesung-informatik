# Geprüft werden die Meldung (gültig oder ungültig) und die Funktion ist_gueltig mit ihrem Aufruf von pruefziffer.

def _lauf(ziffern):
    # Lässt das Programm laufen und merkt sich, was ist_gueltig zurückgibt und ob es pruefziffer aufruft.
    import sys
    antworten, rufer = [], []
    def merke(rahmen, ereignis, wert):
        name = rahmen.f_code.co_name
        if ereignis == "return" and name == "ist_gueltig":
            antworten.append(wert)
        if ereignis == "call" and name == "pruefziffer" and rahmen.f_back is not None:
            rufer.append(rahmen.f_back.f_code.co_name)
    sys.setprofile(merke)
    try:
        text = run_program([str(z) for z in ziffern])
    finally:
        sys.setprofile(None)
    return text, antworten, rufer

def _meldung(ziffern, gueltig):
    text = _lauf(ziffern)[0]
    bei = "Bei %d %d %d %d mit Prüfziffer %d" % tuple(ziffern)
    treffer = [z for z in zeilen(text) if "gültig" in z.lower() or "gueltig" in z.lower()]
    if not treffer:
        fehler(bei + ": Keine Meldung mit dem Wort gültig oder ungültig")
    letzte = treffer[-1]
    # Verneint ist nur, was direkt vor gültig steht: „Kein Tippfehler, die Nummer ist gültig“ heißt gültig.
    import re
    t = letzte.lower().replace("ü", "ue")
    ist = not ("ungueltig" in t or re.search(r"\b(nicht|kein\w*)(\s+\w+)?\s+gueltig", t))
    if ist is not gueltig:
        fehler(bei + ": Die Nummer ist " + ("gültig" if gueltig else "ungültig"), ausgabe=letzte)

def test_passt():
    """1 2 3 4 mit Prüfziffer 8 ist gültig"""
    _meldung((1, 2, 3, 4, 8), True)

def test_dreher():
    """2 1 3 4 mit Prüfziffer 8 ist ungültig"""
    _meldung((2, 1, 3, 4, 8), False)

def test_dreher_mit_pruefziffer():
    """1 2 3 8 mit Prüfziffer 4 ist ungültig"""
    _meldung((1, 2, 3, 8, 4), False)

def test_null():
    """Grenzfall 0 0 0 0 mit Prüfziffer 0 ist gültig"""
    _meldung((0, 0, 0, 0, 0), True)

def test_zehner():
    """5 5 5 5 mit Prüfziffer 0 ist gültig"""
    _meldung((5, 5, 5, 5, 0), True)

def test_funktion():
    """ist_gueltig antwortet mit True oder False"""
    for ziffern, soll in (((1, 2, 3, 4, 8), True), ((1, 2, 3, 4, 3), False)):
        antworten = _lauf(ziffern)[1]
        if not antworten:
            fehler("Die Funktion ist_gueltig wird nicht aufgerufen", tipp="Steht def ist_gueltig(a, b, c, d, p): im Programm und der Aufruf hinter if?")
        if antworten[-1] is None:
            fehler("ist_gueltig gibt nichts zurück", tipp="print zeigt nur an. Die Funktion braucht in jedem Fall ein return.")
        if antworten[-1] is not soll:
            fehler("ist_gueltig%s gibt %r statt %s" % (ziffern, antworten[-1], soll))

def test_ruft_pruefziffer():
    """ist_gueltig ruft pruefziffer auf"""
    if "ist_gueltig" not in _lauf((1, 2, 3, 4, 8))[2]:
        fehler("ist_gueltig ruft pruefziffer nicht auf", tipp="Die Rechnung steht schon in pruefziffer. Ruf sie in ist_gueltig auf.")
