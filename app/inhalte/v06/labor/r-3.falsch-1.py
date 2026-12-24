from roboter import *

# Fehler: jede Reihe beginnt gleich, es entstehen Streifen
for reihe in range(4):
    farbe = "blau"
    male(farbe)
    while frei():
        vor()
        if farbe == "blau":
            farbe = "weiss"
        else:
            farbe = "blau"
        male(farbe)
    links()
    links()
    while frei():
        vor()
    links()
    if frei():
        vor()
    links()
