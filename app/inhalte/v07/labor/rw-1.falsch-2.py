from roboter import *

# Fehler: nur ein Stapel ist bedacht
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

while frei():
    vor()
umfahren()
while frei():
    vor()
