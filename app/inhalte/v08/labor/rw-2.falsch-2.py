from roboter import *

# Fehler: die Größe des ersten Lagers ist abgezählt
def farbe(zahl):
    if zahl % 3 == 0:
        return "rot"
    elif zahl % 3 == 1:
        return "gelb"
    else:
        return "blau"

for reihe in range(1, 5):
    male(farbe(1 + reihe))
    for spalte in range(2, 7):
        vor()
        male(farbe(spalte + reihe))
    links()
    links()
    for i in range(5):
        vor()
    links()
    if reihe < 4:
        vor()
        links()
