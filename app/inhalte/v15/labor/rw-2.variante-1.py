from roboter import *

def fahre_reihe(aufgabe, mittel):
    summe = 0
    fertig = False
    while not fertig:
        t = messen()
        if aufgabe == "messen":
            if t < 80:
                summe = summe + t
        elif t > 80:
            male("grau")
        elif t > mittel:
            male("rot")
        else:
            male("blau")
        if frei():
            vor()
        else:
            fertig = True
    links()
    links()
    while frei():
        vor()
    return summe

def zaehle_gute():
    anzahl = 0
    if messen() < 80:
        anzahl = 1
    while frei():
        vor()
        if messen() < 80:
            anzahl = anzahl + 1
    links()
    links()
    while frei():
        vor()
    links()
    links()
    return anzahl

summe = 0
anzahl = 0
reihen = 1
anzahl = anzahl + zaehle_gute()
summe = summe + fahre_reihe("messen", 0)
while frei_links():
    links()
    vor()
    links()
    reihen = reihen + 1
    anzahl = anzahl + zaehle_gute()
    summe = summe + fahre_reihe("messen", 0)

rechts()
rechts()
mittel = summe / anzahl
for r in range(reihen):
    fahre_reihe("male", mittel)
    if frei_rechts():
        rechts()
        vor()
        rechts()
