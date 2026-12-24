# Geprüft werden je Monat die Zahlen der Zeile (erst der Monat, dann der Stand) und dass genau so viele Monatszeilen erscheinen wie Monate eingegeben wurden (keine für Monat 0).

def _pruefe(betrag, monate):
    eingaben = [betrag, monate]
    # zuerst die Zahl der Monatszeilen: steht print hinter der Schleife, sagt das mehr als eine falsche Zahl
    text = run_program([str(betrag), str(monate)])
    ab = run_program.__globals__.get("_NACH_EINGABE", [0])[0]
    alle = zeilen(text[ab:])
    # der Satz darf anders lauten: ohne das Wort Monat zählen Zeilen mit zwei Zahlen
    zl = [l for l in alle if enthaelt(l, "monat") and zahlen(l)] or [l for l in alle if len(zahlen(l)) > 1]
    if len(zl) < monate:
        fehler("Nur %d von %d Monaten ausgegeben" % (len(zl), monate), ausgabe=zl[-1] if zl else "",
               tipp="Jeder Monat braucht eine eigene Zeile. Steht print eingerückt in der Schleife, und läuft sie bis monate + 1?")
    for m in range(1, monate + 1):
        pruefe_ausgabe(eingaben, zahlen=[m, m * betrag],
                       tipps={betrag: "Der Stand wächst jeden Monat um den Betrag."},
                       bei="Bei %s Euro und der Monatszahl %s" % (betrag, monate),
                       beispiel="Monat %d: %d Euro" % (m, m * betrag))
    # genau so viele Monatszeilen wie Monate: keine für Monat 0, keine für den Monat danach
    if len(zl) != monate:
        fehler("%d Monatszeilen statt %d" % (len(zl), monate), ausgabe=zl[-1] if zl else "",
               tipp="range(1, monate + 1) liefert genau die Monate 1 bis monate.")

def test_drei_monate():
    """50 Euro, 3 Monate: drei Zeilen mit dem Stand 50, 100, 150"""
    _pruefe(50, 3)

def test_grenzfall_ein_monat():
    """Grenzfall 1 Monat, 20 Euro: eine Zeile mit dem Stand 20"""
    _pruefe(20, 1)

def test_grenzfall_kein_monat():
    """Grenzfall 0 Monate: keine Zeile, der Rumpf läuft nie"""
    _pruefe(50, 0)

def test_zwoelf_monate():
    """25 Euro, 12 Monate: zwölf Zeilen, die letzte mit dem Stand 300"""
    _pruefe(25, 12)
