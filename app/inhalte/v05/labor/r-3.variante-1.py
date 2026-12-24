from roboter import *

schritte = 0
while frei() == True:
    vor()
    schritte = schritte + 1
print(f"Er ist {schritte} Felder gefahren.")
