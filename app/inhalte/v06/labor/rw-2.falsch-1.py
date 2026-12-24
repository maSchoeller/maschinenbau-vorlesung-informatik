from roboter import *

# Fehler: vier Spalten abgezählt statt zur Wand gefragt
male("blau")
for hoehe in range(2, 5):
    vor()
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
