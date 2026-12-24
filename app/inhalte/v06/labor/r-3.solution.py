from roboter import *

erste = "blau"
for reihe in range(4):
    farbe = erste
    male(farbe)
    while frei():
        vor()
        if farbe == "blau":
            farbe = "weiss"
        else:
            farbe = "blau"
        male(farbe)
    if erste == "blau":
        erste = "weiss"
    else:
        erste = "blau"
    links()
    links()
    while frei():
        vor()
    links()
    if frei():
        vor()
    links()
