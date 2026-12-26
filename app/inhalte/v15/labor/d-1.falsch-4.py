from bauteil3d import *

durchmesser = []
with open("figur.txt") as datei:
    for zeile in datei:
        durchmesser.append(float(zeile))

z = 0
for d in durchmesser:
    setze(zylinder(d / 2, 2), 0, 0, z)
    z = z + 2

print(f"Höhe: {z} mm")
zeige()
