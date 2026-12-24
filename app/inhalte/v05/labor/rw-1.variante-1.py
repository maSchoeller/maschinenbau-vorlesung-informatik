from roboter import *

# Feld für Feld: Der Weg hat 16 Schritte, an acht davon ist eine Ecke.
gefunden = 0
for schritt in range(1, 17):
    vor()
    if paket_da():
        gefunden = gefunden + 1
    if schritt == 2 or schritt == 8 or schritt == 10:
        rechts()
    if schritt == 4 or schritt == 6 or schritt == 12 or schritt == 14:
        links()
print(f"Unterwegs lagen {gefunden} Pakete.")
