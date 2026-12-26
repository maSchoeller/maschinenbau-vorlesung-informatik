from bauteil3d import *

# Fehler: Versatz wird nie wieder 0
reihen = int(input("Wie viele Reihen? "))
versatz = 0
for r in range(reihen):
    if r % 2 == 1:
        versatz = 20
    for i in range(6):
        setze(quader(38, 18, 13), versatz + 40 * i, 0, 15 * r)
zeige()
