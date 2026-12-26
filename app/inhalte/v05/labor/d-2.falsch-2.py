from bauteil3d import *

# Fehler: Startwert im Rumpf, nur die letzte Stufe zählt
stufen = int(input("Wie viele Stufen? "))
if stufen > 7:
    stufen = 7
for i in range(stufen):
    summe = 0
    kante = 100 - 15 * i
    setze(quader(kante, kante, 10), 0, 0, 10 * i)
    summe = summe + kante * kante * 10
print(f"Die Pyramide wiegt {summe / 1000 * 2.7:.0f} g")
zeige()
