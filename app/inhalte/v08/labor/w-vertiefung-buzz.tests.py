# wortlaut: Das Wort „Buzz“ und die Zahl in einer eigenen Zeile sind selbst das Ergebnis. Groß/klein, Leerzeichen und Satzzeichen sind egal.

def _pruefe(grenze):
    z = zeilen(run_program([str(grenze)]))
    n = grenze + 1
    if len(z) < n:
        fehler("%d Zeilen statt %d" % (len(z), n), ausgabe=z[-1] if z else "", tipp="Je Zahl eine Zeile, zuletzt die Zeile „Buzz: …“." if z else None)
    z = z[-n:]
    buzz = 0
    for k in range(1, grenze + 1):
        if k % 3 == 0 or k % 5 == 0:
            erwartet = "buzz"
            buzz += 1
        else:
            erwartet = str(k)
        if normal(z[k - 1]) != erwartet:
            fehler("Zahl %d: „%s“ statt „%s“" % (k, z[k - 1][:30], "Buzz" if erwartet == "buzz" else erwartet), ausgabe=z[k - 1])
    w = zahlen(z[-1])
    if not enthaelt(z[-1], "buzz"):
        fehler("Letzte Zeile „Buzz: %d“ fehlt" % buzz, ausgabe=z[-1])
    if not (w and abs(w[-1] - buzz) < 0.5):
        fehler("%g statt %d" % (w[-1], buzz) if w else "Zahl %d fehlt" % buzz, ausgabe=z[-1], tipp="Jede Zahl zählt nur einmal, auch die durch 3 und durch 5 teilbare.")

def test_bis_zwanzig():
    """Bis 20: Buzz bei 3, 5, 6, 9, 10, 12, 15, 18 und 20, zuletzt Buzz: 9"""
    _pruefe(20)

def test_bis_hundert():
    """Bis 100: 47 Zahlen sind durch 3 oder durch 5 teilbar"""
    _pruefe(100)

def test_bis_fuenfzehn():
    """Bis 15: die 15 ist durch beide teilbar und zählt nur einmal, zuletzt Buzz: 7"""
    _pruefe(15)

def test_grenzfall_zwei():
    """Grenzfall 2: nichts ist teilbar, zuletzt Buzz: 0"""
    _pruefe(2)

def test_grenzfall_drei():
    """Grenzfall 3: nur die 3, zuletzt Buzz: 1"""
    _pruefe(3)
