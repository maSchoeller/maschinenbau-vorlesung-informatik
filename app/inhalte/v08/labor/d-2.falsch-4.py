from bauteil3d import *

# Fehler: Fuge vergessen, Reihen 13 mm hoch
reihen = int(input("Wie viele Reihen? "))
for r in range(reihen):
    versatz = 0
    if r % 2 == 1:
        versatz = 20
    for i in range(6):
        setze(quader(38, 18, 13), versatz + 40 * i, 0, 13 * r)
zeige()
