from bauteil3d import *

# Erst eine ganze Reihe als ein Teil, dann stapeln
wand = quader(38, 18, 13)
for i in range(1, 6):
    wand = vereinige(wand, verschiebe(quader(38, 18, 13), 40 * i, 0, 0))

n = int(input("Reihen: "))
for r in range(1, n + 1):
    if r % 2 == 0:
        setze(wand, 20, 0, (r - 1) * 15)
    else:
        setze(wand, 0, 0, (r - 1) * 15)
print("Steine:", 6 * n)
zeige()
