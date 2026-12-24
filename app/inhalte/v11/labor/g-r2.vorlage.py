from roboter import *

def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)

# Die Schilder: Schlüssel 3.
