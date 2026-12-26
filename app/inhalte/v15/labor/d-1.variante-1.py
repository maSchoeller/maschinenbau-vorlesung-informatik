from bauteil3d import *
masse = []
with open("figur.txt") as datei:
    for zeile in datei:
        masse.append(float(zeile))
for i in range(len(masse)):
    setze(zylinder(masse[i], 2), 0, 0, i * 2)
zeige()
print("Die Figur ist", len(masse) * 2, "mm hoch.")
