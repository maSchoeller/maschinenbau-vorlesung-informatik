from bauteil3d import *

# Fehler: Zahlen fest eingetragen
durchmesser = [20, 26, 21, 14, 19, 20, 29, 20]
gut = []
x = 0
for d in durchmesser:
    if d >= 19 and d <= 21:
        setze(zylinder(d, 50), x, 0, 0)
        gut.append(d)
    else:
        setze(zylinder(d, 50), x, 60, 0)
    x = x + 35
print("Gut: 5 Ausschuss: 3")
zeige()
