def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


text = input("Text: ")
schluessel = int(input("Schlüssel: "))

# Zeichen für Zeichen.
# Leerzeichen bleiben stehen.
