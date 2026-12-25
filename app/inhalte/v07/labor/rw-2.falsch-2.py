from roboter import *

# Fehler: das Startfeld wird nicht mitgezählt
def seite(laenge):
    schritte = 0
    while schritte < laenge and frei():
        vor()
        male("blau")
        schritte = schritte + 1
    return schritte

male("blau")
felder = 0
laenge = 1
fertig = False
while not fertig:
    for i in range(2):
        if not fertig:
            schritte = seite(laenge)
            felder = felder + schritte
            if schritte < laenge:
                fertig = True
            else:
                rechts()
    laenge = laenge + 1
sage(felder)
