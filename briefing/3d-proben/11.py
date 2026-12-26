from bauteil3d import *
name = input("Dein Name in Großbuchstaben: ")
x = 0
for zeichen in name:
    nummer = ord(zeichen) - 64
    if nummer >= 1 and nummer <= 26:
        setze(quader(16, 16, 4 * nummer), x, 0, 0)
        print(zeichen, nummer)
    x = x + 20
zeige()
