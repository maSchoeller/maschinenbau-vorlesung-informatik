from roboter import *

farben = ["", "", "", ""]

def male_nach_schild():
    nummer = lies()
    if nummer != "":
        male(farben[int(nummer)])

for i in range(4):
    farben[i] = lies()
    vor()

male_nach_schild()
while frei():
    vor()
    male_nach_schild()
