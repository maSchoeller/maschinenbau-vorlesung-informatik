from roboter import *

# Fehler: die Zahl wächst auch auf dem Rückweg
def farbe(zahl):
    if zahl % 3 == 0:
        return "rot"
    elif zahl % 3 == 1:
        return "gelb"
    else:
        return "blau"

summe = 2
richtung = 1
male(farbe(summe))
weiter = True
while weiter:
    while frei():
        vor()
        summe = summe + 1
        male(farbe(summe))
    if richtung == 1:
        rechts()
    else:
        links()
    if frei():
        vor()
        summe = summe + 1
        male(farbe(summe))
        if richtung == 1:
            rechts()
        else:
            links()
        richtung = -richtung
    else:
        weiter = False
