from bauteil3d import *

reihen = int(input("Wie viele Reihen? "))
spalten = int(input("Wie viele je Reihe? "))
anzahl = 0
for y in range(0, 30 * reihen, 30):
    for x in range(0, 30 * spalten, 30):
        setze(zylinder(10, 60), x, y, 0)
        anzahl = anzahl + 1
setze(quader(30 * spalten - 10, 30 * reihen - 10, 8), 15 * spalten - 15, 15 * reihen - 15, 60)
zeige()
print(f"Es stehen {anzahl} Säulen.")
