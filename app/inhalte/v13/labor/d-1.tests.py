# Erst die Szene, dann die Liste gut, dann die beiden Zahlen. Der Wortlaut ist frei.
from bauteil3d import _pruefe_szene, zylinder

GEGEBEN = [20, 26, 21, 14, 19, 20, 29, 20]
KANTE = [18.9, 19, 21, 21.1]
ALLE_GUT = [20, 20, 19]
KEINER = [30, 10, 25]

def _gut(liste):
    return [d for d in liste if 19 <= d <= 21]

def _lauf(liste):
    out, ns = mit_liste("durchmesser", liste)
    return ns

def _lauf_text(liste):
    return mit_liste("durchmesser", liste)[0]

def _szene(liste):
    _lauf(liste)
    _pruefe_szene([(zylinder(d, 50), 35 * i, 0 if 19 <= d <= 21 else 60, 0) for i, d in enumerate(liste)], fehler,
                  bei="durchmesser = %s" % liste,
                  tipp="Gute Bolzen stehen bei y = 0, Ausschuss bei y = 60. Jeder Bolzen behält seinen Platz in x.")

def _zweite_liste(liste):
    ns = _lauf(liste)
    if "gut" not in ns:
        fehler("Die Liste gut fehlt", tipp="Sammle die guten Durchmesser in einer Liste mit dem Namen gut.")
    if ns["gut"] != _gut(liste):
        fehler("gut = %s statt %s" % (ns["gut"], _gut(liste)), tipp="In gut stehen nur die guten Durchmesser, in ihrer Reihenfolge.")

def _zahlen_aus(liste):
    n = len(_gut(liste))
    zeilen_mit = [z for z in _zeilen(_lauf_text(liste)) if _zahlen(z) and "3D-Vorschau" not in z]
    if len(liste) >= 8 and len(zeilen_mit) >= len(liste):
        fehler("%d Zeilen mit Zahlen" % len(zeilen_mit), ausgabe=zeilen_mit[0], tipp="Gib die beiden Zahlen nur einmal aus. Gehört das print in die Schleife oder danach?")
    pruefe_ausgabe([], liste=("durchmesser", liste), zahlen=[n, len(liste) - n], zusammen=True,
                   bei="durchmesser = %s" % liste, beispiel="Gut: %d Ausschuss: %d" % (n, len(liste) - n))

def test_szene():
    """Die acht Bolzen stehen in zwei Reihen"""
    _szene(GEGEBEN)

def test_szene_grenzen():
    """18.9 ist Ausschuss, 19 und 21 sind gut, 21.1 ist Ausschuss"""
    _szene(KANTE)

def test_szene_alle_gut():
    """Sind alle gut, steht alles in der vorderen Reihe"""
    _szene(ALLE_GUT)

def test_liste_gut():
    """Die Liste gut enthält die guten Durchmesser"""
    _zweite_liste(GEGEBEN)
    _zweite_liste(KANTE)
    _zweite_liste(KEINER)

def test_zahlen():
    """Ausgegeben werden erst die Zahl der guten Bolzen, dann die Zahl des Ausschusses"""
    _zahlen_aus(GEGEBEN)
    _zahlen_aus(KEINER)
    _zahlen_aus(ALLE_GUT)
