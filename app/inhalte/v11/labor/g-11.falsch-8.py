# Fehler: verschiebe bleibt leer, gerechnet wird in der Schleife
def verschiebe(zeichen, schluessel):
    return zeichen


text = input("Text: ")
schluessel = int(input("Schlüssel: "))

geheim = ""
for zeichen in text:
    if zeichen == " ":
        geheim = geheim + " "
    else:
        geheim = geheim + chr((ord(zeichen) - 65 + schluessel) % 26 + 65)
print(geheim)
