from bauteil3d import *

reihen = int(input("Reihen: "))
versatz = 0
for r in range(reihen):
    for i in range(6):
        stein = quader(38, 18, 13)
        setze(stein, i * 40 + versatz, 0, r * 15)
    if versatz == 0:
        versatz = 20
    else:
        versatz = 0
zeige()
