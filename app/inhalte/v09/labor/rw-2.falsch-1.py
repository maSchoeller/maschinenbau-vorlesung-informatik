from roboter import *
import random

# würfelt nur einmal neu, die zweite Zahl kann wieder dieselbe sein
def farbe(nummer):
    if nummer == 1:
        return "rot"
    elif nummer == 2:
        return "blau"
    elif nummer == 3:
        return "gelb"
    else:
        return "gruen"

def male_feld(alte):
    neu = farbe(random.randint(1, 4))
    if neu == alte:
        neu = farbe(random.randint(1, 4))
    male(neu)
    return neu

weiter = True
while weiter:
    letzte = male_feld("")
    while frei():
        vor()
        letzte = male_feld(letzte)
    links()
    links()
    while frei():
        vor()
    links()
    weiter = frei()
    if weiter:
        vor()
        links()
