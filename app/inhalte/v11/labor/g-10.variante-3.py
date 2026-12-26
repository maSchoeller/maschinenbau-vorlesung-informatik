def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


geheim = input("Geheimtext: ")
for s in range(25, 0, -1):
    klar = ""
    for zeichen in geheim:
        if zeichen == " ":
            klar = klar + " "
        else:
            klar = klar + verschiebe(zeichen, 26 - s)
    print("Schlüssel " + str(s) + ": " + klar)
    print()
