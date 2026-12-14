# Geprüft werden die Reihen von unten nach oben und die Gesamtzahl, nicht der genaue Satz.

def _pruefe(unten):
    soll = list(range(unten, 0, -1))
    gesamt = sum(soll)
    alles = pruefe_ausgabe([unten], zahlen=soll + [gesamt], woerter=["Gesamt"], zusammen=True,
                           bei="Bei %s Dosen unten" % unten,
                           beispiel="%s, dann Gesamt: %s" % (", ".join(str(z) for z in soll), gesamt))
    if 0 in zahlen(alles):
        fehler("eine Reihe mit 0 Dosen", ausgabe=alles, tipp="Die 0 gehört nicht dazu. Welchen Stoppwert braucht range?")

def test_vier():
    """4 unten: Reihen 4, 3, 2, 1 und Gesamt 10"""
    _pruefe(4)

def test_grenzfall_eins():
    """Grenzfall 1 unten: eine Reihe, Gesamt 1"""
    _pruefe(1)

def test_sechs():
    """6 unten: Gesamt 21"""
    _pruefe(6)
