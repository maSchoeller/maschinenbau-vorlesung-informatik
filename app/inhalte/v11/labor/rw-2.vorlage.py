from roboter import *

def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)

# Der Fahrplan vom Schild:
geheim = lies()
