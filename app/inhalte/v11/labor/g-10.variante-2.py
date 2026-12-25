def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


def zurueck(text, schluessel):
    klar = ""
    for zeichen in text:
        if zeichen == " ":
            klar = klar + zeichen
        else:
            klar = klar + verschiebe(zeichen, 0 - schluessel)
    return klar

nachricht = input("Nachricht: ")
for schluessel in range(1, 26):
    print(zurueck(nachricht, schluessel), "(Schlüssel", schluessel, ")")
