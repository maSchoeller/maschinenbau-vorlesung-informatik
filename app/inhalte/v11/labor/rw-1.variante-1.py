from roboter import *

def fahre(felder):
    for i in range(felder):
        vor()

zusatz = 0
for zeichen in lies():
    if zeichen >= "2" and zeichen <= "9":
        zusatz = int(zeichen) - 1
    if zeichen == "V":
        fahre(1 + zusatz)
        zusatz = 0
    if zeichen == "L":
        links()
    if zeichen == "R":
        rechts()
    if zeichen == "N":
        nimm()
    if zeichen == "A":
        ablegen()
