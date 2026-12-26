from roboter import *

hoechste = 0
if messen() > hoechste:
    hoechste = messen()
while frei():
    vor()
    if messen() > hoechste:
        hoechste = messen()
links()
links()
while messen() < hoechste:
    vor()
male("rot")
sage(hoechste)
