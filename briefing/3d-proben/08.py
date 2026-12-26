from bauteil3d import *
def reihe(nummer):
    versatz = 0
    if nummer % 2 == 1:
        versatz = 20
    for i in range(6):
        setze(quader(38, 18, 13), versatz + 40 * i, 0, 15 * nummer)
hoehe = int(input("Wie viele Reihen? "))
for r in range(hoehe):
    reihe(r)
zeige()
