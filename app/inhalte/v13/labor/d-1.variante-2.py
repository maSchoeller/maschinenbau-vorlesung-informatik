from bauteil3d import *

durchmesser = [20, 26, 21, 14, 19, 20, 29, 20]
gut = []
for i in range(len(durchmesser)):
    d = durchmesser[i]
    y = 60
    if d >= 19:
        if d <= 21:
            y = 0
            gut.append(d)
    setze(zylinder(d, 50), 35 * i, y, 0)
zeige()
weg = len(durchmesser) - len(gut)
print("Gut: ", len(gut))
print("Ausschuss: ", weg)
