from roboter import *

def farbe(zahl):
    rest = zahl % 3
    if rest == 1:
        return "gelb"
    if rest == 2:
        return "blau"
    return "rot"

def reihe_malen(reihe):
    spalte = 1
    male(farbe(spalte + reihe))
    while frei():
        vor()
        spalte = spalte + 1
        male(farbe(spalte + reihe))
    links()
    links()
    while frei():
        vor()
    links()

reihe = 1
reihe_malen(reihe)
while frei():
    vor()
    links()
    reihe = reihe + 1
    reihe_malen(reihe)
