from roboter import *

# Fehler: einfach immer abwechseln, passt nur bei ungerader Breite
farbe = "blau"
for reihe in range(4):
    male(farbe)
    if farbe == "blau":
        farbe = "weiss"
    else:
        farbe = "blau"
    while frei():
        vor()
        male(farbe)
        if farbe == "blau":
            farbe = "weiss"
        else:
            farbe = "blau"
    links()
    links()
    while frei():
        vor()
    links()
    if frei():
        vor()
    links()
