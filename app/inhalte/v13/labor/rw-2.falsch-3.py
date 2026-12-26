from roboter import *

# Fehler: das Paket nicht genommen
weg = []
while not paket_da():
    schild = lies()
    vor()
    if schild == "links":
        links()
    elif schild == "rechts":
        rechts()
    weg.append(schild)

links()
links()
for i in range(len(weg)):
    schild = weg[len(weg) - 1 - i]
    if schild == "links":
        rechts()
    elif schild == "rechts":
        links()
    vor()
