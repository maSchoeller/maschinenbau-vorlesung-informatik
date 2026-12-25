from bauteil3d import *

# erst die Spalten, dann die Reihen, mit while
reihen = int(input("Reihen: "))
spalten = int(input("Säulen je Reihe: "))
s = 0
while s < spalten:
    r = 0
    while r < reihen:
        setze(zylinder(10, 60), s * 30, r * 30, 0)
        r = r + 1
    s = s + 1
breite = (spalten - 1) * 30 + 2 * 10
tiefe = (reihen - 1) * 30 + 2 * 10
setze(quader(breite, tiefe, 8), breite / 2 - 10, tiefe / 2 - 10, 60)
print("Säulen:", reihen * spalten)
zeige()
