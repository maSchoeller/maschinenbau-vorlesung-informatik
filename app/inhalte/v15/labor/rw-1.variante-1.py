from roboter import *

temperaturen = [messen()]
while frei():
    vor()
    temperaturen.append(messen())

platz = 0
for i in range(len(temperaturen)):
    if temperaturen[i] > temperaturen[platz]:
        platz = i

rechts()
rechts()
for schritt in range(len(temperaturen) - 1 - platz):
    vor()
male("rot")
sage(f"{temperaturen[platz]}")
