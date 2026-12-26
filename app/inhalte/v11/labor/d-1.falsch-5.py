from bauteil3d import *
# Fehler: nur die Nummer als Höhe, ohne mal 4

name = input("Dein Name in Großbuchstaben: ")
x = 0
for zeichen in name:
    if zeichen != " ":
        nummer = ord(zeichen) - 64
        setze(quader(16, 16, nummer), x, 0, 0)
        print(zeichen, nummer)
    x = x + 20
zeige()
