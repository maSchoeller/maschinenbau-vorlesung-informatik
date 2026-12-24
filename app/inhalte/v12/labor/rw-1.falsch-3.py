from roboter import *

# fährt vor dem ersten Lesen los, die Liste ist um einen Platz verschoben
farben = ["", "", "", ""]
for i in range(4):
    vor()
    farben[i] = lies()

def male_nach_schild():
    nummer = lies()
    if nummer != "":
        male(farben[int(nummer)])

male_nach_schild()
while frei():
    vor()
    male_nach_schild()
