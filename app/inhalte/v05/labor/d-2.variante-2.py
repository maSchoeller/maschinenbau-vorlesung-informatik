from bauteil3d import *

stufen = int(input("Stufen: "))
if stufen > 7:
    stufen = 7
volumen = 0
i = 0
while i < stufen:
    kante = 100 - i * 15
    platte = quader(kante, kante, 10)
    setze(platte, 0, 0, i * 10)
    # je Stufe auf ganze cm³ abgerundet
    volumen = volumen + int(kante * kante * 10 / 1000)
    i = i + 1
print("Volumen in cm³:", volumen)
print("Gewicht in Gramm:", volumen * 2.7)
zeige()
