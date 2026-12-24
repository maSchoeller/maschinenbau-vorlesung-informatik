def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)

art = input()
text = input()
s = int(input())
a = ""
b = ""
for z in text:
    if z == " ":
        a = a + z
        b = b + z
    else:
        a = a + verschiebe(z, s)
        b = b + verschiebe(z, -s)
print(a)
print(b)
