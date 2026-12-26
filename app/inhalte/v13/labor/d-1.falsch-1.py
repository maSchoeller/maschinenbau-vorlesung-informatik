from bauteil3d import *

# Fehler: 19 und 21 gehören nicht dazu
durchmesser = [20, 26, 21, 14, 19, 20, 29, 20]
gut = []
x = 0
for d in durchmesser:
    if d > 19 and d < 21:
        setze(zylinder(d, 50), x, 0, 0)
        gut.append(d)
    else:
        setze(zylinder(d, 50), x, 60, 0)
    x = x + 35
print("Gut:", len(gut), "Ausschuss:", len(durchmesser) - len(gut))
zeige()
