from roboter import *

erste = 0
for reihe in range(4):
    farbe = erste
    if farbe == 0:
        male("blau")
    else:
        male("weiss")
    while frei():
        vor()
        if farbe == 0:
            farbe = 1
            male("weiss")
        else:
            farbe = 0
            male("blau")
    if erste == 0:
        erste = 1
    else:
        erste = 0
    links()
    links()
    while frei():
        vor()
    links()
    if frei():
        vor()
    links()
