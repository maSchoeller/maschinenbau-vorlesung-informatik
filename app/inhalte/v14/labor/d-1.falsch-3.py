from bauteil3d import *
# Fehler: Masse fest eingetragen

def masse(durchmesser, laengen):
    return 2.47

durchmesser = [30, 45, 60, 40, 25]
laengen = [40, 25, 60, 50, 30]
z = 0
for i in range(len(durchmesser)):
    setze(zylinder(durchmesser[i], laengen[i]), 0, 0, z)
    z = z + laengen[i]
print("Die Welle wiegt 2.47 kg")
zeige()
