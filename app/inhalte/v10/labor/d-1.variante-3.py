from bauteil3d import *

def masse(d):
    v = 3.14159 * d * d / 4 * 20
    return v / 1000 * 7.85 / 1000
grenze = float(input("kg? "))
d = 200
z = 0
last = 0
while z + 20 <= 300 and last + masse(d) <= grenze:
    setze(zylinder(d, 20), 0, 0, z)
    last = last + masse(d)
    z = z + 20
    d = d * 0.9
zeige()
print(f"Höhe {z} mm, Last {last:.1f} kg")
