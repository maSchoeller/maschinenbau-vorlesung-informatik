from bauteil3d import *

# Fehler: nur eine Schleife, die Säulen stehen schräg
reihen = int(input("Reihen: "))
spalten = int(input("Säulen je Reihe: "))
for s in range(spalten):
    setze(zylinder(10, 60), 30 * s, 30 * s, 0)
breite = 30 * (spalten - 1)
tiefe = 30 * (reihen - 1)
setze(quader(breite + 20, tiefe + 20, 8), breite / 2, tiefe / 2, 60)
print("Säulen:", reihen * spalten)
zeige()
