from roboter import *

# Paket eine Reihe höher ablegen:
def hochlegen():
    nimm()
    links()
    vor()
    ablegen()
    links()
    links()
    vor()
    links()


def ist_gerade(zahl):
    if zahl % 2 == 0:
        return True
    else:
        return False

while frei():
    vor()
    if paket_da():
        if ist_gerade(int(lies())):
            hochlegen()
