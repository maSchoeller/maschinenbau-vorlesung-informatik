from roboter import *
import random

# würfelt erst, wenn es vorn nicht weitergeht
zaehler = 0
for i in range(20):
    if not frei():
        wurf = random.randint(1, 2)
        if wurf == 1 and frei_links():
            links()
            zaehler = zaehler + 1
        elif frei_rechts():
            rechts()
        else:
            links()
            zaehler = zaehler + 1
    vor()
sage(zaehler)
