from bauteil3d import *

def masse(d, l):
    volumen_cm3 = 3.1416 * d * d / 4 * l / 1000
    return volumen_cm3 * 7.85 / 1000

# alles in der Funktion, auf eine Stelle gerundet
def hantel(d_scheibe, l_griff):
    oben = 20 + l_griff
    setze(zylinder(d_scheibe, 20), 0, 0, 0)
    setze(zylinder(d_scheibe, 20), 0, 0, oben)
    setze(zylinder(28, l_griff), 0, 0, 20)
    kg = masse(d_scheibe, 20) + masse(d_scheibe, 20) + masse(28, l_griff)
    print("Masse:", round(kg, 1), "kg")
    zeige()

hantel(float(input("Durchmesser: ")), 120)
