from bauteil3d import *

# Fehler: Die Dachgröße passt nur zu 3 Reihen zu je 4 Säulen
reihen = int(input("Reihen: "))
spalten = int(input("Säulen je Reihe: "))
for r in range(reihen):
    for s in range(spalten):
        setze(zylinder(10, 60), 30 * s, 30 * r, 0)
setze(quader(110, 80, 8), 45, 30, 60)
print("Säulen:", reihen * spalten)
zeige()
