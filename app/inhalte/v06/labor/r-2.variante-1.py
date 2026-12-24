from roboter import *

# drei senkrechte Streifen
for spalte in range(6):
    if spalte < 2:
        farbe = "blau"
    elif spalte < 4:
        farbe = "gelb"
    else:
        farbe = "rot"
    male(farbe)
    rechts()
    for schritt in range(2):
        vor()
        male(farbe)
    links()
    links()
    vor()
    vor()
    rechts()
    if frei():
        vor()
