def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


wort = input()
k = int(input())
ergebnis = ""
for z in wort:
    if z != " ":
        z = verschiebe(z, k)
    ergebnis += z
print("Geheimtext:", ergebnis)
