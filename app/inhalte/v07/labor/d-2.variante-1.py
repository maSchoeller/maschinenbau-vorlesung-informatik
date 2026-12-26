from bauteil3d import *

def masse(d, l):
    volumen_cm3 = 3.1416 * d * d / 4 * l / 1000
    return volumen_cm3 * 7.85 / 1000

def scheibe(d, z):
    setze(zylinder(d, 20), 0, 0, z)

def hantel(d_scheibe, l_griff):
    z = 0
    scheibe(d_scheibe, z)
    z = z + 20
    setze(zylinder(28, l_griff), 0, 0, z)
    z = z + l_griff
    scheibe(d_scheibe, z)

d = int(input("Durchmesser: "))
hantel(d, 120)
zeige()
gesamt = 0
for i in range(2):
    gesamt = gesamt + masse(d, 20)
gesamt = gesamt + masse(28, 120)
print("Masse in kg:", gesamt)
