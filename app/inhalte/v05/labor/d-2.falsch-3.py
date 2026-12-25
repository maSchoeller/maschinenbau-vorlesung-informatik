from bauteil3d import *

# Fehler: mehr als 7 Stufen nicht abgefangen
stufen = int(input("Wie viele Stufen? "))
summe = 0
for i in range(stufen):
    kante = 100 - 15 * i
    setze(quader(kante, kante, 10), 0, 0, 10 * i)
    summe = summe + kante * kante * 10
print(f"Die Pyramide wiegt {summe / 1000 * 2.7:.0f} g")
zeige()
