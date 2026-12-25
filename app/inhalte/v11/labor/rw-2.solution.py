from roboter import *

def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)

erstes = True
schluessel = 0
for zeichen in lies():
    if erstes:
        schluessel = ord(zeichen) - ord("V")
        erstes = False
    klar = verschiebe(zeichen, -schluessel)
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
