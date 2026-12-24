from roboter import *

# Fehler: Schritte abgezählt, passt nur in die breite Halle
for reihe in range(3):
    male("blau")
    for schritt in range(7):
        vor()
        male("blau")
    links()
    links()
    for schritt in range(7):
        vor()
    links()
    if frei():
        vor()
    links()
