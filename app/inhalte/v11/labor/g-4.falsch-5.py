# Fehler: print steht in der Schleife
def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


richtung = input("v oder e: ")
text = input("Text: ")
schluessel = int(input("Schlüssel: "))
if richtung == "e":
    schluessel = -schluessel

neu = ""
for zeichen in text:
    if zeichen == " ":
        neu = neu + " "
    else:
        neu = neu + verschiebe(zeichen, schluessel)
    print(neu)
