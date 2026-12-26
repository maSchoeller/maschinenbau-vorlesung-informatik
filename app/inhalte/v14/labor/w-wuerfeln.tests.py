# Geprüft werden je Augenzahl 1 bis 6 die Augenzahl und ihre Anzahl (Zahlen, nicht Wortlaut).
# Gewürfelt wird mit festem Startwert, die Würfe werden mitgeschrieben.
import random
import re

def _lauf(anzahl, werte=None):
    echt = random.randint
    wuerfe, grenzen = [], []
    def merke(a, b):
        grenzen.append((a, b))
        w = werte[min(len(wuerfe), len(werte) - 1)] if werte else echt(a, b)
        wuerfe.append(w)
        return w
    random.seed(7)
    random.randint = merke
    try:
        text = run_program([str(anzahl)])
    except AssertionError as e:
        if "IndexError" in str(e):
            raise AssertionError("Ein Wurf braucht einen Platz, den deine Liste nicht hat. Welche Plätze hat sie?" + str(e))
        raise
    finally:
        random.randint = echt
    return text, wuerfe, grenzen

def _pruefe(anzahl, werte=None):
    text, wuerfe, grenzen = _lauf(anzahl, werte)
    bei = "Bei einem Wurf: " if anzahl == 1 else "Bei %d Würfen: " % anzahl
    if anzahl and not grenzen:
        fehler(bei + "Es wird nicht mit random.randint gewürfelt", tipp="Jeder Wurf ist ein Aufruf von random.randint.")
    if any(g != (1, 6) for g in grenzen):
        g = [g for g in grenzen if g != (1, 6)][0]
        fehler(bei + "Gewürfelt wird von %s bis %s" % g, tipp="Ein Würfel hat die Augenzahlen 1 bis 6.")
    if len(wuerfe) != anzahl:
        fehler(bei + "%d-mal gewürfelt" % len(wuerfe),
               tipp="Würfle in jedem Durchlauf nur einmal und merk dir den Wurf in einer Variable." if len(wuerfe) > anzahl + 1
               else "Die Zahl der Würfe kommt aus der Eingabe.")
    # Zeilen „Augenzahl … Anzahl“; ausgegebene Listen und Eingabetexte zählen nicht
    alle = [(zahlen(z)[0], zahlen(z)[1], z) for z in zeilen(text)
            if len(zahlen(z)) >= 2 and z[-1] not in ":?" and "[" not in z]
    form = lambda z: re.sub(r"\d+", "", z)
    bloecke = [i for i in range(len(alle) - 5) if [a[0] for a in alle[i:i + 6]] == [1, 2, 3, 4, 5, 6]]
    paare, letzte = {}, ""
    if bloecke:
        i = bloecke[-1]
        for k, n, z in alle[i:i + 6]:
            paare[k] = (n, z)
        # eine Zeile 0 davor oder 7 danach in derselben Form gehört zur Auszählung
        for k, n, z in alle[max(0, i - 1):i] + alle[i + 6:i + 7]:
            if k in (0, 7) and form(z) == form(alle[i][2]):
                paare[k] = (n, z)
        oft = len([j for j in bloecke if form(alle[j][2]) == form(alle[i][2])])
        if oft > 1:
            fehler(bei + "Die sechs Zeilen erscheinen %d-mal" % oft, tipp="Erst fertig würfeln, dann ausgeben. Steht die Ausgabe noch in der ersten Schleife?")
    else:
        for k, n, z in alle:
            paare[k] = (n, z)
            letzte = z
    ist = [k for k in range(1, 7) if k in paare]
    if len(ist) < 6:
        fehlt = [k for k in range(1, 7) if k not in paare][0]
        fehler(bei + "Die Zeile zur Augenzahl %d fehlt" % fehlt, ausgabe=letzte,
               tipp="Jede Augenzahl von 1 bis 6 bekommt eine Zeile, auch ohne Treffer. Zuerst steht die Augenzahl.")
    if 0 in paare or 7 in paare:
        k = 0 if 0 in paare else 7
        fehler(bei + "Es gibt eine Zeile zur Augenzahl %d" % k, ausgabe=paare[k][1], tipp="Ein Würfel zeigt 1 bis 6.")
    for k in range(1, 7):
        if paare[k][0] != wuerfe.count(k):
            fehler(bei + "Anzahl der %d: %g statt %d" % (k, paare[k][0], wuerfe.count(k)), ausgabe=paare[k][1],
                   tipp="Alle Anzahlen zusammen ergeben die Zahl der Würfe.")

def test_zehn_wuerfe():
    """10 Würfe: Die Anzahlen passen zu dem, was gewürfelt wurde"""
    _pruefe(10)

def test_ein_wurf():
    """Grenzfall 1 Wurf"""
    _pruefe(1)

def test_viele_wuerfe():
    """600 Würfe: Zusammen sind es wieder 600"""
    _pruefe(600)

def test_nur_sechsen():
    """4 Würfe, jedes Mal eine 6"""
    _pruefe(4, [6])

def test_nur_einsen():
    """3 Würfe, jedes Mal eine 1"""
    _pruefe(3, [1])
