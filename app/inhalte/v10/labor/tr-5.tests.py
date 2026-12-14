# Geprüft werden die Zahl der Aufgaben und der Fehler (in dieser Reihenfolge). Die Zufallszahlen sind für den Test festgelegt.

def _pruefe(zufall, eingaben, aufgaben, falsche):
    z, aufrufe = mit_zufall(zufall, eingaben)
    if aufrufe != [(1, 10)] * (2 * aufgaben):
        fehler("%d Zufallszahlen erwartet, %d gezogen" % (2 * aufgaben, len(aufrufe)), tipp="Zieh für jede Aufgabe zwei neue Zahlen mit random.randint(1, 10).")
    if not any(zahlen(zeile) == [aufgaben, falsche] for zeile in z):
        fehler("Eine Zeile mit %d (Aufgaben) und %d (Fehler) fehlt" % (aufgaben, falsche), ausgabe=z[-1] if z else "")

def test_sofort_richtig():
    """Grenzfall: 3 + 4 sofort richtig, nein: 1 Aufgabe, 0 Fehler"""
    _pruefe([3, 4], ["7", "nein"], 1, 0)

def test_zwei_falsche():
    """3 + 4 erst 6, dann 8, dann 7: 1 Aufgabe, 2 Fehler"""
    _pruefe([3, 4], ["6", "8", "7", "nein"], 1, 2)

def test_zwei_aufgaben():
    """Zwei Aufgaben, ein Fehler"""
    _pruefe([2, 5, 9, 9], ["7", "ja", "17", "18", "nein"], 2, 1)
