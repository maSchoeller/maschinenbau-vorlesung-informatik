from roboter import *
import random

# nur der Anfang jeder Reihe ist zufällig, danach geht es reihum
def farbe(nummer):
    if nummer == 0:
        return "rot"
    elif nummer == 1:
        return "blau"
    elif nummer == 2:
        return "gelb"
    else:
        return "gruen"

weiter = True
while weiter:
    nummer = random.randint(0, 3)
    male(farbe(nummer))
    while frei():
        vor()
        nummer = (nummer + 1) % 4
        male(farbe(nummer))
    links()
    links()
    while frei():
        vor()
    links()
    weiter = frei()
    if weiter:
        vor()
        links()
