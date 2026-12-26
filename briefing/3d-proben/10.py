from bauteil3d import *
grenze = float(input("Wie viel kg trägt die Palette? "))
d = 200
hoehe = 0
masse = 0
teil = 3.1416 * d * d / 4 * 20 / 1000000 * 7.85
while masse + teil <= grenze and hoehe < 300:
    setze(zylinder(d, 20), 0, 0, hoehe)
    masse = masse + teil
    hoehe = hoehe + 20
    d = d * 0.9
    teil = 3.1416 * d * d / 4 * 20 / 1000000 * 7.85
print(f"Höhe {hoehe} mm, Last {masse:.1f} kg")
zeige()
