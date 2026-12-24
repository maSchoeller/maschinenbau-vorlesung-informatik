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
    return zahl % 2 == 0

while frei():
    vor()
    if paket_da() and ist_gerade(int(lies())):
        hochlegen()
