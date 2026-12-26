from bauteil3d import *
hoehe = 0
with open("figur.txt") as datei:
    for zeile in datei:
        setze(zylinder(float(zeile), 2), 0, 0, hoehe)
        hoehe = hoehe + 2
print(hoehe)
zeige()
