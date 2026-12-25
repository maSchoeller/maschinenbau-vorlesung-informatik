from bauteil3d import *

# Fehler: Reihen und Spalten vertauscht, die Säulen je Reihe laufen in y
reihen = int(input("Reihen: "))
spalten = int(input("Säulen je Reihe: "))
for r in range(reihen):
    for s in range(spalten):
        setze(zylinder(10, 60), 30 * r, 30 * s, 0)
breite = 30 * (reihen - 1)
tiefe = 30 * (spalten - 1)
setze(quader(breite + 20, tiefe + 20, 8), breite / 2, tiefe / 2, 60)
print("Säulen:", reihen * spalten)
zeige()
