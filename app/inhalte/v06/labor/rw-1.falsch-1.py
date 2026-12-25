from roboter import *

# Fehler: zwei einzelne if, das zweite färbt das frisch geweißte Feld wieder grau
for reihe in range(1, 5):
    for feld in range(1, 7):
        if bodenfarbe() == "grau":
            male("weiss")
        if bodenfarbe() != "grau":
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
