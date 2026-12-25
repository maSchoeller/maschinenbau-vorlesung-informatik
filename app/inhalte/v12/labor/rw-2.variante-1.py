from roboter import *

bestellung = [0, 0, 0]

def bis_zum_gang(gang):
    offen = 0
    while offen < gang:
        vor()
        if frei_rechts():
            offen = offen + 1

def zurueck():
    links()
    links()
    while frei():
        vor()
    links()

def bringe(gang):
    while not paket_da():
        vor()
    nimm()
    links()
    links()
    bis_zum_gang(gang)
    rechts()
    while frei():
        vor()
    while paket_da():
        links()
        links()
        vor()
        links()
        links()
    ablegen()
    zurueck()

vor()
bestellung[0] = int(lies())
vor()
vor()
bestellung[1] = int(lies())
vor()
vor()
bestellung[2] = int(lies())
links()
links()
rest = bestellung[2]
while rest > 0:
    bringe(3)
    rest = rest - 1
for i in range(bestellung[1]):
    bringe(2)
for i in range(bestellung[0]):
    bringe(1)
print("Bestellung:", bestellung)
