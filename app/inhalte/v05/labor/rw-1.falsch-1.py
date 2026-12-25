from roboter import *

# Fehler: nur an den Ecken nachgesehen
anzahl = 0
for strecke in range(1, 9):
    vor()
    vor()
    if paket_da():
        anzahl = anzahl + 1
    if strecke == 1 or strecke == 4 or strecke == 5 or strecke == 8:
        rechts()
    else:
        links()
print("Pakete:", anzahl)
