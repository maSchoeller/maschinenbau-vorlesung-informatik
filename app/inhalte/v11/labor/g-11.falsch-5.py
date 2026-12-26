# Fehler: jedes Zeichen einzeln ausgegeben
def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


text = input("Text: ")
schluessel = int(input("Schlüssel: "))

geheim = ""
for zeichen in text:
    if zeichen == " ":
        print(" ")
    else:
        print(verschiebe(zeichen, schluessel))
