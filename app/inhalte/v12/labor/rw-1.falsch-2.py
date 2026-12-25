from roboter import *

# die Farben aus dem ersten Lager fest eingetragen
farben = ["blau", "gelb", "rot", "gruen"]
for i in range(4):
    vor()

def male_nach_schild():
    nummer = lies()
    if nummer != "":
        male(farben[int(nummer)])

male_nach_schild()
while frei():
    vor()
    male_nach_schild()
