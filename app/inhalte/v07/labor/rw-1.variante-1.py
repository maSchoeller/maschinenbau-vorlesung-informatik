from roboter import *

def hinauf():
    links()
    vor()
    rechts()
    while not frei():
        links()
        vor()
        rechts()

def hinunter():
    rechts()
    while frei():
        vor()
    links()

while not am_ziel():
    if not frei():
        hinauf()
        vor()
        vor()
        hinunter()
    else:
        vor()
