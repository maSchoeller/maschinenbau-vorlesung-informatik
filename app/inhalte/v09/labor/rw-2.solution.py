from roboter import *
import random

def farbe(nummer):
    if nummer == 1:
        return "rot"
    elif nummer == 2:
        return "blau"
    elif nummer == 3:
        return "gelb"
    else:
        return "gruen"

def neue_farbe(alte):
    neu = farbe(random.randint(1, 4))
    while neu == alte:
        neu = farbe(random.randint(1, 4))
    return neu

def male_reihe():
    letzte = neue_farbe("")
    male(letzte)
    while frei():
        vor()
        letzte = neue_farbe(letzte)
        male(letzte)

def zum_anfang():
    links()
    links()
    while frei():
        vor()
    links()

male_reihe()
zum_anfang()
while frei():
    vor()
    links()
    male_reihe()
    zum_anfang()
