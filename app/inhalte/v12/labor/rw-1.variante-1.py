from roboter import *

farben = ["", "", "", ""]

feld = 0
weiter = True
while weiter:
    schild = lies()
    if feld < 4:
        farben[feld] = schild
    else:
        for index in range(4):
            if schild == str(index):
                male(farben[index])
    feld = feld + 1
    if frei():
        vor()
    else:
        weiter = False
