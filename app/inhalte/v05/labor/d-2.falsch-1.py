from bauteil3d import *

# Fehler: alle Stufen liegen auf z = 0
stufen = int(input("Wie viele Stufen? "))
if stufen > 7:
    stufen = 7
summe = 0
for i in range(stufen):
    kante = 100 - 15 * i
    setze(quader(kante, kante, 10), 0, 0, 0)
    summe = summe + kante * kante * 10
print(f"Die Pyramide wiegt {summe / 1000 * 2.7:.0f} g")
zeige()
