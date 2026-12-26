from roboter import *

# legt das Paket am Startfeld ab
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
for i in range(len(weg)):
    schild = weg[len(weg) - 1 - i]
    if schild == "links":
        rechts()
    elif schild == "rechts":
        links()
    vor()

ablegen()
