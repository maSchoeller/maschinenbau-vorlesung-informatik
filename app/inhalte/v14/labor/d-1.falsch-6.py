from bauteil3d import *
# Fehler: die Summe wird in jedem Durchlauf wieder auf 0 gesetzt
durchmesser = [30, 45, 60, 40, 25]
laengen = [40, 25, 60, 50, 30]
def masse(durchmesser, laengen):
    for i in range(len(durchmesser)):
        summe = 0
        summe = summe + 3.1416 * durchmesser[i] * durchmesser[i] / 4 * laengen[i]
    return summe / 1000 * 7.85 / 1000
z = 0
for i in range(len(durchmesser)):
    setze(zylinder(durchmesser[i], laengen[i]), 0, 0, z)
    z = z + laengen[i]
print(f"Die Welle wiegt {masse(durchmesser, laengen):.2f} kg")
zeige()
