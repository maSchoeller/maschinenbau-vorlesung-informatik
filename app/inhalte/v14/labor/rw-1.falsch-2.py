from roboter import *

# Fehler: die Reihe mit den Schildern mitgezaehlt, jeder Balken beginnt ein Feld zu tief
def male_balken(hoehe, farbe):
    links()
    for schritt in range(hoehe):
        male(farbe)
        vor()
    links()
    links()
    for schritt in range(hoehe):
        vor()
    links()

werte = []
werte.append(int(lies()))
while frei():
    vor()
    werte.append(int(lies()))

links()
links()
while frei():
    vor()
links()
links()

hoechster = max(werte)
for wert in werte:
    if wert == hoechster:
        male_balken(wert, "rot")
    else:
        male_balken(wert, "blau")
    if frei():
        vor()
