# Fehler: der Text beginnt in jeder Runde leer
def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


text = input("Text: ")
schluessel = int(input("Schlüssel: "))

for zeichen in text:
    geheim = ""
    if zeichen == " ":
        geheim = geheim + " "
    else:
        geheim = geheim + verschiebe(zeichen, schluessel)
print(geheim)
