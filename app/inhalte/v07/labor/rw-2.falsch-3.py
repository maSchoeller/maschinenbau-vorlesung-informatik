from roboter import *

# Fehler: die Funktion seite(laenge) fehlt
male("blau")
felder = 1
laenge = 1
fertig = False
while not fertig:
    for i in range(2):
        schritte = 0
        while not fertig and schritte < laenge:
            if frei():
                vor()
                male("blau")
                felder = felder + 1
                schritte = schritte + 1
            else:
                fertig = True
        rechts()
    laenge = laenge + 1
sage(felder)
