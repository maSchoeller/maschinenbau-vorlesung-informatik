from roboter import *

# Fehler: die Spalte an der Wand wird nicht mehr gemalt
hoehe = 1
while frei():
    links()
    male("blau")
    for schritt in range(1, hoehe):
        vor()
        male("blau")
    links()
    links()
    for schritt in range(1, hoehe):
        vor()
    links()
    vor()
    hoehe = hoehe + 1
