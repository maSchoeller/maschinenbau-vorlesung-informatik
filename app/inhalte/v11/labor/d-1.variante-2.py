from bauteil3d import *

name = input("Name: ")
x = -20
for zeichen in name:
    x = x + 20
    nummer = ord(zeichen) - 64
    if zeichen == " ":
        nummer = 0
    if nummer > 0:
        setze(quader(16, 16, 4 * nummer), x, 0, 0)
        print(nummer)
zeige()
