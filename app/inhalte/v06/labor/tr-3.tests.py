# Geprüft werden die Zahlen von der Startzahl abwärts bis 1 und danach das Wort Los. Ob alles in einer Zeile oder jede Zahl in einer eigenen steht, ist egal.

def _pruefe(start, soll):
    erwartet = ", ".join([str(x) for x in soll] + ["Los"])
    vorab = [int(x) for x in zahlen(run_program([str(start)])[run_program.__globals__.get("_NACH_EINGABE", [0])[0]:])]
    if soll and soll == vorab + [1]:
        fehler("Die 1 fehlt", ausgabe=", ".join(str(x) for x in vorab), tipp="Der Stoppwert gehört nicht dazu. Welche Zahl kommt nach der 1?")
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
