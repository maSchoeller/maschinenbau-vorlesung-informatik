from roboter import *

# Fehler: bei Gleichstand wird nur der erste hoechste Balken rot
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
rot_fertig = False
for i in range(len(werte)):
    if werte[i] == hoechster and not rot_fertig:
        male_balken(werte[i], "rot")
        rot_fertig = True
    else:
        male_balken(werte[i], "blau")
    if frei():
        vor()
