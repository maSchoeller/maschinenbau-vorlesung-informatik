from roboter import *

farben = ["", "", "", ""]

def male_nach_schild():
    nummer = lies()
    if nummer != "":
        male(farben[int(nummer)])

farben[0] = lies()
vor()
farben[1] = lies()
vor()
farben[2] = lies()
vor()
farben[3] = lies()
vor()

male_nach_schild()
while frei():
    vor()
    male_nach_schild()
