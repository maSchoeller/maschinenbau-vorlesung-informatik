from bauteil3d import *

# Fehler: Das Dach bleibt bei x = 0 und y = 0 statt in der Mitte
reihen = int(input("Reihen: "))
spalten = int(input("Säulen je Reihe: "))
for r in range(reihen):
    for s in range(spalten):
        setze(zylinder(10, 60), 30 * s, 30 * r, 0)
breite = 30 * (spalten - 1)
tiefe = 30 * (reihen - 1)
setze(quader(breite + 20, tiefe + 20, 8), 0, 0, 60)
print("Säulen:", reihen * spalten)
zeige()
