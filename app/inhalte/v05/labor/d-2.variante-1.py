from bauteil3d import *

n = int(input("Stufen: "))
if n > 7:
    print("Das sind zu viele, es werden 7.")
    n = 7
kante = 100
z = 0
masse = 0
for i in range(1, n + 1):
    setze(quader(kante, kante, 10), 0, 0, z)
    masse = masse + kante * kante * 10 * 0.0027
    kante = kante - 15
    z = z + 10
zeige()
print("Masse:", masse, "Gramm")
