from roboter import *

# richtig gefahren, aber jede Strecke einzeln ausgeschrieben: zu lang
anzahl = 0
for welle in range(1, 3):
    vor()
    if paket_da():
        anzahl = anzahl + 1
    vor()
    if paket_da():
        anzahl = anzahl + 1
    rechts()
    vor()
    if paket_da():
        anzahl = anzahl + 1
    vor()
    if paket_da():
        anzahl = anzahl + 1
    links()
    vor()
    if paket_da():
        anzahl = anzahl + 1
    vor()
    if paket_da():
        anzahl = anzahl + 1
    links()
    vor()
    if paket_da():
        anzahl = anzahl + 1
    vor()
    if paket_da():
        anzahl = anzahl + 1
    rechts()
print("Pakete:", anzahl)
