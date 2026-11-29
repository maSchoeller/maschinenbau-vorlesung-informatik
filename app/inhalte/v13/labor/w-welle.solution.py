from bauteil3d import *

durchmesser = [30, 24, 18, 12]
laenge = 20
teile = []
for i in range(len(durchmesser)):
    stufe = zylinder(durchmesser[i], laenge)
    stufe = verschiebe(stufe, 0, 0, i * laenge)
    teile.append(stufe)
meine_welle = vereinige(teile)
zeige(meine_welle)
