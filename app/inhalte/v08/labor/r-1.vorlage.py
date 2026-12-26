from roboter import *

# ist_gerade ist fertig:
def ist_gerade(zahl):
    return zahl % 2 == 0

# Paket eine Reihe höher (fertig):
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
    # Gerade Zahl? Dann hochlegen.
