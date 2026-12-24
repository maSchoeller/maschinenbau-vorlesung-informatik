from roboter import *

def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)

geheim = ""
while frei():
    vor()
    geheim += lies()

klar = ""
for zeichen in geheim:
    klar += verschiebe(zeichen, -3)
print("Klartext:", klar)
