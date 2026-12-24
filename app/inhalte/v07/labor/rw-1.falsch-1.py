from roboter import *

# Fehler: die Höhe ist abgezählt
def umfahren():
    links()
    vor()
    vor()
    vor()
    rechts()
    vor()
    vor()
    rechts()
    vor()
    vor()
    vor()
    links()

while not am_ziel():
    if frei():
        vor()
    else:
        umfahren()
