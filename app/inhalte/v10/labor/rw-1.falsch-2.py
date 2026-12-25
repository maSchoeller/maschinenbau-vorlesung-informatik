from roboter import *

# die falsche Hand
while not am_ziel():
    if frei_links():
        links()
        vor()
    elif frei():
        vor()
    else:
        rechts()
