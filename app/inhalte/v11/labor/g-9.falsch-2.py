def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


text = input()
wort = input()
geheim = ""
for zeichen in text:
    if zeichen == " ":
        geheim = geheim + " "
    else:
        for w in wort:
            zeichen = verschiebe(zeichen, ord(w) - 65)
        geheim = geheim + zeichen
print(geheim)
