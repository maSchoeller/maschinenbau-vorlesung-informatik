def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65 + schluessel
    if nummer > 25:
        nummer = nummer - 26
    if nummer < 0:
        nummer = nummer + 26
    return chr(nummer + 65)


wort = input()
k = int(input())
ergebnis = ""
for z in wort:
    if z != " ":
        z = verschiebe(z, k)
    ergebnis = ergebnis + z
print("Geheimtext:", ergebnis)
