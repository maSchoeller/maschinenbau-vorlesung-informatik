from roboter import *
import random

# Fehler: fährt, ohne vorher nachzusehen
for i in range(200):
    male("blau")
    wurf = random.randint(1, 6)
    if wurf == 1:
        links()
    elif wurf == 2:
        rechts()
    else:
        vor()
