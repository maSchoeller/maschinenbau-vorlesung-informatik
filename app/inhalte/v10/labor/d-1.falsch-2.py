from bauteil3d import *

# Fehler: geprüft wird nur die Last ohne die nächste Scheibe, eine zu viel
grenze = float(input("Wie viel kg trägt die Palette? "))
d = 200
hoehe = 0
last = 0
scheibe = 3.14 * d * d / 4 * 20 / 1000 * 7.85 / 1000
while last <= grenze and hoehe < 300:
    setze(zylinder(d, 20), 0, 0, hoehe)
    last = last + scheibe
    hoehe = hoehe + 20
    d = d * 0.9
    scheibe = 3.14 * d * d / 4 * 20 / 1000 * 7.85 / 1000
print(f"Höhe {hoehe} mm, Last {last:.1f} kg")
zeige()
