def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


def ganzer_text(text, k):
    neu = ""
    for z in text:
        if z == " ":
            neu += z
        else:
            neu += verschiebe(z, k)
    return neu

wahl = input()
satz = input()
k = int(input())
if wahl == "v":
    print("Ergebnis:", ganzer_text(satz, k))
else:
    print("Ergebnis:", ganzer_text(satz, -k))
