from bauteil3d import *
# Fehler: der erste Turm steht schon bei x = 20

name = input("Dein Name in Großbuchstaben: ")
x = 20
for zeichen in name:
    if zeichen != " ":
        nummer = ord(zeichen) - 64
        setze(quader(16, 16, 4 * nummer), x, 0, 0)
        print(zeichen, nummer)
    x = x + 20
zeige()
