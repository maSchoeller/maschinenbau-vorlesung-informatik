from roboter import *

# Fehler: nur zwei Reihen
for reihe in range(2):
    if reihe == 1:
        farbe = "weiss"
    else:
        farbe = "rot"
    male(farbe)
    while frei():
        vor()
        male(farbe)
    links()
    links()
    while frei():
        vor()
    links()
    if frei():
        vor()
    links()
