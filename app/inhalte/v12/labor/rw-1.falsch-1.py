from roboter import *

# das letzte Feld fehlt
farben = ["", "", "", ""]
for i in range(4):
    farben[i] = lies()
    vor()

while frei():
    nummer = lies()
    if nummer != "":
        male(farben[int(nummer)])
    vor()
