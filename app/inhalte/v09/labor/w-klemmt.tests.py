# Die Würfe sind für den Test festgelegt. Geprüft werden Zahl der Würfe und die Zahl in jeder Zeile, nicht der Wortlaut.

def _pruefe(werte):
    n = len(werte)
    z, aufrufe = mit_zufall(werte, [n])
    if len(aufrufe) != n:
        fehler("Bei der Eingabe %d: %d-mal gewürfelt statt %d-mal" % (n, len(aufrufe), n),
               tipp="Steht noch eine Zeile mit randint zu viel da?" if len(aufrufe) == n + 1 else "Wie oft wird die Zeile mit randint ausgeführt?")
    if aufrufe != [(1, 6)] * n:
        fehler("Bei der Eingabe %d: Gewürfelt wird nicht von 1 bis 6" % n,
               tipp="Ein Würfel hat die Zahlen 1 bis 6, bei randint gehören beide Grenzen dazu.")
    if len(z) < n or len(z) > n + 1:
        fehler("Bei der Eingabe %d: %d Zeilen statt einer je Wurf" % (n, max(len(z) - 1, 0)), ausgabe=z[-1] if z else "")
    for nr, (zeile, soll) in enumerate(zip(z[-n:], werte), 1):
        if soll not in zahlen(zeile):
            fehler("In der Zeile zu Wurf %d fehlt die %d" % (nr, soll), ausgabe=zeile,
                   tipp="Jede Zeile zeigt die Zahl, die gerade gewürfelt wurde.")

def test_fuenf():
    """5 Würfe: Jede Zeile zeigt ihren eigenen Wurf"""
    _pruefe([6, 5, 1, 2, 3])

def test_ein_wurf():
    """Grenzfall 1 Wurf: eine Zeile"""
    _pruefe([4])

def test_zwoelf():
    """12 Würfe: Alle Zahlen von 1 bis 6 kommen an"""
    _pruefe([3, 6, 4, 2, 5, 1, 1, 5, 2, 4, 6, 3])

def test_keiner():
    """Grenzfall 0 Würfe: Es erscheint kein Wurf"""
    z, aufrufe = mit_zufall([5], [0])
    if len(z) > 1:
        fehler("Bei der Eingabe 0 erscheint trotzdem etwas", ausgabe=z[-1],
               tipp="Ausgegeben wird nur innerhalb der Schleife.")
