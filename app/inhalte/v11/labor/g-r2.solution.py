from roboter import *

def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)

klar = ""
while frei():
    vor()
    klar = klar + verschiebe(lies(), -3)
print(klar)
