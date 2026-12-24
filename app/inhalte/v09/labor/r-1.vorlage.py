from roboter import *
import random

for i in range(200):
    male("blau")
    if frei():
        vor()
    else:
        rechts()
