from roboter import *

# geradeaus zuerst
while not am_ziel():
    if frei():
        vor()
    elif frei_rechts():
        rechts()
    else:
        links()
