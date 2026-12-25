from bauteil3d import *

# Fehler: Bolzen der Vorlage bleibt zusätzlich stehen
durchmesser = [20, 26, 21, 14, 19, 20, 29, 20]
gut = []
schlecht = 0
x = 0
for d in durchmesser:
    setze(zylinder(d, 50), x, 0, 0)
    if d >= 19 and d <= 21:
        setze(zylinder(d, 50), x, 0, 0)
        gut.append(d)
    else:
        setze(zylinder(d, 50), x, 60, 0)
        schlecht = schlecht + 1
    x = x + 35
print("Gut:", len(gut), "Ausschuss:", schlecht)
zeige()
