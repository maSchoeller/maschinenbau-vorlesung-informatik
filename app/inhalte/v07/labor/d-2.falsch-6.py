from bauteil3d import *

# Fehler: die Scheibe aus der Vorlage steht noch da
def masse(d, l):
    volumen_cm3 = 3.1416 * d * d / 4 * l / 1000
    return volumen_cm3 * 7.85 / 1000

def hantel(d_scheibe, l_griff):
    setze(zylinder(d_scheibe, 20), 0, 0, 0)
    setze(zylinder(28, l_griff), 0, 0, 20)
    setze(zylinder(d_scheibe, 20), 0, 0, 20 + l_griff)

d = float(input("Scheibe, Durchmesser in mm: "))
setze(zylinder(d, 20), 0, 0, 0)
hantel(d, 120)
print(f"Die Hantel wiegt {2 * masse(d, 20) + masse(28, 120):.2f} kg")
zeige()
