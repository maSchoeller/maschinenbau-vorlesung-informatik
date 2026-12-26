from bauteil3d import *

# Fehler: die erste Scheibe steht immer da, auch wenn die Palette sie nicht trägt
grenze = float(input("kg? "))
d = 200
setze(zylinder(200, 20), 0, 0, 0)
h = 20
last = 3.14 * d * d / 4 * 20 / 1000 * 7.85 / 1000
d = d * 0.9
m = 3.14 * d * d / 4 * 20 / 1000 * 7.85 / 1000
while last + m <= grenze and h < 300:
    setze(zylinder(d, 20), 0, 0, h)
    last = last + m
    h = h + 20
    d = d * 0.9
    m = 3.14 * d * d / 4 * 20 / 1000 * 7.85 / 1000
if grenze < 4.93:
    h = 0
    last = 0
print("Höhe", h, "mm, Last", round(last, 1), "kg")
zeige()
