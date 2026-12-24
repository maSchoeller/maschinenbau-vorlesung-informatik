# Geprüft wird, wo die Container am Ende stehen, nicht der Weg.

def test_ohne_abbruch():
    """Der Roboter stößt nirgends an und drückt keinen Container gegen die Wand"""
    pruefe_ohne_abbruch()

def test_container():
    """Jeder Container steht am Ende rechts an der Wand"""
    for lauf in fahrten():
        if lauf.abbruch:
            text, hinweis, zeile = lauf.abbruch
            lauf.fehler("Zeile %d: %s" % (zeile, text.replace("RoboterFehler: ", "")), tipp=hinweis or "Woher weiß er, wie viele Schritte in einen Gang passen?")
        offen = sorted((z for s, z in lauf.container if s != lauf.start.spalten))
        if offen:
            lauf.fehler("Der Container in Reihe %d steht noch nicht an der Wand." % offen[0],
                        tipp="Kommt er in jeden Gang, auch in den untersten?" if lauf.spur else None)
