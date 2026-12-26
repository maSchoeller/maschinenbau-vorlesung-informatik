from bauteil3d import *

def bein(x, y):
    hoehe = 70
    setze(zylinder(8, hoehe), x, y, 0)

def paar(x):
    bein(x, 0)
    bein(x, 60)

paar(120)
paar(0)
setze(quader(140, 80, 6), 60, 30, 70)
zeige()
