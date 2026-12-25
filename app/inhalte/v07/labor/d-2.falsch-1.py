from bauteil3d import *

# Fehler: die obere Scheibe liegt auf der Höhe des Griffs, die 20 mm fehlen
def masse(d, l):
    return 3.1416 * d * d / 4 * l / 1000 * 7.85 / 1000

def hantel(d_scheibe, l_griff):
    setze(zylinder(d_scheibe, 20), 0, 0, 0)
    setze(zylinder(28, l_griff), 0, 0, 20)
    setze(zylinder(d_scheibe, 20), 0, 0, l_griff)

d = float(input("d: "))
hantel(d, 120)
print(f"Die Hantel wiegt {2 * masse(d, 20) + masse(28, 120):.2f} kg")
zeige()
