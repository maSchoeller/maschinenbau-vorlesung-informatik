from roboter import *

temperaturen = []
temperaturen.append(messen())
while frei():
    vor()
    temperaturen.append(messen())

hoechste = max(temperaturen)
sage(hoechste)
links()
links()
while messen() < hoechste:
    vor()
male("rot")
