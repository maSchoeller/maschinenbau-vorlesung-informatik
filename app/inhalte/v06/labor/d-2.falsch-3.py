from bauteil3d import *

# Fehler: Das Dach endet an den Säulenmitten, der Überstand fehlt
reihen = int(input("Reihen: "))
spalten = int(input("Säulen je Reihe: "))
for r in range(reihen):
    for s in range(spalten):
        setze(zylinder(10, 60), 30 * s, 30 * r, 0)
breite = 30 * spalten
tiefe = 30 * reihen
setze(quader(breite, tiefe, 8), 30 * (spalten - 1) / 2, 30 * (reihen - 1) / 2, 60)
print("Säulen:", reihen * spalten)
zeige()
