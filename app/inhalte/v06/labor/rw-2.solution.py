from roboter import *

male("blau")
hoehe = 1
while frei():
    vor()
    hoehe = hoehe + 1
    links()
    male("blau")
    for schritt in range(1, hoehe):
        vor()
        male("blau")
    links()
    links()
    for schritt in range(1, hoehe):
        vor()
    links()
