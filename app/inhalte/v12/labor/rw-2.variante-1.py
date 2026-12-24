from roboter import *

def fahre(felder):
    for i in range(felder):
        vor()

bestand = [0, 0, 0, 0, 0]
links()
for gang in range(5):
    rechts()
    for i in range(5):
        vor()
        if paket_da():
            bestand[gang] = bestand[gang] + 1
    links()
    links()
    fahre(5)
    rechts()
    if gang < 4:
        fahre(2)
print(bestand)

# Zurück an den Anfang und unten entlang.
links()
links()
fahre(8)
links()
fahre(5)
links()
for gang in range(5):
    am_meisten = True
    for anderer in range(5):
        if bestand[anderer] > bestand[gang]:
            am_meisten = False
    if am_meisten:
        male("rot")
    if gang < 4:
        fahre(2)
