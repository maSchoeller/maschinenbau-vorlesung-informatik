from roboter import *

breite = 1
while frei():
    vor()
    breite = breite + 1
rechts()
rechts()
while frei():
    vor()
links()
while frei():
    vor()
    vor()
    links()
    spalte = 1
    while spalte < breite - 1 and not container_da():
        vor()
        spalte = spalte + 1
    while spalte < breite - 1:
        vor()
        spalte = spalte + 1
    rechts()
    rechts()
    for i in range(spalte - 1):
        vor()
    links()
