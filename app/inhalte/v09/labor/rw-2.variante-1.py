from roboter import *
import random

def name(zahl):
    if zahl == 0:
        return "rot"
    if zahl == 1:
        return "blau"
    if zahl == 2:
        return "gelb"
    return "gruen"

weiter = True
while weiter:
    zahl = random.randint(0, 3)
    male(name(zahl))
    schritte = 0
    while frei():
        vor()
        schritte = schritte + 1
        zahl = (zahl + random.randint(1, 3)) % 4
        male(name(zahl))
    rechts()
    rechts()
    for i in range(schritte):
        vor()
    links()
    weiter = frei()
    if weiter:
        vor()
        links()
