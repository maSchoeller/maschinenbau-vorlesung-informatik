from bauteil3d import *

# das Dach zuerst, eine Zahl in der Frage, ein anderer Satz
reihen = int(input("Reihen (mindestens 1): "))
spalten = int(input("Säulen je Reihe: "))
setze(quader(30 * (spalten - 1) + 20, 30 * (reihen - 1) + 20, 8), 15 * (spalten - 1), 15 * (reihen - 1), 60)
for r in range(reihen):
    for s in range(spalten):
        setze(zylinder(10, 60), 30 * s, 30 * r, 0)
print(f"{reihen} Reihen zu je {spalten} Säulen, zusammen {reihen * spalten}")
zeige()
