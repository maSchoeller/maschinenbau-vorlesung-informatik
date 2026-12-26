from bauteil3d import *
# Fehler: die Welle steht zweimal in der Szene
durchmesser = [30, 45, 60, 40, 25]
laengen = [40, 25, 60, 50, 30]
def masse(durchmesser, laengen):
    summe = 0
    for i in range(len(durchmesser)):
        summe = summe + 3.1416 * durchmesser[i] * durchmesser[i] / 4 * laengen[i]
    return summe / 1000 * 7.85 / 1000
z = 0
for i in range(len(durchmesser)):
    setze(zylinder(durchmesser[i], laengen[i]), 0, 0, z)
    z = z + laengen[i]
z = 0
for i in range(len(durchmesser)):
    setze(zylinder(durchmesser[i], laengen[i]), 0, 0, z)
    z = z + laengen[i]
print(f"Die Welle wiegt {masse(durchmesser, laengen):.2f} kg")
zeige()
