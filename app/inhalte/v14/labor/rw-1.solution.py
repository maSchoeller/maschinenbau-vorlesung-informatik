from roboter import *

def male_balken(hoehe, farbe):
    links()
    for schritt in range(hoehe):
        vor()
        male(farbe)
    links()
    links()
    for schritt in range(hoehe):
        vor()
    links()

werte = []
werte.append(int(lies()))
while frei():
    vor()
    werte.append(int(lies()))

links()
links()
while frei():
    vor()
links()
links()

hoechster = max(werte)
for i in range(len(werte)):
    if werte[i] == hoechster:
        male_balken(werte[i], "rot")
    else:
        male_balken(werte[i], "blau")
    if frei():
        vor()
