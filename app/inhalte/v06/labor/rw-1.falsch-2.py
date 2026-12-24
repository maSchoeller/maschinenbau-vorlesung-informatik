from roboter import *

# Fehler: das letzte Feld jeder Reihe bleibt, wie es ist
for reihe in range(1, 5):
    for schritt in range(1, 6):
        if bodenfarbe() == "grau":
            male("weiss")
        else:
            male("grau")
        vor()
    if reihe == 1 or reihe == 3:
        rechts()
        vor()
        rechts()
    if reihe == 2:
        links()
        vor()
        links()
