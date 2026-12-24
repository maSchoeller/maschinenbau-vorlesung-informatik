from roboter import *

for reihe in range(1, 5):
    for feld in range(1, 7):
        if bodenfarbe() == "grau":
            male("weiss")
        else:
            male("grau")
        if feld < 6:
            vor()
    if reihe == 1 or reihe == 3:
        rechts()
        vor()
        rechts()
    if reihe == 2:
        links()
        vor()
        links()
