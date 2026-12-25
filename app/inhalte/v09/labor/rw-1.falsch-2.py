from roboter import *
import random

# dreht vor einer Wand nicht zurück, so fährt er auch rückwärts
zaehler = 0
felder = 0
while felder < 20:
    wurf = random.randint(1, 3)
    if wurf == 1:
        links()
    elif wurf == 2:
        rechts()
    if frei():
        vor()
        felder = felder + 1
        if wurf == 1:
            zaehler = zaehler + 1
sage(zaehler)
