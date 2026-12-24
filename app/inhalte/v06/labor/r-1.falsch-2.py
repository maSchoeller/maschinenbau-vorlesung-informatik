from roboter import *

# Fehler: das erste Feld jeder Reihe bleibt leer
for reihe in range(3):
    while frei():
        vor()
        male("blau")
    links()
    links()
    while frei():
        vor()
    links()
    if frei():
        vor()
    links()
