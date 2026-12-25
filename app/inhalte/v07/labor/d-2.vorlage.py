from bauteil3d import *

def masse(d, l):
    volumen_cm3 = 3.1416 * d * d / 4 * l / 1000
    return volumen_cm3 * 7.85 / 1000

# Hier kommt hantel(d_scheibe, l_griff) hin.


d = float(input("Scheibe, Durchmesser in mm: "))
# nur eine Scheibe, hier rufst du später hantel auf
setze(zylinder(d, 20), 0, 0, 0)
zeige()
