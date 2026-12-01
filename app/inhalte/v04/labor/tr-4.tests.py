# Geprüft werden der gültige Druck und die Zahl der Fehlversuche (die beiden Zahlen in dieser Reihenfolge), nicht der genaue Satz.

def _pruefe(eingaben, druck, fehler):
    pruefe_ausgabe(eingaben, zahlen=[druck, fehler],
                   tipps={fehler + 1: "Zählst du die gültige Eingabe mit? Nur die ungültigen sind Fehlversuche.",
                          fehler - 1: "Jede ungültige Eingabe zählt als Fehlversuch, auch die erste."},
                   bei="Bei den Eingaben %s" % ", ".join(str(e) for e in eingaben),
                   beispiel="Druck ok: %s bar, Fehlversuche: %s" % (druck, fehler))

def test_gleich_gueltig():
    """180: Druck ok, keine Fehlversuche"""
    _pruefe([180], 180, 0)

def test_grenzfall_150():
    """100, 250, 150: zwei Fehlversuche, Grenzfall 150 ist erlaubt"""
    _pruefe([100, 250, 150], 150, 2)

def test_grenzfall_210():
    """211, 210: ein Fehlversuch, Grenzfall 210 ist erlaubt"""
    _pruefe([211, 210], 210, 1)

def test_knapp_zu_klein():
    """149, 180: ein Fehlversuch"""
    _pruefe([149, 180], 180, 1)

def test_gueltig_ohne_nachfrage():
    """Grenzfall 150 und 210 als erste Eingabe: keine Fehlversuche"""
    _pruefe([150], 150, 0)
    _pruefe([210], 210, 0)

def test_drei_fehlversuche():
    """99, 0, 300, 180: drei Fehlversuche, jeder zählt"""
    _pruefe([99, 0, 300, 180], 180, 3)
