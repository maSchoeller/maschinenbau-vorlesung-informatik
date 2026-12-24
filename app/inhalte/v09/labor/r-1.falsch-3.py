from roboter import *
import random

# Fehler: einmal gewürfelt, nicht in jeder Runde
wurf = random.randint(1, 6)
for i in range(200):
    male("blau")
    if wurf == 1:
        links()
    elif wurf == 2:
        rechts()
    elif frei():
        vor()
