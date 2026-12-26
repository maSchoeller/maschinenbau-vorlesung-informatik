from bauteil3d import *

# Fehler: Grenze falsch, bei der Eingabe 8 wird die letzte Kante negativ
stufen = int(input("Wie viele Stufen (1 bis 7)? "))
if stufen > 8:
    stufen = 7
summe = 0
for i in range(stufen):
    kante = 100 - 15 * i
    setze(quader(kante, kante, 10), 0, 0, 10 * i)
    summe = summe + kante * kante * 10
masse = summe / 1000 * 2.7
print(f"Die Pyramide wiegt {masse:.0f} g")
zeige()
