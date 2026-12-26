from bauteil3d import *

# Fehler: keine Reihe versetzt
reihen = int(input("Wie viele Reihen? "))
for r in range(reihen):
    for i in range(6):
        setze(quader(38, 18, 13), 40 * i, 0, 15 * r)
zeige()
