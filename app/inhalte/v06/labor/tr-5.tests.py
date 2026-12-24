# Geprüft werden die Reihen von unten nach oben und die Gesamtzahl, nicht der genaue Satz.

def _pruefe(unten):
    soll = list(range(unten, 0, -1))
    gesamt = sum(soll)
    summen = [z for z in zeilen(run_program([str(unten)])) if enthaelt(z, "Gesamt")]
    if len(summen) > 1:
        fehler("Die Summe erscheint %s-mal statt einmal" % len(summen), ausgabe=summen[-1], tipp="Gib sie erst nach der Schleife aus.")
    if summen and zahlen(summen[0]) and gesamt not in zahlen(summen[0]):
        fehler("Gesamt %g statt %s" % (zahlen(summen[0])[-1], gesamt), ausgabe=summen[0])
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
