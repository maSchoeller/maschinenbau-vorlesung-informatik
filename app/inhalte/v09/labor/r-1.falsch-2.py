from roboter import *
import random

# Fehler: dreht nur nach links
for i in range(200):
    male("blau")
    wurf = random.randint(1, 6)
    if wurf <= 2:
        links()
    elif frei():
        vor()
