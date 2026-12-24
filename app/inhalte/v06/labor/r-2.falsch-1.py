from roboter import *

# Fehler: alles in einer Farbe
for reihe in range(3):
    male("rot")
    while frei():
        vor()
        male("rot")
    links()
    links()
    while frei():
        vor()
    links()
    if frei():
        vor()
    links()
