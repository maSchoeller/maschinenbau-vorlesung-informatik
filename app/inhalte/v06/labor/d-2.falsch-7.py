from bauteil3d import *

# Fehler: Die erste Säule aus der Vorlage bleibt stehen und kommt in der Schleife noch einmal
reihen = int(input("Reihen: "))
spalten = int(input("Säulen je Reihe: "))
setze(zylinder(10, 60), 0, 0, 0)
for r in range(reihen):
    for s in range(spalten):
        setze(zylinder(10, 60), 30 * s, 30 * r, 0)
setze(quader(30 * (spalten - 1) + 20, 30 * (reihen - 1) + 20, 8), 15 * (spalten - 1), 15 * (reihen - 1), 60)
print("Säulen:", reihen * spalten)
zeige()
