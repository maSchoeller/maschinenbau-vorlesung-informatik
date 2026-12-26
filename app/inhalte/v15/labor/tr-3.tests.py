# Die Datei wird vor jedem Lauf neu geschrieben: Geprüft werden Summe und Mittelwert.
def _datei(name, werte):
    with open(name, "w", encoding="utf-8") as d:
        for w in werte:
            d.write(str(w) + "\n")

def _pruefe(regen, tipp):
    _datei("regen.txt", regen)
    s = sum(regen)
    pruefe_ausgabe(zahlen=[s, s / len(regen)], zusammen=True, toleranz=0.06, tipps={s / 7: tipp, s / 10: tipp})

def test_zehn_tage():
    """10 Tage, zusammen 40.0 mm: 4.0 mm pro Tag"""
    _pruefe([2.5, 0.0, 12.0, 9.5, 0.4, 3.1, 0.0, 8.0, 1.5, 3.0], "Wie viele Tage stehen in der Datei? Zähl die Zeilen.")

def test_vier_tage():
    """4 Tage, zusammen 21.0 mm: rund 5.3 mm pro Tag"""
    _pruefe([10.0, 0.0, 11.0, 0.0], "Die Datei hat jetzt 4 Zeilen. Eine feste Zahl passt nur einmal, len(regen) passt immer.")
