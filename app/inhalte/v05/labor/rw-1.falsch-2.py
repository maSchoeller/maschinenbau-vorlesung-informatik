from roboter import *

# Fehler: eine Strecke zu wenig, range(1, 8) läuft nur siebenmal
anzahl = 0
for strecke in range(1, 8):
    vor()
    if paket_da():
        anzahl = anzahl + 1
    vor()
    if paket_da():
        anzahl = anzahl + 1
    if strecke == 1 or strecke == 4 or strecke == 5 or strecke == 8:
        rechts()
    else:
        links()
print("Pakete:", anzahl)
