from bauteil3d import *

# Fehler: Versatz wächst mit jeder Reihe
reihen = int(input("Wie viele Reihen? "))
for r in range(reihen):
    for i in range(6):
        setze(quader(38, 18, 13), 40 * i + 20 * r, 0, 15 * r)
zeige()
