def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)

geheim = input()
for s in range(1, 26):
    k = ""
    for z in geheim:
        if z == " ":
            k = k + z
        else:
            k = k + verschiebe(z, -s)
    print(s, k)
