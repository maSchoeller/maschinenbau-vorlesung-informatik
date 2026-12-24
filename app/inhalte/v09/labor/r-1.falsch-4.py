# Fehler: nur einmal gewürfelt, vor der Schleife
from roboter import *
import random

wurf = random.randint(1, 6)
for i in range(200):
    male("blau")
    if wurf == 1:
        links()
    elif wurf == 2:
        rechts()
    elif frei():
        vor()
