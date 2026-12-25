from roboter import *

# Erst die Spalten zählen, dann von rechts nach links mit fallender Höhe malen.
breite = 1
while frei():
    vor()
    breite = breite + 1
links()
for hoehe in range(breite, 0, -1):
    male("gelb")
    for schritt in range(1, hoehe):
        vor()
        male("gelb")
    links()
    links()
    for schritt in range(1, hoehe):
        vor()
    if hoehe > 1:
        rechts()
        vor()
        rechts()
