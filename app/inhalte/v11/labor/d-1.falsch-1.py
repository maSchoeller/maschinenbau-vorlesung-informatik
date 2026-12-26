from bauteil3d import *
# Fehler: A bekommt die Nummer 0

name = input("Dein Name in Großbuchstaben: ")
x = 0
for zeichen in name:
    if zeichen != " ":
        nummer = ord(zeichen) - 65
        setze(quader(16, 16, 4 * nummer), x, 0, 0)
        print(zeichen, nummer)
    x = x + 20
zeige()
