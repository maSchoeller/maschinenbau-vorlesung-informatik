from bauteil3d import *
import math

def masse(durchmesser, laengen):
    gramm = 0
    for i in range(len(durchmesser)):
        radius = durchmesser[i] / 2
        cm3 = math.pi * radius ** 2 * laengen[i] / 1000
        gramm = gramm + cm3 * 7.85
    return gramm / 1000

durchmesser = [30, 45, 60, 40, 25]
laengen = [40, 25, 60, 50, 30]
oben = 0
for i in range(len(durchmesser)):
    teil = zylinder(durchmesser[i], laengen[i])
    setze(teil, 0, 0, oben)
    oben = oben + laengen[i]
zeige()
print("Masse in kg:", round(masse(durchmesser, laengen), 2))
