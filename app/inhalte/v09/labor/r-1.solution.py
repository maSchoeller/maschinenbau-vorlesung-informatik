from roboter import *
import random

for i in range(200):
    male("blau")
    wurf = random.randint(1, 6)
    if wurf == 1:
        links()
    elif wurf == 2:
        rechts()
    elif frei():
        vor()
