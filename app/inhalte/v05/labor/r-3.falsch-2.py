from roboter import *

# Fehler: Zähler beginnt bei 1
felder = 1
while frei():
    vor()
    felder = felder + 1
print("Felder:", felder)
