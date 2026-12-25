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

while frei():
    vor()
    if paket_da():
        zahl = int(lies())
        if zahl % 2 == 0:
            hochlegen()
