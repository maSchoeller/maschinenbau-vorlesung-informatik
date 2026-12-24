from roboter import *

# Fehler: ein Schritt zu wenig
anzahl = 0
for i in range(1, 9):
    vor()
    if paket_da():
        anzahl = anzahl + 1
print("Pakete:", anzahl)
