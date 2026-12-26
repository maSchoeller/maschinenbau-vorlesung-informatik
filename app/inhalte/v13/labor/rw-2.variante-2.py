from roboter import *

# Liste mit der Vorlage-Schleife, beim Umdrehen zweimal rechts
weg = []
while not paket_da():
    s = lies()
    weg.append(s)
    vor()
    if s == "links":
        links()
    if s == "rechts":
        rechts()
nimm()
rechts()
rechts()
for i in range(len(weg)):
    schild = weg[len(weg) - 1 - i]
    if schild == "links":
        rechts()
    if schild == "rechts":
        links()
    vor()
