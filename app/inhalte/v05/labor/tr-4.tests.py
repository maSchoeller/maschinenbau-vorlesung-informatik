# Geprüft werden das Wort Ausschuss und die beiden Zahlen (erst die Zahl der Teile außerhalb, dann die Zahl der Bolzen).

def _pruefe(eingaben, soll):
    n = eingaben[0]
    laengen = eingaben[1:]
    tipps = {}
    # typische Fehler: Grenzen als Ausschuss gezählt, nur zu kurze oder nur zu lange gezählt
    tipps.setdefault(sum(1 for x in laengen if x <= 98 or x >= 102), "98 und 102 selbst sind gut. Prüfe mit < und >, nicht mit <= und >=.")
    tipps.setdefault(sum(1 for x in laengen if x < 98), "Du zählst nur die zu kurzen. Ausschuss ist zu kurz ODER zu lang.")
    tipps.setdefault(sum(1 for x in laengen if x > 102), "Du zählst nur die zu langen. Ausschuss ist zu kurz ODER zu lang.")
    tipps.pop(soll, None)
    pruefe_ausgabe([str(e) for e in eingaben], zahlen=[soll, n], woerter=[("Ausschuss", "außerhalb")], tipps=tipps,
                   bei="Bei den Eingaben %s" % ", ".join(str(e) for e in eingaben),
                   beispiel="Ausschuss: %d von %d" % (soll, n))

def test_grenzen_sind_gut():
    """5 Bolzen: 100, 97, 102, 103, 98: Ausschuss 2, die Grenzen 98 und 102 sind gut"""
    _pruefe([5, 100, 97, 102, 103, 98], 2)

def test_alle_gut():
    """3 Bolzen: 100, 101, 99: kein Ausschuss"""
    _pruefe([3, 100, 101, 99], 0)

def test_ein_bolzen():
    """1 Bolzen: 104: Ausschuss 1 von 1"""
    _pruefe([1, 104], 1)

def test_grenzfall_kein_bolzen():
    """Grenzfall 0 Bolzen: Ausschuss 0 von 0, die Schleife läuft nie"""
    _pruefe([0], 0)

def test_alle_schlecht():
    """4 Bolzen: 90, 110, 50, 150: alle sind Ausschuss"""
    _pruefe([4, 90, 110, 50, 150], 4)

def test_nur_grenzen():
    """2 Bolzen: 98, 102: kein Ausschuss, nur Grenzen"""
    _pruefe([2, 98, 102], 0)

def test_letzter_bolzen_zaehlt():
    """3 Bolzen: 100, 100, 120: der letzte ist Ausschuss"""
    _pruefe([3, 100, 100, 120], 1)
