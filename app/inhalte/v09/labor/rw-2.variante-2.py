from roboter import *
import random

# faerbt auf dem Rueckweg, bei Treffer die naechste Farbe
def farbe(n):
    if n == 1:
        return "rot"
    if n == 2:
        return "blau"
    if n == 3:
        return "gelb"
    return "gruen"

fertig = False
while not fertig:
    while frei():
        vor()
    links()
    links()
    alt = random.randint(1, 4)
    male(farbe(alt))
    while frei():
        vor()
        neu = random.randint(1, 4)
        if neu == alt:
            neu = neu % 4 + 1
        male(farbe(neu))
        alt = neu
    if frei_links():
        links()
        vor()
        links()
    else:
        fertig = True
