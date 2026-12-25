from roboter import *

def umfahren():
    links()
    hoehe = 0
    while not frei_rechts():
        vor()
        hoehe = hoehe + 1
    rechts()
    vor()
    vor()
    rechts()
    for i in range(hoehe):
        vor()
    links()

while not am_ziel():
    if frei():
        vor()
    else:
        umfahren()
