from bauteil3d import *
# Fehler: print statt return

def masse(durchmesser, laengen):
    summe = 0
    for i in range(len(durchmesser)):
        summe = summe + 3.1416 * durchmesser[i] * durchmesser[i] / 4 * laengen[i]
    print(f"Die Welle wiegt {summe / 1000000 * 7.85:.2f} kg")

durchmesser = [30, 45, 60, 40, 25]
laengen = [40, 25, 60, 50, 30]
z = 0
for i in range(len(durchmesser)):
    setze(zylinder(durchmesser[i], laengen[i]), 0, 0, z)
    z = z + laengen[i]
masse(durchmesser, laengen)
zeige()
