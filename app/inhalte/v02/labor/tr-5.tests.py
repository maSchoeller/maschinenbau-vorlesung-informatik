def _pruefe(geld, betrag, wort):
    z = zeilen(run_program([str(geld)]))
    letzte = z[-1] if z else ""
    zahl = zahlen(letzte)
    if not any(abs(x - float(betrag)) < 0.001 for x in zahl):
        fehler("%g statt %s" % (zahl[-1], betrag) if zahl else "keine Zahl", ausgabe=letzte)
    if betrag not in letzte.replace(":", " ").split():
        fehler("Betrag nicht mit zwei Nachkommastellen", ausgabe=letzte, tipp="Formatiere die Zahl mit zwei Nachkommastellen, z. B. :.2f im f-String.")
    if not enthaelt(letzte, wort):
        fehler("„%s“ fehlt" % wort, ausgabe=letzte)

def test_reicht():
    """20 Euro: letzte Zeile Übrig: 10.50 Euro (zwei Nachkommastellen)"""
    _pruefe(20, "10.50", "übrig")

def test_grenzfall():
    """Grenzfall 9.5 Euro: Übrig: 0.00 Euro"""
    _pruefe(9.5, "0.00", "übrig")

def test_knapp():
    """9 Euro: Es fehlen 0.50 Euro"""
    _pruefe(9, "0.50", "fehlen")

def test_zu_wenig():
    """5 Euro: Es fehlen 4.50 Euro"""
    _pruefe(5, "4.50", "fehlen")
