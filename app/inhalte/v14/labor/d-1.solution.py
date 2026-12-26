from bauteil3d import *

def masse(durchmesser, laengen):
    volumen_mm3 = 0
    for i in range(len(durchmesser)):
        d = durchmesser[i]
        volumen_mm3 = volumen_mm3 + 3.1416 * d * d / 4 * laengen[i]
    return volumen_mm3 / 1000 * 7.85 / 1000

durchmesser = [30, 45, 60, 40, 25]
laengen = [40, 25, 60, 50, 30]
z = 0
for i in range(len(durchmesser)):
    setze(zylinder(durchmesser[i], laengen[i]), 0, 0, z)
    z = z + laengen[i]
print(f"Die Welle wiegt {masse(durchmesser, laengen):.2f} kg")
zeige()
