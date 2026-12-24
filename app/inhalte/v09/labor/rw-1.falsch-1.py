from roboter import *
import random

# zählt jede gewürfelte Linksdrehung, auch die vor einer Wand
zaehler = 0
felder = 0
while felder < 20:
    wurf = random.randint(1, 3)
    if wurf == 1:
        links()
        zaehler = zaehler + 1
    elif wurf == 2:
        rechts()
    if frei():
        vor()
        felder = felder + 1
    elif wurf == 1:
        rechts()
    elif wurf == 2:
        links()
sage(zaehler)
