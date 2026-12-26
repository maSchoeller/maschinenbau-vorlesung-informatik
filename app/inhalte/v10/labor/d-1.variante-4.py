from bauteil3d import *

# rundet jede Scheibe auf 0.1 kg
grenze = float(input("kg? "))
d = 200
h = 0
last = 0
m = 3.14 * d * d / 4 * 20 / 1000 * 7.85 / 1000
while last + m <= grenze and h < 300:
    setze(zylinder(d, 20), 0, 0, h)
    last = last + round(m, 1)
    h = h + 20
    d = d * 0.9
    m = 3.14 * d * d / 4 * 20 / 1000 * 7.85 / 1000
print("Höhe", h, "mm, Last", round(last, 1), "kg")
zeige()
