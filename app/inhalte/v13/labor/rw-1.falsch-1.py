from roboter import *

# Fehler: bei Gleichstand gewinnt der letzte Gang
def zaehle_gang():
    anzahl = 0
    links()
    while frei():
        vor()
        if paket_da():
            anzahl = anzahl + 1
    links()
    links()
    while frei():
        vor()
    links()
    return anzahl

anzahlen = []
anzahlen.append(zaehle_gang())
while frei():
    vor()
    vor()
    anzahlen.append(zaehle_gang())

groesste = 0
platz = 0
nummer = 0
for anzahl in anzahlen:
    if anzahl >= groesste:
        groesste = anzahl
        platz = nummer
    nummer = nummer + 1

links()
links()
for schritt in range(2 * (len(anzahlen) - 1 - platz)):
    vor()
