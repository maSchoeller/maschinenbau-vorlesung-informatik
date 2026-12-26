from bauteil3d import *

# Fehler: x wächst nur bei guten Bolzen
durchmesser = [20, 26, 21, 14, 19, 20, 29, 20]
gut = []
x = 0
for d in durchmesser:
    if d >= 19 and d <= 21:
        setze(zylinder(d, 50), x, 0, 0)
        gut.append(d)
        x = x + 35
    else:
        setze(zylinder(d, 50), x, 60, 0)
print("Gut:", len(gut), "Ausschuss:", len(durchmesser) - len(gut))
zeige()
