from roboter import *

def seite(laenge):
    gemalt = 0
    for i in range(laenge):
        if frei():
            vor()
            male("blau")
            gemalt = gemalt + 1
    return gemalt

def laenge_von(nummer):
    return int((nummer + 1) / 2)

male("blau")
anzahl = 1
nummer = 1
offen = True
while offen:
    gemalt = seite(laenge_von(nummer))
    anzahl = anzahl + gemalt
    if gemalt == laenge_von(nummer):
        rechts()
        nummer = nummer + 1
    else:
        offen = False
sage(f"Ich habe {anzahl} Felder bemalt.")
