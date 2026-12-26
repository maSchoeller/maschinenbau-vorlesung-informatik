# Geprüft werden vier Zahlen in fester Reihenfolge, nicht der Wortlaut. Die Dateien schreibt der Test selbst.
def _datei(name, werte):
    with open(name, "w", encoding="utf-8") as d:
        for w in werte:
            d.write(str(w) + "\n")

def _pruefe(name, werte):
    _datei("achterbahn.txt", [1.0, 0.9, 0.4, 3.8, 4.4, 2.1, -0.9, 0.2, 3.5, -1.3, 2.9, 1.2])
    _datei(name, werte)
    unter = len([w for w in werte if w < 0])
    pruefe_ausgabe([name], zahlen=[sum(werte) / len(werte), max(werte), min(werte), unter], zusammen=True, toleranz=0.006,
                   tipps={len([w for w in werte if w < 1]): "Airtime heißt: Der Wert ist kleiner als 0."} if unter != len([w for w in werte if w < 1]) else None,
                   bei="Bei der Datei " + name)

def test_achterbahn():
    """achterbahn.txt: Mittelwert 1.52, höchster 4.4, kleinster -1.3, zweimal Airtime"""
    _pruefe("achterbahn.txt", [1.0, 0.9, 0.4, 3.8, 4.4, 2.1, -0.9, 0.2, 3.5, -1.3, 2.9, 1.2])

def test_wildwasser():
    """wildwasser.txt: Mittelwert 1.15, höchster 2.4, kleinster 0.3, keine Airtime"""
    _pruefe("wildwasser.txt", [1.0, 1.0, 1.1, 0.6, 0.3, 2.4, 1.8, 1.0])

def test_freifall():
    """Eine andere Datei mit fünf Werten, drei davon unter 0"""
    _pruefe("freifall.txt", [1.0, -0.2, -0.1, -0.4, 5.2])
