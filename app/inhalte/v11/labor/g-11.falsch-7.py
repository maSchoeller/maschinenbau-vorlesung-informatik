# Fehler: Grenze eins daneben, aus Y mit 1 wird kein Z
def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65 + schluessel
    if nummer >= 25:
        nummer = nummer - 26
    elif nummer < 0:
        nummer = nummer + 26
    return chr(nummer + 65)


text = input("Text: ")
schluessel = int(input("Schlüssel: "))

geheim = ""
for zeichen in text:
    if zeichen == " ":
        geheim = geheim + " "
    else:
        geheim = geheim + verschiebe(zeichen, schluessel)
print(geheim)
