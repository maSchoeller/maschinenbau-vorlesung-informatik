from roboter import *

def an_den_rand():
    while frei():
        vor()

def reihe_zurueck():
    links()
    links()
    an_den_rand()
    links()

def an_den_start():
    links()
    links()
    an_den_rand()
    rechts()

def sammle():
    if messen() != 85.0:
        gute.append(messen())

def faerbe():
    if messen() == 85.0:
        male("grau")
    elif messen() > mittel:
        male("rot")
    else:
        male("blau")

gute = []
weiter = True
while weiter:
    sammle()
    while frei():
        vor()
        sammle()
    reihe_zurueck()
    weiter = frei()
    if weiter:
        vor()
        links()

mittel = sum(gute) / len(gute)
an_den_start()

weiter = True
while weiter:
    faerbe()
    while frei():
        vor()
        faerbe()
    reihe_zurueck()
    weiter = frei()
    if weiter:
        vor()
        links()
