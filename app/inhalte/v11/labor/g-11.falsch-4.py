# Fehler: print steht in der Schleife
def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


text = input("Text: ")
schluessel = int(input("Schlüssel: "))

geheim = ""
for zeichen in text:
    if zeichen == " ":
        geheim = geheim + " "
    else:
        geheim = geheim + verschiebe(zeichen, schluessel)
    print(geheim)
