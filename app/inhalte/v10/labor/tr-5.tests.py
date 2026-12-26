# Geprüft werden die Zahl der Aufgaben und der Fehler (in dieser Reihenfolge). Die Zufallszahlen sind für den Test festgelegt.

def _pruefe(zufall, eingaben, aufgaben, falsche):
    try:
        z, aufrufe = mit_zufall(zufall, eingaben)
    except AssertionError as e:
        if aufgaben > 1 and "'nein'" in str(e):
            fehler("Nach „ja“ passt die richtige Summe nicht", tipp="Zieh nach jedem „ja“ zwei neue Zahlen, also in der äußeren Schleife.")
        raise
    if aufrufe != [(1, 10)] * (2 * aufgaben):
        fehler("%d Zufallszahlen erwartet, %d gezogen" % (2 * aufgaben, len(aufrufe)), tipp="Zieh für jede Aufgabe zwei neue Zahlen mit random.randint(1, 10).")
    # Beide Zahlen dürfen auch in zwei Zeilen stehen.
    pruefe_ausgabe(eingaben, zufall=zufall, zahlen=[aufgaben, falsche], zusammen=True)
    _einmal(z)

def _einmal(z):
    # Die Schlusszeile steht einmal da, nicht nach jeder Aufgabe
    import re
    form = [re.sub(r"\d+", "#", zeile) for zeile in z]
    if sum(f.endswith(form[-1]) for f in form) > 1:
        fehler("Die Schlusszeile erscheint mehrmals", ausgabe=z[-1], tipp="print steht nach der äußeren Schleife, ohne Einrückung.")

def test_sofort_richtig():
    """Grenzfall: 3 + 4 sofort richtig, nein: 1 Aufgabe, 0 Fehler"""
    _pruefe([3, 4], ["7", "nein"], 1, 0)

def test_zwei_falsche():
    """3 + 4 erst 6, dann 8, dann 7: 1 Aufgabe, 2 Fehler"""
    _pruefe([3, 4], ["6", "8", "7", "nein"], 1, 2)

def test_zwei_aufgaben():
    """Zwei Aufgaben, erst zwei Fehler, dann einer: 2 Aufgaben, 3 Fehler"""
    _pruefe([2, 5, 9, 9], ["6", "5", "7", "ja", "17", "18", "nein"], 2, 3)
