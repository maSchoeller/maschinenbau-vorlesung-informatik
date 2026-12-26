# Fehler: ohne int, lies() liefert Text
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
        if ist_gerade(lies()):
            hochlegen()
