# Fehler: ein Schlüssel zu viel, 26
def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


geheim = input("Geheimtext: ")
for s in range(1, 27):
    klar = ""
    for zeichen in geheim:
        if zeichen == " ":
            klar = klar + " "
        else:
            klar = klar + verschiebe(zeichen, -s)
    print(s, klar)
