from bauteil3d import *
karte = [[1,1,2,3,2,1],[1,2,4,5,3,1],[2,4,7,8,4,2],[1,3,5,6,3,1],[1,1,2,3,1,1]]
for z in range(len(karte)):
    for s in range(len(karte[z])):
        setze(quader(20, 20, 10 * karte[z][s]), 20 * s, -20 * z, 0)
zeige()
