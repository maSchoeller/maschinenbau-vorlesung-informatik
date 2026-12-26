from bauteil3d import *

grenze = float(input("Wie viel kg? "))
d = 200
z = 0
last = 0
for i in range(15):
    masse = 3.14 * d * d / 4 * 20 * 0.00000785
    if last + masse <= grenze:
        setze(zylinder(d, 20), 0, 0, z)
        last = last + masse
        z = z + 20
        d = 0.9 * d
print(f"Höhe {z} mm, Last {last:.2f} kg")
zeige()
