from roboter import *

# Fehler: die Liste von vorn gelesen
weg = []
while not paket_da():
    schild = lies()
    vor()
    if schild == "links":
        links()
    elif schild == "rechts":
        rechts()
    weg.append(schild)
nimm()

links()
links()
for schild in weg:
    if schild == "links":
        rechts()
    elif schild == "rechts":
        links()
    vor()
