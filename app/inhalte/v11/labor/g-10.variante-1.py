def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


text = input()
k = 1
while k <= 25:
    klar = ""
    for z in text:
        if z != " ":
            z = verschiebe(z, 26 - k)
        klar = klar + z
    print(f"Schlüssel {k}: {klar}")
    k = k + 1
