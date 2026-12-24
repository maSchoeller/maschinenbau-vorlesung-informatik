from roboter import *

def zum_anfang():
    links()
    links()
    while frei():
        vor()
    links()

# Im leeren Gang oben messen, wie lang ein Gang ist
laenge = 0
while frei():
    vor()
    laenge = laenge + 1
zum_anfang()

while frei():
    vor()
    vor()
    links()
    for i in range(laenge - 1):
        vor()
    zum_anfang()
