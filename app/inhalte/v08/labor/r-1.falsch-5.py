# Fehler: die ungeraden werden hochgelegt
from roboter import *

def ist_gerade(zahl):
    return zahl % 2 == 0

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

while frei():
    vor()
    if paket_da():
        if not ist_gerade(int(lies())):
            hochlegen()
