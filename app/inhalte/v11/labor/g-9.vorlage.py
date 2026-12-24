def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


text = input("Text: ")
wort = input("Schlüsselwort: ")

# A schiebt 0, B 1, C 2 ...
