from bauteil3d import *

def masse(durchmesser, laengen):
    gesamt = 0.0
    nummern = []
    for i in range(len(durchmesser)):
        nummern.append(durchmesser[i] * durchmesser[i] * laengen[i])
    gesamt = sum(nummern) * 3.14 / 4
    return gesamt * 7.85 / 1000000

durchmesser = [30, 45, 60, 40, 25]
laengen = [40, 25, 60, 50, 30]
teile = []
for i in range(len(durchmesser)):
    unten = 0
    for k in range(i):
        unten = unten + laengen[k]
    teile.append(verschiebe(zylinder(durchmesser[i], laengen[i]), 0, 0, unten))
print(f"{masse(durchmesser, laengen):.3f} kg")
zeige(vereinige(teile))
