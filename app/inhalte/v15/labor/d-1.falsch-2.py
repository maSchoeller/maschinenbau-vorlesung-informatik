from bauteil3d import *

durchmesser = []
with open("figur.txt") as datei:
    for zeile in datei:
        durchmesser.append(float(zeile))

z = 0
for d in durchmesser:
    setze(zylinder(d, 2), 0, 0, z)

print("Höhe: 50 mm")
zeige()
