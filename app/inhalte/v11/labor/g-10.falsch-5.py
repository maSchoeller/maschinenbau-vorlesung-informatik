# Fehler: klar wird nicht für jeden Schlüssel neu begonnen
def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


geheim = input()
klar = ""
for s in range(1, 26):
    for zeichen in geheim:
        if zeichen == " ":
            klar = klar + " "
        else:
            klar = klar + verschiebe(zeichen, -s)
    print(s, klar)
