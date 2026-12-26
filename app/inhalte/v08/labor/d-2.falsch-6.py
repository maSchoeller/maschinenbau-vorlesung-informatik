from bauteil3d import *

# Fehler: versetzte Reihen fest eingetragen, passt nur bis 6 Reihen
reihen = int(input("Wie viele Reihen? "))
for r in range(reihen):
    versatz = 0
    if r == 1 or r == 3 or r == 5:
        versatz = 20
    for i in range(6):
        setze(quader(38, 18, 13), versatz + 40 * i, 0, 15 * r)
zeige()
