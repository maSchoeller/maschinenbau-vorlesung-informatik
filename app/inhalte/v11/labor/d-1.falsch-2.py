from bauteil3d import *
# Fehler: x wächst beim Leerzeichen nicht mit

name = input("Dein Name in Großbuchstaben: ")
x = 0
for zeichen in name:
    if zeichen != " ":
        nummer = ord(zeichen) - 64
        setze(quader(16, 16, 4 * nummer), x, 0, 0)
        print(zeichen, nummer)
        x = x + 20
zeige()
