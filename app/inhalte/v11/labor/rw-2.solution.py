from roboter import *

erstes = True
schluessel = 0
for zeichen in lies():
    if erstes:
        schluessel = ord(zeichen) - ord("V")
        erstes = False
    nummer = ord(zeichen) - 65
    klar = chr((nummer - schluessel) % 26 + 65)
    if klar == "V":
        vor()
    elif klar == "L":
        links()
    elif klar == "R":
        rechts()
    elif klar == "N":
        nimm()
    elif klar == "A":
        ablegen()
