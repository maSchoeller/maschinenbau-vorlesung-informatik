from bauteil3d import *

# Fehler: Stein aus der Vorlage steht zusätzlich da
reihen = int(input("Wie viele Reihen? "))
setze(quader(38, 18, 13), 0, 0, 0)
for r in range(reihen):
    versatz = 0
    if r % 2 == 1:
        versatz = 20
    for i in range(6):
        setze(quader(38, 18, 13), versatz + 40 * i, 0, 15 * r)
zeige()
