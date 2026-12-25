from roboter import *
import random

zaehler = 0
felder = 0
while felder < 20:
    wurf = random.randint(1, 6)
    if wurf == 1:
        links()
    elif wurf == 2:
        rechts()
    if frei():
        vor()
        felder = felder + 1
        if wurf == 1:
            zaehler = zaehler + 1
    elif wurf == 1:
        rechts()
    elif wurf == 2:
        links()
sage(zaehler)
