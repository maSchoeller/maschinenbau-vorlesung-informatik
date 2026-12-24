from roboter import *

bestand = [0, 0, 0, 0, 0]
for gang in range(5):
    for i in range(5):
        vor()
        if paket_da():
            bestand[gang] = bestand[gang] + 1
    if gang == 0 or gang == 2:
        links()
        vor()
        vor()
        links()
    if gang == 1 or gang == 3:
        rechts()
        vor()
        vor()
        rechts()
print(bestand)

meiste = 0
for gang in range(5):
    if bestand[gang] > meiste:
        meiste = bestand[gang]

rechts()
for schritt in range(5):
    if bestand[4 - schritt] == meiste:
        male("rot")
    if schritt < 4:
        vor()
        vor()
