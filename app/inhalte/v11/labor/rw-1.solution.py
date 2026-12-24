from roboter import *

plan = lies()
anzahl = 1
for zeichen in plan:
    if zeichen == "V":
        for i in range(anzahl):
            vor()
        anzahl = 1
    elif zeichen == "L":
        links()
    elif zeichen == "R":
        rechts()
    elif zeichen == "N":
        nimm()
    elif zeichen == "A":
        ablegen()
    else:
        anzahl = int(zeichen)
