from bauteil3d import *

def masse(d, l):
    return 3.1416 * d * d / 4 * l * 7.85 / 1000000

def hantel(d_scheibe, l_griff):
    setze(zylinder(d_scheibe, 20), 0, 0, 20 + l_griff)
    setze(zylinder(d_scheibe, 20), 0, 0, 0)
    setze(zylinder(28, l_griff), 0, 0, 20)
    return 2 * masse(d_scheibe, 20) + masse(28, l_griff)

d = float(input("Durchmesser: "))
kg = hantel(d, 120)
print("Gewicht:", round(kg, 1), "kg, genauer", round(kg, 2), "kg")
zeige()
