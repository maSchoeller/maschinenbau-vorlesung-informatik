# Geprüft werden die Zahlen von der Startzahl abwärts bis 1 und danach das Wort Los. Ob alles in einer Zeile oder jede Zahl in einer eigenen steht, ist egal.

def _pruefe(start, soll):
    erwartet = ", ".join([str(x) for x in soll] + ["Los"])
    text = pruefe_ausgabe([start], zahlen=soll, woerter=["Los"], zusammen=True,
                          bei="Beim Start %s" % start, beispiel=erwartet)
    ist = [int(x) for x in zahlen(text)]
    if ist != soll:
        fehler("Zahlen %s statt %s" % (", ".join(str(x) for x in ist) or "keine", ", ".join(str(x) for x in soll) or "keine"), ausgabe=text)
    n = normal(text).split()
    if n.index("los") < max([i for i, t in enumerate(n) if t.isdigit()] or [-1]):
        fehler("Los kommt vor einer Zahl", ausgabe=text, tipp="Los gehört hinter die Schleife.")

def test_start_drei():
    """Start 3: 3, 2, 1, dann Los"""
    _pruefe(3, [3, 2, 1])

def test_grenzfall_start_eins():
    """Grenzfall Start 1: 1, dann Los"""
    _pruefe(1, [1])

def test_grenzfall_start_null():
    """Grenzfall Start 0: nur Los, die Schleife läuft nie"""
    _pruefe(0, [])

def test_start_fuenf():
    """Start 5: 5, 4, 3, 2, 1, dann Los, die 1 kommt noch dran"""
    _pruefe(5, [5, 4, 3, 2, 1])
