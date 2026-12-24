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

# Schreib hier ist_gerade(zahl).

while frei():
    vor()
    # Gerade Zahl? Dann hochlegen.
