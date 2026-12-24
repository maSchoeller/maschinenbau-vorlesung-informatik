from roboter import *
import random

def schritt(zahl):
    if zahl == 1:
        links()
    elif zahl == 2:
        rechts()
    else:
        if frei():
            vor()
            male("gelb")

male("gelb")
for runde in range(1, 201):
    schritt(random.randint(1, 4))
