def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


def entschluessele(text, k):
    neu = ""
    for z in text:
        if z == " ":
            neu += " "
        else:
            neu += verschiebe(z, -k)
    return neu

def zaehle_e(text):
    n = 0
    for z in text:
        if z == "E":
            n += 1
    return n

g = input()
bester = 1
for k in range(2, 26):
    if zaehle_e(entschluessele(g, k)) > zaehle_e(entschluessele(g, bester)):
        bester = k
print(bester, "->", entschluessele(g, bester))
