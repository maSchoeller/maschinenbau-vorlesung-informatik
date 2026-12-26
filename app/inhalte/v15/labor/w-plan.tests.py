# Geprüft werden der Mittelwert der guten Werte und die Meldung je Ausreißer.
def _pruefe(werte):
    gute = [w for w in werte if w <= 20]
    eingaben = [len(werte)] + list(werte)
    bei = "Bei den Messwerten %s" % werte
    for w in werte:
        if w > 20:
            pruefe_ausgabe(eingaben, zahlen=[w], zeile_mit="Ausreißer", bereich="alles", bei=bei)
    tipps = {sum(gute) / len(werte): "Geteilt wird durch die Anzahl der guten Werte, nicht durch alle.",
             sum(werte) / len(werte): "Der Ausreißer steckt noch im Mittelwert."} if len(gute) < len(werte) else {}
    pruefe_ausgabe(eingaben, zahlen=[sum(gute) / len(gute)], tipps=tipps, bei=bei)
    if len(gute) == len(werte) and any(enthaelt(z, "Ausreißer") and "20" in z for z in zeilen(run_program([str(e) for e in eingaben]))):
        fehler("20 Grad wird als Ausreißer gemeldet", tipp="Erst Werte über 20 sind Ausreißer.")

def test_ein_ausreisser():
    """4 Werte 5, 48, 4 und 6: 48 melden, Mittelwert 5"""
    _pruefe([5.0, 48.0, 4.0, 6.0])

def test_zwei_ausreisser():
    """5 Werte mit zwei Ausreißern 85 und 31: Mittelwert 4.5"""
    _pruefe([85.0, 4.0, 5.0, 31.0, 4.5])

def test_erst_am_ende():
    """3 Werte 4, 7 und 85: Der Mittelwert kommt erst am Ende"""
    _pruefe([4.0, 7.0, 85.0])
    for z in zeilen(run_program(["3", "4.0", "7.0", "85.0"])):
        if enthaelt(z, "Ausreißer"):
            break
        if any(abs(x - 5.5) < 0.01 for x in zahlen(z)):
            fehler("Der Mittelwert erscheint, bevor alle Werte da sind", ausgabe=z, tipp="Diese Ausgabe gehört hinter die Schleife.")

def test_grenzfall_grenze():
    """Grenzfall 20 Grad: gerade noch gut, Mittelwert 13"""
    _pruefe([20.0, 6.0])
