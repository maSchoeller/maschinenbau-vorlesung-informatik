from bauteil3d import *
stufen = int(input("Wie viele Stufen (1 bis 7)? "))
if stufen > 7:
    stufen = 7
    print("Mehr als 7 passen nicht")
volumen_gesamt = 0
for i in range(stufen):
    kante = 100 - 15 * i
    setze(quader(kante, kante, 10), 0, 0, 10 * i)
    volumen_gesamt = volumen_gesamt + kante * kante * 10
masse = volumen_gesamt / 1000 * 2.7
print(f"Die Pyramide wiegt {masse:.0f} g")
zeige()
