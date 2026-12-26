from roboter import *

temperaturen = []
temperaturen.append(messen())
while frei():
    vor()
    temperaturen.append(messen())

hoechste = max(temperaturen)
links()
links()
while messen() < hoechste:
    vor()
male("rot")
sage(hoechste)
