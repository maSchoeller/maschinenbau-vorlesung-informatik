from bauteil3d import *

reihen = int(input("Reihen: "))
spalten = int(input("Säulen je Reihe: "))

# Die erste Säule steht schon.
setze(zylinder(10, 60), 0, 0, 0)
zeige()
