# Geprüft werden genau die Hausnummern in dieser Reihenfolge und die Anzahl, nicht der genaue Satz.

def _pruefe(erste, letzte):
    soll = list(range(erste, letzte + 1, 2))
    alles = pruefe_ausgabe([erste, letzte], woerter=["Anzahl"], zusammen=True,
                           bei="Bei %s bis %s" % (erste, letzte),
                           beispiel="%s, dann Anzahl: %s" % (", ".join(str(z) for z in soll), len(soll)))
    ist = [int(z) for z in zahlen(alles)]
    if ist != soll + [len(soll)]:
        fehler("Erwartet %s und Anzahl %s" % (", ".join(str(z) for z in soll), len(soll)), ausgabe=alles,
               tipp="Gib nur die Hausnummern und die Anzahl aus. Welche Schrittweite hat eine Straßenseite?")

def test_ungerade():
    """1 bis 7: 1, 3, 5, 7 und Anzahl 4"""
    _pruefe(1, 7)

def test_gerade():
    """12 bis 20: 12, 14, 16, 18, 20 und Anzahl 5"""
    _pruefe(12, 20)

def test_grenzfall_gleich():
    """Grenzfall 9 bis 9: nur die 9, Anzahl 1"""
    _pruefe(9, 9)
