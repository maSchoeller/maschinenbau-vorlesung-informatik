from roboter import *

# Fehler: jede Seite wird länger statt jede zweite
def seite(laenge):
    schritte = 0
    while schritte < laenge and frei():
        vor()
        male("blau")
        schritte = schritte + 1
    return schritte

male("blau")
felder = 1
laenge = 1
schritte = seite(laenge)
while schritte == laenge:
    felder = felder + schritte
    rechts()
    laenge = laenge + 1
    schritte = seite(laenge)
felder = felder + schritte
sage(felder)
