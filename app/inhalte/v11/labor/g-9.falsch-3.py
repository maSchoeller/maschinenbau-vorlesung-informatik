# Fehler: print steht in der Schleife
def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


text = input("Text: ")
wort = input("Schlüsselwort: ")

laenge = 0
for w in wort:
    laenge = laenge + 1

geheim = ""
stelle = 0
for zeichen in text:
    if zeichen == " ":
        geheim = geheim + " "
    else:
        nummer = 0
        for w in wort:
            if nummer == stelle % laenge:
                schluessel = ord(w) - 65
            nummer = nummer + 1
        geheim = geheim + verschiebe(zeichen, schluessel)
        stelle = stelle + 1
    print(geheim)
