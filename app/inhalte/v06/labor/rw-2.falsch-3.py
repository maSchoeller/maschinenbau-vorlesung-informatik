from roboter import *

# Fehler: ab der zweiten Spalte ein Feld zu hoch
male("blau")
hoehe = 1
while frei():
    vor()
    hoehe = hoehe + 1
    links()
    male("blau")
    for schritt in range(0, hoehe):
        if frei():
            vor()
            male("blau")
    links()
    links()
    while frei():
        vor()
    links()
