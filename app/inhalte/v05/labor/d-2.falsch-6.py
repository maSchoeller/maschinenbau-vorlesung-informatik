from bauteil3d import *

# Fehler: Platte aus der Vorlage steht zusätzlich da
stufen = int(input("Wie viele Stufen (1 bis 7)? "))
if stufen > 7:
    stufen = 7
setze(quader(100, 100, 10), 0, 0, 0)
summe = 0
for i in range(stufen):
    kante = 100 - 15 * i
    setze(quader(kante, kante, 10), 0, 0, 10 * i)
    summe = summe + kante * kante * 10
masse = summe / 1000 * 2.7
print(f"Die Pyramide wiegt {masse:.0f} g")
zeige()
