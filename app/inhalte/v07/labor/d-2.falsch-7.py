from bauteil3d import *

# Fehler: das Gewicht aus dem Beispiel fest eingetragen
def masse(d, l):
    volumen_cm3 = 3.1416 * d * d / 4 * l / 1000
    return volumen_cm3 * 7.85 / 1000

def hantel(d_scheibe, l_griff):
    setze(zylinder(d_scheibe, 20), 0, 0, 0)
    setze(zylinder(28, l_griff), 0, 0, 20)
    setze(zylinder(d_scheibe, 20), 0, 0, 20 + l_griff)

d = float(input("Scheibe, Durchmesser in mm: "))
hantel(d, 120)
print("Die Hantel wiegt 1.47 kg")
zeige()
