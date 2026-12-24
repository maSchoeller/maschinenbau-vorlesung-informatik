from roboter import *

# Fehler: Ausgabe im Rumpf
anzahl = 0
for i in range(9):
    vor()
    if paket_da():
        anzahl = anzahl + 1
    print("Pakete:", anzahl)
