from roboter import *

while not am_ziel():
    if frei_rechts():
        rechts()
        vor()
    elif frei():
        vor()
    else:
        links()
