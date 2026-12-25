from bauteil3d import *

# Fehler: die unterste Reihe ist versetzt statt der zweiten
reihen = int(input("Wie viele Reihen? "))
for r in range(reihen):
    versatz = 0
    if r % 2 == 0:
        versatz = 20
    for i in range(6):
        setze(quader(38, 18, 13), versatz + 40 * i, 0, 15 * r)
zeige()
