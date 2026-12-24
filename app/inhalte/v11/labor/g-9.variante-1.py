def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


def schieb_an(wort, stelle):
    n = 0
    for w in wort:
        if n == stelle:
            return ord(w) - 65
        n += 1

t = input()
wort = input()
aus = ""
i = 0
for z in t:
    if z != " ":
        if schieb_an(wort, i) == None:
            i = 0
        z = verschiebe(z, schieb_an(wort, i))
        i += 1
    aus += z
print(aus)
