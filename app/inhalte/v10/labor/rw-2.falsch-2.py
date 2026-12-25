from roboter import *

# ein Feld zu weit
def zum_anfang():
    links()
    links()
    while frei():
        vor()
    links()

laenge = 0
while frei():
    vor()
    laenge = laenge + 1
zum_anfang()
while frei():
    vor()
    vor()
    links()
    for i in range(laenge):
        vor()
    zum_anfang()
