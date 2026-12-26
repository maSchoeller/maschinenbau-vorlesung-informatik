from bauteil3d import *

durchmesser = [20, 26, 21, 14, 19, 20, 29, 20]
gut = []
schlecht = []
x = 0
for d in durchmesser:
    if d < 19 or d > 21:
        setze(zylinder(d, 50), x, 60, 0)
        schlecht.append(d)
    else:
        setze(zylinder(d, 50), x, 0, 0)
        gut.append(d)
    x = x + 35
print(f"Gut sind {len(gut)} Bolzen.")
print(f"Ausschuss sind {len(schlecht)} Bolzen.")
zeige()
